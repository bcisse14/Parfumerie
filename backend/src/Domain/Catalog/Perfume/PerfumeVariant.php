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
        public int $stockQuantity,
    ) {
        if ($this->volumeMl <= 0) {
            throw new \InvalidArgumentException('Volume must be positive.');
        }
        if ($this->stockQuantity < 0) {
            throw new \InvalidArgumentException('Stock cannot be negative.');
        }
    }
}
