<?php

declare(strict_types=1);

namespace App\Application\Catalog\CreatePerfume;

final class CreatePerfumeResult
{
    /**
     * @param array<string> $imageUrls
     * @param array<array{name: string, percentage: int}> $topNotes
     * @param array<array{name: string, percentage: int}> $heartNotes
     * @param array<array{name: string, percentage: int}> $baseNotes
     */
    public function __construct(
        public readonly string $id,
        public readonly string $name,
        public readonly string $brand,
        public readonly ?string $description,
        public readonly int $priceCents,
        public readonly ?int $salePriceCents = null,
        public readonly ?int $discountPercent = null,
        public readonly int $effectivePriceCents = 0,
        public readonly int $stockQuantity,
        public readonly array $imageUrls = [],
        public readonly ?string $scentFamily = null,
        public readonly ?string $gender = null,
        public readonly array $topNotes = [],
        public readonly array $heartNotes = [],
        public readonly array $baseNotes = [],
        public readonly ?float $teneur = null,
        public readonly bool $isOnSale = false,
    ) {
    }
}
