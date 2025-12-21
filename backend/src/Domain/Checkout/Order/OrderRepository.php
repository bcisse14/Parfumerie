<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Order;

interface OrderRepository
{
    public function save(Order $order): void;

    public function findById(OrderId $id): ?Order;

    /**
     * @return list<Order>
     */
    public function listAll(int $limit = 100): array;
}
