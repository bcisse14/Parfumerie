<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Catalog\Perfume\Money;
use App\Domain\Catalog\Perfume\Perfume;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeNote;
use App\Domain\Catalog\Perfume\PerfumeRepository;
use App\Domain\Shared\Id\Uuid;
use App\Infrastructure\Persistence\Doctrine\Entity\PerfumeDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrinePerfumeRepository implements PerfumeRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function save(Perfume $perfume): void
    {
        $entity = $this->em->find(PerfumeDoctrine::class, (string) $perfume->id);
        if (!$entity instanceof PerfumeDoctrine) {
            $entity = new PerfumeDoctrine();
            $entity->setId((string) $perfume->id);
        }

        $entity->setName($perfume->name);
        $entity->setBrand($perfume->brand);
        $entity->setDescription($perfume->description);
        $entity->setPriceCents($perfume->price->cents);
        $entity->setSalePriceCents($perfume->salePriceCents);
        $entity->setDiscountPercent($perfume->discountPercent);
        $entity->setStockQuantity($perfume->stockQuantity);
        $entity->setImageUrls($perfume->imageUrls);
        $entity->setScentFamily($perfume->scentFamily);
        $entity->setGender($perfume->gender);
        $entity->setTopNotes(array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->topNotes));
        $entity->setHeartNotes(array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->heartNotes));
        $entity->setBaseNotes(array_map(fn(PerfumeNote $n) => $n->toArray(), $perfume->baseNotes));
        $entity->setTeneur($perfume->teneur);
        $isOnSale = $perfume->salePriceCents !== null || (($perfume->discountPercent ?? 0) > 0);
        $perfume->isOnSale = $isOnSale;
        $entity->setIsOnSale($isOnSale);

        $this->em->persist($entity);
        $this->em->flush();
    }

    public function findById(PerfumeId $id): ?Perfume
    {
        $entity = $this->em->find(PerfumeDoctrine::class, (string) $id);

        if (!$entity instanceof PerfumeDoctrine) {
            return null;
        }

        return $this->toDomain($entity);
    }

    public function listAll(): array
    {
        $repo = $this->em->getRepository(PerfumeDoctrine::class);
        $rows = $repo->findBy([], ['name' => 'ASC']);

        return array_map(fn (PerfumeDoctrine $e) => $this->toDomain($e), $rows);
    }

    public function findByFilters(array $filters): array
    {
        $qb = $this->em->createQueryBuilder();
        $qb->select('p')
            ->from(PerfumeDoctrine::class, 'p')
            ->orderBy('p.name', 'ASC');

        // Search by name or brand
        if (!empty($filters['search'])) {
            $qb->andWhere('LOWER(p.name) LIKE :search OR LOWER(p.brand) LIKE :search')
                ->setParameter('search', '%' . strtolower($filters['search']) . '%');
        }

        // Filter by gender
        if (!empty($filters['gender'])) {
            $qb->andWhere('p.gender = :gender')
                ->setParameter('gender', $filters['gender']);
        }

        // Filter by scent family
        if (!empty($filters['scentFamily'])) {
            $qb->andWhere('p.scentFamily = :scentFamily')
                ->setParameter('scentFamily', $filters['scentFamily']);
        }

        // Filter by price range
        if (isset($filters['minPrice'])) {
            $qb->andWhere('p.priceCents >= :minPrice')
                ->setParameter('minPrice', $filters['minPrice']);
        }
        if (isset($filters['maxPrice'])) {
            $qb->andWhere('p.priceCents <= :maxPrice')
                ->setParameter('maxPrice', $filters['maxPrice']);
        }

        // Filter by promotion
        if (array_key_exists('isOnSale', $filters) && $filters['isOnSale'] !== null) {
            $qb->andWhere('p.isOnSale = :isOnSale')
                ->setParameter('isOnSale', (bool) $filters['isOnSale']);
        }

        // Filter by notes - we filter in PHP since JSON_SEARCH is not in DQL
        $entities = $qb->getQuery()->getResult();
        
        // Apply notes filter in PHP
        if (!empty($filters['notes']) && is_array($filters['notes'])) {
            $entities = array_filter($entities, function (PerfumeDoctrine $entity) use ($filters) {
                $allNotes = array_merge(
                    $entity->getTopNotes(),
                    $entity->getHeartNotes(),
                    $entity->getBaseNotes()
                );
                
                foreach ($filters['notes'] as $searchNote) {
                    foreach ($allNotes as $note) {
                        if (isset($note['name']) && stripos($note['name'], $searchNote) !== false) {
                            return true;
                        }
                    }
                }
                return false;
            });

            // array_filter preserves keys; ensure JSON encodes as a list ([]) not an object ({}).
            $entities = array_values($entities);
        }

        return array_map(fn (PerfumeDoctrine $e) => $this->toDomain($e), $entities);
    }

    public function delete(Perfume $perfume): void
    {
        $entity = $this->em->find(PerfumeDoctrine::class, (string) $perfume->id);
        if (!$entity instanceof PerfumeDoctrine) {
            return;
        }

        $this->em->remove($entity);
        $this->em->flush();
    }

    private function toDomain(PerfumeDoctrine $entity): Perfume
    {
        return new Perfume(
            id: PerfumeId::fromUuid(Uuid::fromString($entity->getId())),
            name: $entity->getName(),
            brand: $entity->getBrand(),
            description: $entity->getDescription(),
            price: Money::fromCents($entity->getPriceCents()),
            salePriceCents: $entity->getSalePriceCents(),
            discountPercent: $entity->getDiscountPercent(),
            stockQuantity: $entity->getStockQuantity(),
            imageUrls: $entity->getImageUrls(),
            scentFamily: $entity->getScentFamily(),
            gender: $entity->getGender(),
            topNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $entity->getTopNotes()),
            heartNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $entity->getHeartNotes()),
            baseNotes: array_map(fn(array $n) => PerfumeNote::fromArray($n), $entity->getBaseNotes()),
            teneur: $entity->getTeneur(),
            isOnSale: $entity->isOnSale(),
        );
    }
}
