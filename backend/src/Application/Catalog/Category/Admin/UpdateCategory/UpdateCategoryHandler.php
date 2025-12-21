<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Admin\UpdateCategory;

use App\Application\Catalog\Category\Slugify;
use App\Domain\Catalog\Category\CategoryId;
use App\Domain\Catalog\Category\CategoryRepository;
use App\Domain\Shared\Id\Uuid;

final class UpdateCategoryHandler
{
    public function __construct(private readonly CategoryRepository $categories)
    {
    }

    public function handle(UpdateCategoryCommand $command): UpdateCategoryResult
    {
        $name = trim($command->name);
        if ($name === '') {
            throw new \InvalidArgumentException('name is required');
        }

        $id = CategoryId::fromUuid(Uuid::fromString($command->id));
        $category = $this->categories->findById($id);
        if ($category === null) {
            throw new \DomainException('Category not found');
        }

        $slug = Slugify::fromName($name);
        $existing = $this->categories->findBySlug($slug);
        if ($existing !== null && (string) $existing->id !== (string) $category->id) {
            throw new \DomainException('Category already exists');
        }

        $category->name = $name;
        $category->slug = $slug;
        $this->categories->save($category);

        return new UpdateCategoryResult((string) $category->id, $category->name, $category->slug);
    }
}
