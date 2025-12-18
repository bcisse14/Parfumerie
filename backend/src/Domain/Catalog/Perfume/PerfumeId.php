<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

use App\Domain\Shared\Id\Uuid;

final class PerfumeId
{
    private function __construct(public readonly Uuid $value)
    {
    }

    public static function fromUuid(Uuid $uuid): self
    {
        return new self($uuid);
    }

    public function __toString(): string
    {
        return (string) $this->value;
    }
}
