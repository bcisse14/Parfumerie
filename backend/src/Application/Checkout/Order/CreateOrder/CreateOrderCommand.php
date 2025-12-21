<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\CreateOrder;

/**
 * @param list<array{perfumeId: string, variantId?: ?string, quantity: int}> $items
 * @param array{line1: string, line2?: ?string, postalCode: string, city: string, country: string} $shippingAddress
 */
final class CreateOrderCommand
{
    public function __construct(
        public readonly string $customerEmail,
        public readonly string $customerName,
        public readonly ?string $customerPhone,
        public readonly array $shippingAddress,
        public readonly array $items,
    ) {
    }
}
