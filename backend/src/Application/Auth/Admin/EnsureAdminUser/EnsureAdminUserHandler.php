<?php

declare(strict_types=1);

namespace App\Application\Auth\Admin\EnsureAdminUser;

use App\Application\Port\IdGenerator;
use App\Application\Port\PasswordHasher;
use App\Domain\Auth\User\User;
use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;

final class EnsureAdminUserHandler
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly PasswordHasher $passwordHasher,
        private readonly IdGenerator $ids,
    ) {
    }

    public function handle(EnsureAdminUserCommand $command): EnsureAdminUserResult
    {
        $email = trim($command->email);
        $password = (string) $command->password;

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('Invalid email.');
        }
        if ($password === '') {
            throw new \InvalidArgumentException('Password cannot be empty.');
        }

        $existing = $this->users->findByEmail($email);

        if ($existing === null) {
            $user = new User(
                id: UserId::fromUuid($this->ids->newUuid()),
                email: $email,
                passwordHash: $this->passwordHasher->hash($password),
                roles: ['ROLE_ADMIN'],
            );
            $this->users->save($user);

            return new EnsureAdminUserResult((string) $user->id, $user->email, $user->roles, true, false);
        }

        $roles = $existing->roles;
        if (!in_array('ROLE_ADMIN', $roles, true)) {
            $roles[] = 'ROLE_ADMIN';
        }
        $roles = array_values(array_unique($roles));

        // Always enforce the provided password for a deterministic bootstrap.
        $user = new User(
            id: $existing->id,
            email: $existing->email,
            passwordHash: $this->passwordHasher->hash($password),
            roles: $roles,
        );
        $this->users->save($user);

        return new EnsureAdminUserResult((string) $user->id, $user->email, $user->roles, false, true);
    }
}
