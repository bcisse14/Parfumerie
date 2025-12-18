<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\CreateCategory;

final class CreateCategoryResult
{
    public function __construct(
        public readonly string $id,
        public readonly string $name,
        public readonly string $slug,
    ) {
    }
}
