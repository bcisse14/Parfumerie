<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Admin;

use App\Application\Auth\Admin\DeleteUser\DeleteUserHandler;
use App\Application\Auth\Admin\ListUsers\ListUsersHandler;
use App\Application\Auth\Admin\PromoteUserToAdmin\PromoteUserToAdminHandler;
use App\Infrastructure\Persistence\Doctrine\Entity\UserDoctrine;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class UsersAdminController
{
    public function __construct(
        private readonly ListUsersHandler $listUsers,
        private readonly PromoteUserToAdminHandler $promoteUserToAdmin,
        private readonly DeleteUserHandler $deleteUser,
    ) {
    }

    #[Route('/api/admin/users', name: 'api_admin_users_list', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function list(): JsonResponse
    {
        return new JsonResponse($this->listUsers->handle());
    }

    #[Route('/api/admin/users/{id}/promote', name: 'api_admin_users_promote', methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function promote(string $id): JsonResponse
    {
        return new JsonResponse($this->promoteUserToAdmin->handle($id));
    }

    #[Route('/api/admin/users/{id}', name: 'api_admin_users_delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(string $id, #[CurrentUser] ?UserDoctrine $currentUser): JsonResponse
    {
        $currentAdminId = $currentUser?->getId() ?? '';
        $this->deleteUser->handle($id, $currentAdminId);
        return new JsonResponse(null, 204);
    }
}
