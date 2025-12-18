<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Perfume;

final class PerfumeNote
{
    public function __construct(
        public readonly string $name,
        public readonly int $percentage,
    ) {
        if ($this->name === '') {
            throw new \InvalidArgumentException('Note name cannot be empty.');
        }
        if ($this->percentage < 0 || $this->percentage > 100) {
            throw new \InvalidArgumentException('Note percentage must be between 0 and 100.');
        }
    }

    /**
     * @return array{name: string, percentage: int}
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'percentage' => $this->percentage,
        ];
    }

    /**
     * @param array{name: string, percentage: int} $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: $data['name'],
            percentage: $data['percentage'],
        );
    }
}
