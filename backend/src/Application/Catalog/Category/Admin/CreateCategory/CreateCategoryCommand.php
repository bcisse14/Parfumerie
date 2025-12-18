<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\CreateCategory;

final class CreateCategoryCommand
{
    public function __construct(public readonly string $name)
    {
    }
}
