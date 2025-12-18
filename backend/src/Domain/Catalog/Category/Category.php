<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Category;

final class Category
{
    public function __construct(
        public readonly CategoryId $id,
        public string $name,
        public string $slug,
    ) {
        if ($this->name === '') {
            throw new \InvalidArgumentException('Category name cannot be empty.');
        }
        if ($this->slug === '') {
            throw new \InvalidArgumentException('Category slug cannot be empty.');
        }
    }
}
