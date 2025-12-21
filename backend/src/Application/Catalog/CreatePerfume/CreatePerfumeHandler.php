<?php

declare(strict_types=1);

namespace App\Application\Catalog\CreatePerfume;

use App\Application\Port\IdGenerator;
use App\Domain\Catalog\Perfume\Money;
use App\Domain\Catalog\Perfume\Perfume;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeNote;
use App\Domain\Catalog\Perfume\PerfumeRepository;

final class CreatePerfumeHandler
{
    public function __construct(
        private readonly PerfumeRepository $perfumes,
        private readonly IdGenerator $idGenerator,
    ) {
    }

    public function handle(CreatePerfumeCommand $command): CreatePerfumeResult
    {
        $perfume = new Perfume(
            id: PerfumeId::fromUuid($this->idGenerator->newUuid()),
            name: $command->name,
            brand: $command->brand,
            description: $command->description,
            price: Money::fromCents($command->priceCents),
            salePriceCents: $command->salePriceCents,
            discountPercent: $command->discountPercent,
            stockQuantity: $command->stockQuantity,
            imageUrls: $command->imageUrls,
            scentFamily: $command->scentFamily,
            gender: $command->gender,
            topNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->topNotes),
            heartNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->heartNotes),
            baseNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->baseNotes),
            teneur: $command->teneur,
            isOnSale: $command->isOnSale,
        );

        $this->perfumes->save($perfume);

        return new CreatePerfumeResult(
            id: (string) $perfume->id,
            name: $perfume->name,
            brand: $perfume->brand,
            description: $perfume->description,
            priceCents: $perfume->price->cents,
            salePriceCents: $perfume->salePriceCents,
            discountPercent: $perfume->discountPercent,
            effectivePriceCents: $perfume->effectivePriceCents(),
            stockQuantity: $perfume->stockQuantity,
            imageUrls: $perfume->imageUrls,
            scentFamily: $perfume->scentFamily,
            gender: $perfume->gender,
            topNotes: array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->topNotes),
            heartNotes: array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->heartNotes),
            baseNotes: array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->baseNotes),
            teneur: $perfume->teneur,
            isOnSale: $perfume->isOnSale,
        );
    }
}
