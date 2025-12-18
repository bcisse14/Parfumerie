<?php

declare(strict_types=1);

namespace App\Domain\Auth\User;

interface UserRepository
{
    public function save(User $user): void;

    public function findByEmail(string $email): ?User;
}
