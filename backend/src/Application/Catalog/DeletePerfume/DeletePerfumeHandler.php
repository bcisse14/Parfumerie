<?php

declare(strict_types=1);

namespace App\Application\Catalog\DeletePerfume;

use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeRepository;
use App\Domain\Shared\Id\Uuid;

final class DeletePerfumeHandler
{
    public function __construct(
        private readonly PerfumeRepository $perfumes,
    ) {
    }

    public function handle(DeletePerfumeCommand $command): void
    {
        $perfume = $this->perfumes->findById(
            PerfumeId::fromUuid(Uuid::fromString($command->id))
        );

        if (!$perfume) {
            throw new \InvalidArgumentException('Perfume not found.');
        }

        $this->perfumes->delete($perfume);
    }
}
