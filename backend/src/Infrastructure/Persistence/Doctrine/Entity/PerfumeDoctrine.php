<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'perfumes')]
class PerfumeDoctrine
{
    #[ORM\Id]
    #[ORM\Column(type: 'string', length: 36)]
    private string $id;

    #[ORM\Column(type: 'string', length: 255)]
    private string $name;

    #[ORM\Column(type: 'string', length: 255)]
    private string $brand;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $description = null;

    #[ORM\Column(type: 'integer')]
    private int $priceCents;

    #[ORM\Column(type: 'integer', nullable: true)]
    private ?int $salePriceCents = null;

    #[ORM\Column(type: 'smallint', nullable: true)]
    private ?int $discountPercent = null;

    #[ORM\Column(type: 'integer')]
    private int $stockQuantity;

    #[ORM\Column(type: 'json')]
    private array $imageUrls = [];

    #[ORM\Column(type: 'string', length: 100, nullable: true)]
    private ?string $scentFamily = null;

    #[ORM\Column(type: 'string', length: 20, nullable: true)]
    private ?string $gender = null;

    #[ORM\Column(type: 'json')]
    private array $topNotes = [];

    #[ORM\Column(type: 'json')]
    private array $heartNotes = [];

    #[ORM\Column(type: 'json')]
    private array $baseNotes = [];

    #[ORM\Column(type: 'decimal', precision: 2, scale: 1, nullable: true)]
    private ?string $teneur = null;

    #[ORM\Column(type: 'boolean')]
    private bool $isOnSale = false;

    public function getId(): string
    {
        return $this->id;
    }

    public function setId(string $id): void
    {
        $this->id = $id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setName(string $name): void
    {
        $this->name = $name;
    }

    public function getBrand(): string
    {
        return $this->brand;
    }

    public function setBrand(string $brand): void
    {
        $this->brand = $brand;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): void
    {
        $this->description = $description;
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

    /**
     * @return array<string>
     */
    public function getImageUrls(): array
    {
        return $this->imageUrls;
    }

    /**
     * @param array<string> $imageUrls
     */
    public function setImageUrls(array $imageUrls): void
    {
        $this->imageUrls = $imageUrls;
    }

    public function getScentFamily(): ?string
    {
        return $this->scentFamily;
    }

    public function setScentFamily(?string $scentFamily): void
    {
        $this->scentFamily = $scentFamily;
    }

    public function getGender(): ?string
    {
        return $this->gender;
    }

    public function setGender(?string $gender): void
    {
        $this->gender = $gender;
    }

    /**
     * @return array<array{name: string, percentage: int}>
     */
    public function getTopNotes(): array
    {
        return $this->topNotes;
    }

    /**
     * @param array<array{name: string, percentage: int}> $topNotes
     */
    public function setTopNotes(array $topNotes): void
    {
        $this->topNotes = $topNotes;
    }

    /**
     * @return array<array{name: string, percentage: int}>
     */
    public function getHeartNotes(): array
    {
        return $this->heartNotes;
    }

    /**
     * @param array<array{name: string, percentage: int}> $heartNotes
     */
    public function setHeartNotes(array $heartNotes): void
    {
        $this->heartNotes = $heartNotes;
    }

    /**
     * @return array<array{name: string, percentage: int}>
     */
    public function getBaseNotes(): array
    {
        return $this->baseNotes;
    }

    /**
     * @param array<array{name: string, percentage: int}> $baseNotes
     */
    public function setBaseNotes(array $baseNotes): void
    {
        $this->baseNotes = $baseNotes;
    }

    public function getTeneur(): ?float
    {
        return $this->teneur === null ? null : (float) $this->teneur;
    }

    public function setTeneur(?float $teneur): void
    {
        $this->teneur = $teneur === null ? null : number_format($teneur, 1, '.', '');
    }

    public function isOnSale(): bool
    {
        return $this->isOnSale;
    }

    public function setIsOnSale(bool $isOnSale): void
    {
        $this->isOnSale = $isOnSale;
    }
}
