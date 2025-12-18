<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

final class Money
{
    private function __construct(public readonly int $cents)
    {
        if ($this->cents < 0) {
            throw new \InvalidArgumentException('Money cannot be negative.');
        }
    }

    public static function fromCents(int $cents): self
    {
        return new self($cents);
    }
}
