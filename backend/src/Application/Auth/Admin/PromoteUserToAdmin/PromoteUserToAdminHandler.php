<?php

declare(strict_types=1);

namespace App\Application\Auth\Admin\PromoteUserToAdmin;

use App\Domain\Auth\User\User;
use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final class PromoteUserToAdminHandler
{
    public function __construct(private readonly UserRepository $users)
    {
    }

    /**
     * @return array{id: string, email: string, roles: list<string>}
     */
    public function handle(string $userId): array
    {
        $user = $this->users->findById(UserId::fromUuid(Uuid::fromString($userId)));
        if (!$user) {
            throw new NotFoundHttpException('User not found.');
        }

        if (!in_array('ROLE_ADMIN', $user->roles, true)) {
            $user = new User(
                id: $user->id,
                email: $user->email,
                passwordHash: $user->passwordHash,
                roles: array_values(array_unique([...$user->roles, 'ROLE_ADMIN'])),
            );
            $this->users->save($user);
        }

        return ['id' => (string) $user->id, 'email' => $user->email, 'roles' => $user->roles];
    }
}
