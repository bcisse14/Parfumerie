<?php

declare(strict_types=1);

namespace App\Domain\Shared\Id;

final class Uuid
{
    private function __construct(
        public readonly string $value,
    ) {
        if ($this->value === '') {
            throw new \InvalidArgumentException('UUID cannot be empty.');
        }

        if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $this->value)) {
            throw new \InvalidArgumentException('Invalid UUID format.');
        }
    }

    public static function fromString(string $value): self
    {
        return new self($value);
    }

    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    public function __toString(): string
    {
        return $this->value;
    }
}
