<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category\Public\ListPublicCategories;

use App\Domain\Catalog\Category\CategoryRepository;

final class ListPublicCategoriesHandler
{
    public function __construct(private readonly CategoryRepository $categories)
    {
    }

    /**
     * @return list<array{id: string, name: string, slug: string}>
     */
    public function handle(): array
    {
        return array_map(
            static fn ($c) => [
                'id' => (string) $c->id,
                'name' => $c->name,
                'slug' => $c->slug,
            ],
            $this->categories->listAll(),
        );
    }
}
