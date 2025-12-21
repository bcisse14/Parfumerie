<?php

declare(strict_types=1);

namespace App\Infrastructure\OAuth;

use App\Infrastructure\Persistence\Doctrine\Entity\UserDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class OAuthUserProvisioner
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function getOrCreateUser(string $email): UserDoctrine
    {
        $email = trim(mb_strtolower($email));
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('Invalid email from OAuth provider.');
        }

        $repo = $this->em->getRepository(UserDoctrine::class);
        $existing = $repo->findOneBy(['email' => $email]);
        if ($existing instanceof UserDoctrine) {
            return $existing;
        }

        $user = new UserDoctrine();
        $user->setId($this->newUuid());
        $user->setEmail($email);
        // OAuth users do not use password login by default.
        $user->setPassword(password_hash(bin2hex(random_bytes(32)), PASSWORD_BCRYPT));
        $user->setRoles(['ROLE_USER']);

        $this->em->persist($user);
        $this->em->flush();

        return $user;
    }

    private function newUuid(): string
    {
        // Use ramsey/uuid without pulling it into domain.
        return \Ramsey\Uuid\Uuid::uuid4()->toString();
    }
}
