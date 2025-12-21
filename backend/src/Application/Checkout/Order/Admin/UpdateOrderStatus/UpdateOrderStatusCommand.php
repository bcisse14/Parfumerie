<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\Admin\UpdateOrderStatus;

final class UpdateOrderStatusCommand
{
    public function __construct(
        public readonly string $orderId,
        public readonly string $status,
        public readonly ?string $trackingNumber,
    ) {
    }
}
