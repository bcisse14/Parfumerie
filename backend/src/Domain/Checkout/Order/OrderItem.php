<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Order;

final class OrderItem
{
    public function __construct(
        public string $perfumeId,
        public ?string $variantId,
        public string $brand,
        public string $name,
        public ?int $volumeMl,
        public int $unitPriceCents,
        public int $quantity,
    ) {
        if ($this->quantity <= 0) {
            throw new \InvalidArgumentException('quantity must be >= 1.');
        }
        if ($this->unitPriceCents < 0) {
            throw new \InvalidArgumentException('unitPriceCents cannot be negative.');
        }
    }

    public function lineTotalCents(): int
    {
        return $this->unitPriceCents * $this->quantity;
    }

    /**
     * @return array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}
     */
    public function toArray(): array
    {
        return [
            'perfumeId' => $this->perfumeId,
            'variantId' => $this->variantId,
            'brand' => $this->brand,
            'name' => $this->name,
            'volumeMl' => $this->volumeMl,
            'unitPriceCents' => $this->unitPriceCents,
            'quantity' => $this->quantity,
            'lineTotalCents' => $this->lineTotalCents(),
        ];
    }
}
