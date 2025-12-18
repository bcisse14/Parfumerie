<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Admin;

use App\Application\Catalog\Category\Admin\CreateCategory\CreateCategoryCommand;
use App\Application\Catalog\Category\Admin\CreateCategory\CreateCategoryHandler;
use App\Application\Catalog\Category\Admin\ListCategories\ListCategoriesHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class CategoryAdminController
{
    public function __construct(
        private readonly CreateCategoryHandler $createHandler,
        private readonly ListCategoriesHandler $listHandler,
    ) {
    }

    #[Route('/api/admin/categories', name: 'api_admin_categories_list', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function list(): JsonResponse
    {
        return new JsonResponse($this->listHandler->handle());
    }

    #[Route('/api/admin/categories', name: 'api_admin_categories_create', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $name = (string) ($data['name'] ?? '');
        if (trim($name) === '') {
            throw new BadRequestHttpException('name is required.');
        }

        $result = $this->createHandler->handle(new CreateCategoryCommand($name));

        return new JsonResponse(
            ['id' => $result->id, 'name' => $result->name, 'slug' => $result->slug],
            201,
        );
    }
}
