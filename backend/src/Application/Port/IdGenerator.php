<?php

declare(strict_types=1);

namespace App\Application\Port;

use App\Domain\Shared\Id\Uuid;

interface IdGenerator
{
    public function newUuid(): Uuid;
}
