<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\CreateCategory;

use App\Application\Catalog\Category\Slugify;
use App\Application\Port\IdGenerator;
use App\Domain\Catalog\Category\Category;
use App\Domain\Catalog\Category\CategoryId;
use App\Domain\Catalog\Category\CategoryRepository;

final class CreateCategoryHandler
{
    public function __construct(
        private readonly CategoryRepository $categories,
        private readonly IdGenerator $ids,
    ) {
    }

    public function handle(CreateCategoryCommand $command): CreateCategoryResult
    {
        $name = trim($command->name);
        if ($name === '') {
            throw new \InvalidArgumentException('name is required');
        }

        $slug = Slugify::fromName($name);
        $existing = $this->categories->findBySlug($slug);
        if ($existing !== null) {
            throw new \DomainException('Category already exists');
        }

        $id = CategoryId::fromUuid($this->ids->newUuid());
        $category = new Category($id, $name, $slug);

        $this->categories->save($category);

        return new CreateCategoryResult((string) $category->id, $category->name, $category->slug);
    }
}
