<?php

declare(strict_types=1);

namespace App\Application\Catalog\DeletePerfume;

final class DeletePerfumeCommand
{
    public function __construct(
        public readonly string $id,
    ) {
    }
}
