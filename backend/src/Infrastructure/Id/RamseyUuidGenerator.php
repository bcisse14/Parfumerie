<?php

declare(strict_types=1);

namespace App\Infrastructure\Id;

use App\Application\Port\IdGenerator;
use App\Domain\Shared\Id\Uuid;
use Ramsey\Uuid\Uuid as RamseyUuid;

final class RamseyUuidGenerator implements IdGenerator
{
    public function newUuid(): Uuid
    {
        return Uuid::fromString(RamseyUuid::uuid4()->toString());
    }
}
