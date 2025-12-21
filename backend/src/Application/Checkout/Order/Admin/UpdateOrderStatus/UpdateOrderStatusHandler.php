<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\Admin\UpdateOrderStatus;

use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Checkout\Order\OrderStatus;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final class UpdateOrderStatusHandler
{
    public function __construct(private readonly OrderRepository $orderRepository)
    {
    }

    public function handle(UpdateOrderStatusCommand $command): array
    {
        $order = $this->orderRepository->findById(OrderId::fromUuid(Uuid::fromString($command->orderId)));
        if (!$order) {
            throw new NotFoundHttpException('Order not found.');
        }

        $status = OrderStatus::tryFrom($command->status);
        if (!$status) {
            throw new BadRequestHttpException('Invalid status.');
        }

        $order->status = $status;
        $order->trackingNumber = $command->trackingNumber;
        $order->updatedAt = new \DateTimeImmutable();

        $this->orderRepository->save($order);

        return $order->toArray();
    }
}
