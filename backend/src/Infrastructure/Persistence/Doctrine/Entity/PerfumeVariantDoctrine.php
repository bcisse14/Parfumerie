<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'perfume_variants')]
class PerfumeVariantDoctrine
{
    #[ORM\Id]
    #[ORM\Column(type: 'string', length: 36)]
    private string $id;

    #[ORM\Column(type: 'string', length: 36)]
    private string $perfumeId;

    #[ORM\Column(type: 'integer')]
    private int $volumeMl;

    #[ORM\Column(type: 'integer')]
    private int $priceCents;

    #[ORM\Column(type: 'integer', nullable: true)]
    private ?int $salePriceCents = null;

    #[ORM\Column(type: 'smallint', nullable: true)]
    private ?int $discountPercent = null;

    #[ORM\Column(type: 'integer')]
    private int $stockQuantity;

    public function getId(): string
    {
        return $this->id;
    }

    public function setId(string $id): void
    {
        $this->id = $id;
    }

    public function getPerfumeId(): string
    {
        return $this->perfumeId;
    }

    public function setPerfumeId(string $perfumeId): void
    {
        $this->perfumeId = $perfumeId;
    }

    public function getVolumeMl(): int
    {
        return $this->volumeMl;
    }

    public function setVolumeMl(int $volumeMl): void
    {
        $this->volumeMl = $volumeMl;
    }

    public function getPriceCents(): int
    {
        return $this->priceCents;
    }

    public function setPriceCents(int $priceCents): void
    {
        $this->priceCents = $priceCents;
    }

    public function getSalePriceCents(): ?int
    {
        return $this->salePriceCents;
    }

    public function setSalePriceCents(?int $salePriceCents): void
    {
        $this->salePriceCents = $salePriceCents;
    }

    public function getDiscountPercent(): ?int
    {
        return $this->discountPercent;
    }

    public function setDiscountPercent(?int $discountPercent): void
    {
        $this->discountPercent = $discountPercent;
    }

    public function getStockQuantity(): int
    {
        return $this->stockQuantity;
    }

    public function setStockQuantity(int $stockQuantity): void
    {
        $this->stockQuantity = $stockQuantity;
    }
}
