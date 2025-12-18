<?php

declare(strict_types=1);

namespace App\Application\Auth\Register;

final class RegisterUserResult
{
    public function __construct(
        public readonly string $id,
        public readonly string $email,
    ) {
    }
}
