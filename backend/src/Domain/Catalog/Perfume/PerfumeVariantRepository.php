<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

interface PerfumeVariantRepository
{
    public function save(PerfumeVariant $variant): void;

    public function findById(PerfumeVariantId $id): ?PerfumeVariant;

    /**
     * @return list<PerfumeVariant>
     */
    public function findByPerfumeId(PerfumeId $perfumeId): array;

    public function delete(PerfumeVariant $variant): void;
}
