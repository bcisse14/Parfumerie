<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

final class Perfume
{
    /**
     * @param array<string> $imageUrls
     * @param array<PerfumeNote> $topNotes
     * @param array<PerfumeNote> $heartNotes
     * @param array<PerfumeNote> $baseNotes
     */
    public function __construct(
        public readonly PerfumeId $id,
        public string $name,
        public string $brand,
        public ?string $description,
        public Money $price,
        public ?int $salePriceCents = null,
        public ?int $discountPercent = null,
        public int $stockQuantity,
        public array $imageUrls = [],
        public ?string $scentFamily = null,
        public ?string $gender = null,
        public array $topNotes = [],
        public array $heartNotes = [],
        public array $baseNotes = [],
        public ?float $teneur = null,
        public bool $isOnSale = false,
    ) {
        if ($this->name === '') {
            throw new \InvalidArgumentException('Name cannot be empty.');
        }
        if ($this->brand === '') {
            throw new \InvalidArgumentException('Brand cannot be empty.');
        }
        if ($this->stockQuantity < 0) {
            throw new \InvalidArgumentException('Stock cannot be negative.');
        }

        if ($this->salePriceCents !== null && $this->salePriceCents < 0) {
            throw new \InvalidArgumentException('salePriceCents cannot be negative.');
        }
        if ($this->discountPercent !== null && ($this->discountPercent < 0 || $this->discountPercent > 90)) {
            throw new \InvalidArgumentException('discountPercent must be between 0 and 90.');
        }
        if ($this->salePriceCents !== null && $this->discountPercent !== null) {
            throw new \InvalidArgumentException('Only one of salePriceCents or discountPercent can be set.');
        }

        if ($this->teneur !== null && ($this->teneur < 0 || $this->teneur > 5)) {
            throw new \InvalidArgumentException('Teneur must be between 0 and 5.');
        }
    }

    public function effectivePriceCents(): int
    {
        if ($this->salePriceCents !== null) {
            return max(0, $this->salePriceCents);
        }

        if ($this->discountPercent !== null && $this->discountPercent > 0) {
            $pct = max(0, min(90, $this->discountPercent));
            $discounted = (int) round($this->price->cents * (100 - $pct) / 100);
            return max(0, $discounted);
        }

        return $this->price->cents;
    }
}
