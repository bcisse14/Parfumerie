<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Payment;

use App\Application\Checkout\Order\CreateOrder\CreateOrderCommand;
use App\Application\Checkout\Order\CreateOrder\CreateOrderHandler;
use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Shared\Id\Uuid;
use Stripe\StripeClient;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class StripeCheckoutController
{
    public function __construct(
        private readonly CreateOrderHandler $createOrderHandler,
        private readonly OrderRepository $orderRepository,
        #[Autowire('%env(STRIPE_SECRET_KEY)%')]
        private readonly string $stripeSecretKey,
        #[Autowire('%env(FRONTEND_BASE_URL)%')]
        private readonly string $frontendBaseUrl,
    ) {
    }

    #[Route('/api/payments/stripe/checkout-session', name: 'api_stripe_checkout_session', methods: ['POST'])]
    public function createSession(Request $request): JsonResponse
    {
        if (trim($this->stripeSecretKey) === '') {
            throw new BadRequestHttpException('Stripe is not configured on the server.');
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $customer = is_array($data['customer'] ?? null) ? $data['customer'] : [];
        $address = is_array($data['shippingAddress'] ?? null) ? $data['shippingAddress'] : [];
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];

        $created = $this->createOrderHandler->handle(new CreateOrderCommand(
            customerEmail: (string) ($customer['email'] ?? ''),
            customerName: (string) ($customer['name'] ?? ''),
            customerPhone: array_key_exists('phone', $customer) ? (string) $customer['phone'] : null,
            shippingAddress: $address,
            items: $items,
        ));

        $orderId = (string) ($created['id'] ?? '');
        if (trim($orderId) === '') {
            throw new BadRequestHttpException('Order creation failed.');
        }

        $order = $this->orderRepository->findById(OrderId::fromUuid(Uuid::fromString($orderId)));
        if (!$order) {
            throw new NotFoundHttpException('Order not found.');
        }

        $stripe = new StripeClient($this->stripeSecretKey);

        $lineItems = [];
        foreach ($order->items as $i) {
            $name = $i->name;
            if ($i->volumeMl !== null) {
                $name .= sprintf(' (%d ML)', $i->volumeMl);
            }

            $lineItems[] = [
                'quantity' => $i->quantity,
                'price_data' => [
                    'currency' => 'eur',
                    'unit_amount' => $i->unitPriceCents,
                    'product_data' => [
                        'name' => $name,
                    ],
                ],
            ];
        }

        if ($order->shippingCents > 0) {
            $lineItems[] = [
                'quantity' => 1,
                'price_data' => [
                    'currency' => 'eur',
                    'unit_amount' => $order->shippingCents,
                    'product_data' => [
                        'name' => 'Livraison',
                    ],
                ],
            ];
        }

        $base = rtrim($this->frontendBaseUrl, '/');

        $session = $stripe->checkout->sessions->create([
            'mode' => 'payment',
            'customer_email' => $order->customerEmail,
            'client_reference_id' => (string) $order->id,
            'metadata' => [
                'order_id' => (string) $order->id,
            ],
            'line_items' => $lineItems,
            'success_url' => sprintf('%s/order/%s', $base, (string) $order->id),
            'cancel_url' => sprintf('%s/checkout?canceled=1', $base),
        ]);

        $order->stripeCheckoutSessionId = (string) $session->id;
        $order->updatedAt = new \DateTimeImmutable();
        $this->orderRepository->save($order);

        return new JsonResponse([
            'url' => (string) $session->url,
            'orderId' => (string) $order->id,
        ], 201);
    }
}
