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

final class StripePaymentIntentController
{
    public function __construct(
        private readonly CreateOrderHandler $createOrderHandler,
        private readonly OrderRepository $orderRepository,
        #[Autowire('%env(STRIPE_SECRET_KEY)%')]
        private readonly string $stripeSecretKey,
    ) {
    }

    #[Route('/api/payments/stripe/payment-intent', name: 'api_stripe_payment_intent', methods: ['POST'])]
    public function create(Request $request): JsonResponse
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

        $intent = $stripe->paymentIntents->create([
            'amount' => $order->totalCents,
            'currency' => 'eur',
            'automatic_payment_methods' => ['enabled' => true],
            'metadata' => [
                'order_id' => (string) $order->id,
            ],
            'receipt_email' => $order->customerEmail,
        ], [
            'idempotency_key' => sprintf('order-%s', (string) $order->id),
        ]);

        $order->stripePaymentIntentId = (string) $intent->id;
        $order->updatedAt = new \DateTimeImmutable();
        $this->orderRepository->save($order);

        $clientSecret = is_string($intent->client_secret) ? $intent->client_secret : null;
        if (!$clientSecret) {
            throw new BadRequestHttpException('Stripe payment intent did not return a client_secret.');
        }

        return new JsonResponse([
            'clientSecret' => $clientSecret,
            'orderId' => (string) $order->id,
        ], 201);
    }
}
