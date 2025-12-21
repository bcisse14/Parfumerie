<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Admin;

use App\Application\Checkout\Order\Admin\ListOrders\ListOrdersHandler;
use App\Application\Checkout\Order\Admin\UpdateOrderStatus\UpdateOrderStatusCommand;
use App\Application\Checkout\Order\Admin\UpdateOrderStatus\UpdateOrderStatusHandler;
use App\Application\Checkout\Order\GetOrder\GetOrderHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class OrdersAdminController
{
    public function __construct(
        private readonly ListOrdersHandler $listHandler,
        private readonly GetOrderHandler $getHandler,
        private readonly UpdateOrderStatusHandler $updateHandler,
    ) {
    }

    #[Route('/api/admin/orders', name: 'api_admin_orders_list', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function list(): JsonResponse
    {
        return new JsonResponse($this->listHandler->handle());
    }

    #[Route('/api/admin/orders/{id}', name: 'api_admin_orders_get', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function get(string $id): JsonResponse
    {
        $order = $this->getHandler->handle($id);
        if (!$order) {
            throw new NotFoundHttpException('Order not found.');
        }

        return new JsonResponse($order);
    }

    #[Route('/api/admin/orders/{id}', name: 'api_admin_orders_update', methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(string $id, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $status = (string) ($data['status'] ?? '');
        $trackingNumber = array_key_exists('trackingNumber', $data) && $data['trackingNumber'] !== null
            ? (string) $data['trackingNumber']
            : null;

        $result = $this->updateHandler->handle(new UpdateOrderStatusCommand(
            orderId: $id,
            status: $status,
            trackingNumber: $trackingNumber,
        ));

        return new JsonResponse($result);
    }
}
