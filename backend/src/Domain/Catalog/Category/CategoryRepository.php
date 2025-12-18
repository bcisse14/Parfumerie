<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Category;

/**
 * @phpstan-type CategoryList list<Category>
 */
interface CategoryRepository
{
    public function save(Category $category): void;

    public function findById(CategoryId $id): ?Category;

    public function findBySlug(string $slug): ?Category;

    /**
     * @return list<Category>
     */
    public function listAll(): array;

    public function delete(Category $category): void;
}
