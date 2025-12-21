<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\Admin\ListOrders;

use App\Domain\Checkout\Order\OrderRepository;

final class ListOrdersHandler
{
    public function __construct(private readonly OrderRepository $orderRepository)
    {
    }

    /**
     * @return list<array>
     */
    public function handle(int $limit = 100): array
    {
        return array_map(fn ($o) => $o->toArray(), $this->orderRepository->listAll($limit));
    }
}
