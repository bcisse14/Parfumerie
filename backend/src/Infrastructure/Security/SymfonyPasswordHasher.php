<?php

declare(strict_types=1);

namespace App\Infrastructure\Security;

use App\Application\Port\PasswordHasher;
use App\Infrastructure\Persistence\Doctrine\Entity\UserDoctrine;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class SymfonyPasswordHasher implements PasswordHasher
{
    public function __construct(private readonly UserPasswordHasherInterface $hasher)
    {
    }

    public function hash(string $plainPassword): string
    {
        $dummyUser = new UserDoctrine();

        return $this->hasher->hashPassword($dummyUser, $plainPassword);
    }
}
