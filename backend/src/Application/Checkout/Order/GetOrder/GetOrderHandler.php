<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\GetOrder;

use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Shared\Id\Uuid;

final class GetOrderHandler
{
    public function __construct(private readonly OrderRepository $orderRepository)
    {
    }

    public function handle(string $id): ?array
    {
        $order = $this->orderRepository->findById(OrderId::fromUuid(Uuid::fromString($id)));
        return $order ? $order->toArray() : null;
    }
}
