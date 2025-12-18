<?php

declare(strict_types=1);

namespace App\Application\Auth\Admin\EnsureAdminUser;

final class EnsureAdminUserResult
{
    public function __construct(
        public readonly string $id,
        public readonly string $email,
        /** @var list<string> */
        public readonly array $roles,
        public readonly bool $created,
        public readonly bool $updated,
    ) {
    }
}
