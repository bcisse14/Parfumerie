<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Checkout;

use App\Application\Checkout\Order\CreateOrder\CreateOrderCommand;
use App\Application\Checkout\Order\CreateOrder\CreateOrderHandler;
use App\Application\Checkout\Order\GetOrder\GetOrderHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class OrderController
{
    public function __construct(
        private readonly CreateOrderHandler $createHandler,
        private readonly GetOrderHandler $getHandler,
    ) {
    }

    #[Route('/api/orders', name: 'api_orders_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $customer = is_array($data['customer'] ?? null) ? $data['customer'] : [];
        $address = is_array($data['shippingAddress'] ?? null) ? $data['shippingAddress'] : [];
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];

        $result = $this->createHandler->handle(new CreateOrderCommand(
            customerEmail: (string) ($customer['email'] ?? ''),
            customerName: (string) ($customer['name'] ?? ''),
            customerPhone: array_key_exists('phone', $customer) ? (string) $customer['phone'] : null,
            shippingAddress: $address,
            items: $items,
        ));

        return new JsonResponse($result, 201);
    }

    #[Route('/api/orders/{id}', name: 'api_orders_get', methods: ['GET'])]
    public function get(string $id): JsonResponse
    {
        $order = $this->getHandler->handle($id);
        if (!$order) {
            throw new NotFoundHttpException('Order not found.');
        }

        return new JsonResponse($order);
    }
}
