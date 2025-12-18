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
        public int $stockQuantity,
        public array $imageUrls = [],
        public ?string $scentFamily = null,
        public ?string $gender = null,
        public array $topNotes = [],
        public array $heartNotes = [],
        public array $baseNotes = [],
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
    }
}
