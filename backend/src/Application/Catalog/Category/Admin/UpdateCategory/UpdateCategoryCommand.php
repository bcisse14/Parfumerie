<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\UpdateCategory;

final class UpdateCategoryCommand
{
    public function __construct(
        public readonly string $id,
        public readonly string $name,
    ) {
    }
}
