<?php

declare(strict_types=1);

namespace App\Application\Catalog\UpdatePerfume;

use App\Domain\Catalog\Perfume\Money;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeNote;
use App\Domain\Catalog\Perfume\PerfumeRepository;
use App\Domain\Shared\Id\Uuid;

final class UpdatePerfumeHandler
{
    public function __construct(
        private readonly PerfumeRepository $perfumes,
    ) {
    }

    public function handle(UpdatePerfumeCommand $command): void
    {
        $perfume = $this->perfumes->findById(
            PerfumeId::fromUuid(Uuid::fromString($command->id))
        );

        if (!$perfume) {
            throw new \InvalidArgumentException('Perfume not found.');
        }

        $perfume->name = $command->name;
        $perfume->brand = $command->brand;
        $perfume->description = $command->description;
        $perfume->price = Money::fromCents($command->priceCents);
        $perfume->salePriceCents = $command->salePriceCents;
        $perfume->discountPercent = $command->discountPercent;
        $perfume->stockQuantity = $command->stockQuantity;
        $perfume->imageUrls = $command->imageUrls;
        $perfume->scentFamily = $command->scentFamily;
        $perfume->gender = $command->gender;
        $perfume->topNotes = array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->topNotes);
        $perfume->heartNotes = array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->heartNotes);
        $perfume->baseNotes = array_map(fn(array $n) => PerfumeNote::fromArray($n), $command->baseNotes);

        if ($command->teneur !== null) {
            $perfume->teneur = $command->teneur;
        }
        if ($command->isOnSale !== null) {
            $perfume->isOnSale = $command->isOnSale;
        }

        $perfume->isOnSale = $perfume->salePriceCents !== null || (($perfume->discountPercent ?? 0) > 0);

        $this->perfumes->save($perfume);
    }
}
