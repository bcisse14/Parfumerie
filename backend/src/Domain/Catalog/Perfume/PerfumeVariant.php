<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

final class PerfumeVariant
{
    public function __construct(
        public readonly PerfumeVariantId $id,
        public readonly PerfumeId $perfumeId,
        public int $volumeMl,
        public Money $price,
        public ?int $salePriceCents = null,
        public ?int $discountPercent = null,
        public int $stockQuantity,
    ) {
        if ($this->volumeMl <= 0) {
            throw new \InvalidArgumentException('Volume must be positive.');
        }
        if ($this->stockQuantity < 0) {
            throw new \InvalidArgumentException('Stock cannot be negative.');
        }

        if ($this->salePriceCents !== null && $this->discountPercent !== null) {
            throw new \InvalidArgumentException('Only one of salePriceCents or discountPercent can be set.');
        }
        if ($this->salePriceCents !== null && $this->salePriceCents >= $this->price->cents) {
            throw new \InvalidArgumentException('salePriceCents must be lower than priceCents.');
        }
        if ($this->discountPercent !== null && ($this->discountPercent < 0 || $this->discountPercent > 90)) {
            throw new \InvalidArgumentException('discountPercent must be between 0 and 90.');
        }
    }

    public function isOnSale(): bool
    {
        return $this->salePriceCents !== null || (($this->discountPercent ?? 0) > 0);
    }

    public function effectivePriceCents(): int
    {
        if ($this->salePriceCents !== null) {
            return $this->salePriceCents;
        }

        $discount = (int) ($this->discountPercent ?? 0);
        if ($discount <= 0) {
            return $this->price->cents;
        }

        // Round half-up to nearest cent.
        return (int) floor((($this->price->cents * (100 - $discount)) + 50) / 100);
    }
}
