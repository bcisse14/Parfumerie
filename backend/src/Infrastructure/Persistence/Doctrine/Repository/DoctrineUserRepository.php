<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Auth\User\User;
use App\Domain\Auth\User\UserId;
use App\Domain\Auth\User\UserRepository;
use App\Domain\Shared\Id\Uuid;
use App\Infrastructure\Persistence\Doctrine\Entity\UserDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrineUserRepository implements UserRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    private function toDomain(UserDoctrine $entity): User
    {
        return new User(
            id: UserId::fromUuid(Uuid::fromString($entity->getId())),
            email: $entity->getEmail(),
            passwordHash: $entity->getPassword(),
            roles: $entity->getRoles(),
        );
    }

    public function save(User $user): void
    {
        $entity = $this->em->find(UserDoctrine::class, (string) $user->id);
        if (!$entity instanceof UserDoctrine) {
            $entity = new UserDoctrine();
            $entity->setId((string) $user->id);
        }

        $entity->setEmail($user->email);
        $entity->setPassword($user->passwordHash);
        $entity->setRoles($user->roles);

        $this->em->persist($entity);
        $this->em->flush();
    }

    public function findByEmail(string $email): ?User
    {
        $repo = $this->em->getRepository(UserDoctrine::class);
        $entity = $repo->findOneBy(['email' => $email]);

        if (!$entity instanceof UserDoctrine) {
            return null;
        }

        return $this->toDomain($entity);
    }

    public function findById(UserId $id): ?User
    {
        $entity = $this->em->find(UserDoctrine::class, (string) $id);
        if (!$entity instanceof UserDoctrine) {
            return null;
        }

        return $this->toDomain($entity);
    }

    public function listAll(int $limit = 200): array
    {
        $repo = $this->em->getRepository(UserDoctrine::class);
        $rows = $repo->findBy([], ['email' => 'ASC'], $limit);

        return array_map(fn (UserDoctrine $e) => $this->toDomain($e), $rows);
    }

    public function delete(UserId $id): void
    {
        $entity = $this->em->find(UserDoctrine::class, (string) $id);
        if (!$entity instanceof UserDoctrine) {
            return;
        }

        $this->em->remove($entity);
        $this->em->flush();
    }
}
