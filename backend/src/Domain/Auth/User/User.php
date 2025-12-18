<?php

declare(strict_types=1);

namespace App\Domain\Auth\User;

final class User
{
    /**
     * @param list<string> $roles
     */
    public function __construct(
        public readonly UserId $id,
        public readonly string $email,
        public readonly string $passwordHash,
        public readonly array $roles = ['ROLE_USER'],
    ) {
        if ($this->email === '' || !filter_var($this->email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('Invalid email.');
        }
        if ($this->passwordHash === '') {
            throw new \InvalidArgumentException('Password hash cannot be empty.');
        }
    }
}
