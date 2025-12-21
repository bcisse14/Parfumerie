<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Catalog\Perfume\Money;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeVariant;
use App\Domain\Catalog\Perfume\PerfumeVariantId;
use App\Domain\Catalog\Perfume\PerfumeVariantRepository;
use App\Domain\Shared\Id\Uuid;
use App\Infrastructure\Persistence\Doctrine\Entity\PerfumeVariantDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrinePerfumeVariantRepository implements PerfumeVariantRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function save(PerfumeVariant $variant): void
    {
        $entity = $this->em->find(PerfumeVariantDoctrine::class, (string) $variant->id);
        if (!$entity instanceof PerfumeVariantDoctrine) {
            $entity = new PerfumeVariantDoctrine();
            $entity->setId((string) $variant->id);
            $entity->setPerfumeId((string) $variant->perfumeId);
        }

        $entity->setVolumeMl($variant->volumeMl);
        $entity->setPriceCents($variant->price->cents);
        $entity->setSalePriceCents($variant->salePriceCents);
        $entity->setDiscountPercent($variant->discountPercent);
        $entity->setStockQuantity($variant->stockQuantity);

        $this->em->persist($entity);
        $this->em->flush();
    }

    public function findById(PerfumeVariantId $id): ?PerfumeVariant
    {
        $entity = $this->em->find(PerfumeVariantDoctrine::class, (string) $id);

        if (!$entity instanceof PerfumeVariantDoctrine) {
            return null;
        }

        return $this->toDomain($entity);
    }

    public function findByPerfumeId(PerfumeId $perfumeId): array
    {
        $repo = $this->em->getRepository(PerfumeVariantDoctrine::class);
        $rows = $repo->findBy(['perfumeId' => (string) $perfumeId], ['volumeMl' => 'ASC']);

        return array_map(fn (PerfumeVariantDoctrine $e) => $this->toDomain($e), $rows);
    }

    public function delete(PerfumeVariant $variant): void
    {
        $entity = $this->em->find(PerfumeVariantDoctrine::class, (string) $variant->id);
        if (!$entity instanceof PerfumeVariantDoctrine) {
            return;
        }

        $this->em->remove($entity);
        $this->em->flush();
    }

    private function toDomain(PerfumeVariantDoctrine $entity): PerfumeVariant
    {
        return new PerfumeVariant(
            id: PerfumeVariantId::fromUuid(Uuid::fromString($entity->getId())),
            perfumeId: PerfumeId::fromUuid(Uuid::fromString($entity->getPerfumeId())),
            volumeMl: $entity->getVolumeMl(),
            price: Money::fromCents($entity->getPriceCents()),
            salePriceCents: $entity->getSalePriceCents(),
            discountPercent: $entity->getDiscountPercent(),
            stockQuantity: $entity->getStockQuantity(),
        );
    }
}
