<?php

declare(strict_types=1);

namespace App\Application\Auth\Admin\ListUsers;

use App\Domain\Auth\User\UserRepository;

final class ListUsersHandler
{
    public function __construct(private readonly UserRepository $users)
    {
    }

    /**
     * @return list<array{id: string, email: string, roles: list<string>}>
     */
    public function handle(int $limit = 200): array
    {
        return array_map(
            static fn ($u) => [
                'id' => (string) $u->id,
                'email' => $u->email,
                'roles' => $u->roles,
            ],
            $this->users->listAll($limit),
        );
    }
}
