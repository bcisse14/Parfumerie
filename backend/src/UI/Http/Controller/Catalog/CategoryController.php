<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Catalog;

use App\Application\Catalog\Category\Public\ListPublicCategories\ListPublicCategoriesHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class CategoryController
{
    public function __construct(private readonly ListPublicCategoriesHandler $handler)
    {
    }

    #[Route('/api/categories', name: 'api_categories_list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        return new JsonResponse($this->handler->handle());
    }
}
