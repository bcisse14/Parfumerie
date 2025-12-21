<?php

declare(strict_types=1);

namespace App\Application\Catalog\ListPerfumes;

use App\Domain\Catalog\Perfume\PerfumeNote;
use App\Domain\Catalog\Perfume\PerfumeRepository;

final class ListPerfumesHandler
{
    public function __construct(private readonly PerfumeRepository $perfumes)
    {
    }

    /**
      * @param array{search?: string, gender?: string, scentFamily?: string, minPrice?: int, maxPrice?: int, notes?: array<string>} $filters
          * @return list<array{id: string, name: string, brand: string, description: ?string, priceCents: int, salePriceCents: ?int, discountPercent: ?int, effectivePriceCents: int, stockQuantity: int, imageUrls: array<string>, scentFamily: ?string, gender: ?string, topNotes: array<array{name: string, percentage: int}>, heartNotes: array<array{name: string, percentage: int}>, baseNotes: array<array{name: string, percentage: int}>, teneur: ?float, isOnSale: bool}>
     */
    public function handle(array $filters = []): array
    {
        $perfumes = empty($filters) 
            ? $this->perfumes->listAll() 
            : $this->perfumes->findByFilters($filters);

        return array_map(
            static fn ($p) => [
                'id' => (string) $p->id,
                'name' => $p->name,
                'brand' => $p->brand,
                'description' => $p->description,
                'priceCents' => $p->price->cents,
                'salePriceCents' => $p->salePriceCents,
                'discountPercent' => $p->discountPercent,
                'effectivePriceCents' => $p->effectivePriceCents(),
                'stockQuantity' => $p->stockQuantity,
                'imageUrls' => $p->imageUrls,
                'scentFamily' => $p->scentFamily,
                'gender' => $p->gender,
                'topNotes' => array_map(fn(PerfumeNote $n) => $n->toArray(), $p->topNotes),
                'heartNotes' => array_map(fn(PerfumeNote $n) => $n->toArray(), $p->heartNotes),
                'baseNotes' => array_map(fn(PerfumeNote $n) => $n->toArray(), $p->baseNotes),
                'teneur' => $p->teneur,
                'isOnSale' => $p->isOnSale,
            ],
            $perfumes,
        );
    }
}
