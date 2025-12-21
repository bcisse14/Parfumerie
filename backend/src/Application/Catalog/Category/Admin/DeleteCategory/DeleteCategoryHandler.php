<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\DeleteCategory;

use App\Domain\Catalog\Category\CategoryId;
use App\Domain\Catalog\Category\CategoryRepository;
use App\Domain\Shared\Id\Uuid;

final class DeleteCategoryHandler
{
    public function __construct(private readonly CategoryRepository $categories)
    {
    }

    public function handle(string $id): void
    {
        $categoryId = CategoryId::fromUuid(Uuid::fromString($id));
        $category = $this->categories->findById($categoryId);
        if ($category === null) {
            throw new \DomainException('Category not found');
        }

        $this->categories->delete($category);
    }
}
