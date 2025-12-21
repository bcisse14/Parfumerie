<?php

declare(strict_types=1);

namespace App\Application\Auth\Admin\DeleteUser;

use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final class DeleteUserHandler
{
    public function __construct(private readonly UserRepository $users)
    {
    }

    public function handle(string $userId, string $currentAdminId): void
    {
        if ($userId === $currentAdminId) {
            throw new BadRequestHttpException('Cannot delete yourself.');
        }

        $user = $this->users->findById(UserId::fromUuid(Uuid::fromString($userId)));
        if (!$user) {
            throw new NotFoundHttpException('User not found.');
        }

        if (in_array('ROLE_ADMIN', $user->roles, true)) {
            throw new BadRequestHttpException('Cannot delete an admin user.');
        }

        $this->users->delete($user->id);
    }
}
