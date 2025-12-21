<?php

declare(strict_types=1);

namespace App\Application\Auth\EnsureDefaultAdmin;

use App\Application\Port\IdGenerator;
use App\Application\Port\PasswordHasher;
use App\Domain\Auth\User\User;
use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;

final class EnsureDefaultAdmin
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly PasswordHasher $passwordHasher,
        private readonly IdGenerator $idGenerator,
        private readonly string $adminEmail = '',
        private readonly string $adminPlainPassword = '',
    ) {
    }

    public function ensureExists(): void
    {
        $email = trim($this->adminEmail);
        $plainPassword = (string) $this->adminPlainPassword;

        if ($email == '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return;
        }
        if ($plainPassword === '') {
            return;
        }

        $existing = $this->users->findByEmail($email);
        if ($existing === null) {
            $user = new User(
                id: UserId::fromUuid($this->idGenerator->newUuid()),
                email: $email,
                passwordHash: $this->passwordHasher->hash($plainPassword),
                roles: ['ROLE_ADMIN'],
            );
            $this->users->save($user);
            return;
        }

        if (!in_array('ROLE_ADMIN', $existing->roles, true)) {
            $this->users->save(new User(
                id: $existing->id,
                email: $existing->email,
                passwordHash: $existing->passwordHash,
                roles: array_values(array_unique([...$existing->roles, 'ROLE_ADMIN'])),
            ));
        }
    }
}
