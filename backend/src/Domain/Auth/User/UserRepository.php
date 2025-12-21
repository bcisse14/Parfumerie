<?php

declare(strict_types=1);

namespace App\Domain\Auth\User;

interface UserRepository
{
    public function save(User $user): void;

    public function findByEmail(string $email): ?User;

    public function findById(UserId $id): ?User;

    /**
     * @return list<User>
     */
    public function listAll(int $limit = 200): array;

    public function delete(UserId $id): void;
}
