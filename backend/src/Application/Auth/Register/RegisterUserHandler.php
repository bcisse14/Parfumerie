<?php

declare(strict_types=1);

namespace App\Application\Auth\Register;

use App\Application\Port\IdGenerator;
use App\Application\Port\PasswordHasher;
use App\Domain\Auth\User\User;
use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;

final class RegisterUserHandler
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly PasswordHasher $passwordHasher,
        private readonly IdGenerator $idGenerator,
    ) {
    }

    public function handle(RegisterUserCommand $command): RegisterUserResult
    {
        $existing = $this->users->findByEmail($command->email);
        if ($existing !== null) {
            throw new \DomainException('Email already used.');
        }

        $passwordHash = $this->passwordHasher->hash($command->plainPassword);

        $user = new User(
            id: UserId::fromUuid($this->idGenerator->newUuid()),
            email: $command->email,
            passwordHash: $passwordHash,
        );

        $this->users->save($user);

        return new RegisterUserResult((string) $user->id, $user->email);
    }
}
