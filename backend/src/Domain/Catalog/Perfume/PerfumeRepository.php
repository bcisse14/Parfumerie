<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

interface PerfumeRepository
{
    public function save(Perfume $perfume): void;

    public function findById(PerfumeId $id): ?Perfume;

    /**
     * @return list<Perfume>
     */
    public function listAll(): array;

    /**
     * @param array{search?: string, gender?: string, scentFamily?: string, minPrice?: int, maxPrice?: int, notes?: array<string>} $filters
     * @return list<Perfume>
     */
    public function findByFilters(array $filters): array;

    public function delete(Perfume $perfume): void;
}
