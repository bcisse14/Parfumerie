<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Admin;

use App\Application\Catalog\Category\Admin\CreateCategory\CreateCategoryCommand;
use App\Application\Catalog\Category\Admin\CreateCategory\CreateCategoryHandler;
use App\Application\Catalog\Category\Admin\DeleteCategory\DeleteCategoryHandler;
use App\Application\Catalog\Category\Admin\ListCategories\ListCategoriesHandler;
use App\Application\Catalog\Category\Admin\UpdateCategory\UpdateCategoryCommand;
use App\Application\Catalog\Category\Admin\UpdateCategory\UpdateCategoryHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class CategoryAdminController
{
    public function __construct(
        private readonly CreateCategoryHandler $createHandler,
        private readonly ListCategoriesHandler $listHandler,
        private readonly UpdateCategoryHandler $updateHandler,
        private readonly DeleteCategoryHandler $deleteHandler,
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

    #[Route('/api/admin/categories/{id}', name: 'api_admin_categories_update', methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(string $id, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $name = (string) ($data['name'] ?? '');
        if (trim($name) === '') {
            throw new BadRequestHttpException('name is required.');
        }

        try {
            $result = $this->updateHandler->handle(new UpdateCategoryCommand($id, $name));
        } catch (\DomainException $e) {
            if (str_contains(mb_strtolower($e->getMessage()), 'not found')) {
                throw new NotFoundHttpException('Category not found.');
            }

            throw new BadRequestHttpException($e->getMessage());
        }

        return new JsonResponse(['id' => $result->id, 'name' => $result->name, 'slug' => $result->slug]);
    }

    #[Route('/api/admin/categories/{id}', name: 'api_admin_categories_delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(string $id): JsonResponse
    {
        try {
            $this->deleteHandler->handle($id);
        } catch (\DomainException $e) {
            if (str_contains(mb_strtolower($e->getMessage()), 'not found')) {
                throw new NotFoundHttpException('Category not found.');
            }

            throw new BadRequestHttpException($e->getMessage());
        }

        return new JsonResponse(null, 204);
    }
}
