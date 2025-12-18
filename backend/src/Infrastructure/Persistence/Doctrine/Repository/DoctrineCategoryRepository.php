<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Catalog\Category\Category;
use App\Domain\Catalog\Category\CategoryId;
use App\Domain\Catalog\Category\CategoryRepository;
use App\Domain\Shared\Id\Uuid;
use App\Infrastructure\Persistence\Doctrine\Entity\CategoryDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrineCategoryRepository implements CategoryRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function save(Category $category): void
    {
        $entity = $this->em->find(CategoryDoctrine::class, (string) $category->id);
        if (!$entity instanceof CategoryDoctrine) {
            $entity = new CategoryDoctrine();
            $entity->setId((string) $category->id);
        }

        $entity->setName($category->name);
        $entity->setSlug($category->slug);

        $this->em->persist($entity);
        $this->em->flush();
    }

    public function findById(CategoryId $id): ?Category
    {
        $entity = $this->em->find(CategoryDoctrine::class, (string) $id);
        return $entity instanceof CategoryDoctrine ? $this->toDomain($entity) : null;
    }

    public function findBySlug(string $slug): ?Category
    {
        $repo = $this->em->getRepository(CategoryDoctrine::class);
        $entity = $repo->findOneBy(['slug' => $slug]);

        return $entity instanceof CategoryDoctrine ? $this->toDomain($entity) : null;
    }

    public function listAll(): array
    {
        $repo = $this->em->getRepository(CategoryDoctrine::class);
        $rows = $repo->findBy([], ['name' => 'ASC']);

        return array_map(fn (CategoryDoctrine $e) => $this->toDomain($e), $rows);
    }

    public function delete(Category $category): void
    {
        $entity = $this->em->find(CategoryDoctrine::class, (string) $category->id);
        if (!$entity instanceof CategoryDoctrine) {
            return;
        }

        $this->em->remove($entity);
        $this->em->flush();
    }

    private function toDomain(CategoryDoctrine $entity): Category
    {
        return new Category(
            id: CategoryId::fromUuid(Uuid::fromString($entity->getId())),
            name: $entity->getName(),
            slug: $entity->getSlug(),
        );
    }
}
