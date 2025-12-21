<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Payment;

use App\Application\Checkout\Order\CreateOrder\CreateOrderCommand;
use App\Application\Checkout\Order\CreateOrder\CreateOrderHandler;
use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Checkout\Order\OrderStatus;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class FakePaymentController
{
    public function __construct(
        private readonly CreateOrderHandler $createOrderHandler,
        private readonly OrderRepository $orderRepository,
    ) {
    }

    #[Route('/api/payments/fake/confirm', name: 'api_fake_payment_confirm', methods: ['POST'])]
    public function confirm(Request $request): JsonResponse
    {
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

        $now = new \DateTimeImmutable();
        $order->status = OrderStatus::Paid;
        $order->paidAt = $now;
        $order->updatedAt = $now;
        $this->orderRepository->save($order);

        return new JsonResponse([
            'orderId' => (string) $order->id,
            'status' => $order->status->value,
        ], 201);
    }
}
