<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'orders')]
class OrderDoctrine
{
    #[ORM\Id]
    #[ORM\Column(type: 'string', length: 36)]
    private string $id;

    #[ORM\Column(type: 'string', length: 20)]
    private string $status;

    #[ORM\Column(type: 'string', length: 255)]
    private string $customerEmail;

    #[ORM\Column(type: 'string', length: 255)]
    private string $customerName;

    #[ORM\Column(type: 'string', length: 30, nullable: true)]
    private ?string $customerPhone = null;

    /**
     * @var array{line1: string, line2?: ?string, postalCode: string, city: string, country: string}
     */
    #[ORM\Column(type: 'json')]
    private array $shippingAddress = [];

    /**
     * @var list<array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}>
     */
    #[ORM\Column(type: 'json')]
    private array $items = [];

    #[ORM\Column(type: 'integer')]
    private int $subtotalCents;

    #[ORM\Column(type: 'integer')]
    private int $shippingCents;

    #[ORM\Column(type: 'integer')]
    private int $totalCents;

    #[ORM\Column(type: 'string', length: 64, nullable: true)]
    private ?string $trackingNumber = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $stripeCheckoutSessionId = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $stripePaymentIntentId = null;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $paidAt = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $updatedAt;

    public function getId(): string
    {
        return $this->id;
    }

    public function setId(string $id): void
    {
        $this->id = $id;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): void
    {
        $this->status = $status;
    }

    public function getCustomerEmail(): string
    {
        return $this->customerEmail;
    }

    public function setCustomerEmail(string $customerEmail): void
    {
        $this->customerEmail = $customerEmail;
    }

    public function getCustomerName(): string
    {
        return $this->customerName;
    }

    public function setCustomerName(string $customerName): void
    {
        $this->customerName = $customerName;
    }

    public function getCustomerPhone(): ?string
    {
        return $this->customerPhone;
    }

    public function setCustomerPhone(?string $customerPhone): void
    {
        $this->customerPhone = $customerPhone;
    }

    /**
     * @return array{line1: string, line2?: ?string, postalCode: string, city: string, country: string}
     */
    public function getShippingAddress(): array
    {
        return $this->shippingAddress;
    }

    /**
     * @param array{line1: string, line2?: ?string, postalCode: string, city: string, country: string} $shippingAddress
     */
    public function setShippingAddress(array $shippingAddress): void
    {
        $this->shippingAddress = $shippingAddress;
    }

    /**
     * @return list<array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}>
     */
    public function getItems(): array
    {
        return $this->items;
    }

    /**
     * @param list<array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}> $items
     */
    public function setItems(array $items): void
    {
        $this->items = $items;
    }

    public function getSubtotalCents(): int
    {
        return $this->subtotalCents;
    }

    public function setSubtotalCents(int $subtotalCents): void
    {
        $this->subtotalCents = $subtotalCents;
    }

    public function getShippingCents(): int
    {
        return $this->shippingCents;
    }

    public function setShippingCents(int $shippingCents): void
    {
        $this->shippingCents = $shippingCents;
    }

    public function getTotalCents(): int
    {
        return $this->totalCents;
    }

    public function setTotalCents(int $totalCents): void
    {
        $this->totalCents = $totalCents;
    }

    public function getTrackingNumber(): ?string
    {
        return $this->trackingNumber;
    }

    public function setTrackingNumber(?string $trackingNumber): void
    {
        $this->trackingNumber = $trackingNumber;
    }

    public function getStripeCheckoutSessionId(): ?string
    {
        return $this->stripeCheckoutSessionId;
    }

    public function setStripeCheckoutSessionId(?string $stripeCheckoutSessionId): void
    {
        $this->stripeCheckoutSessionId = $stripeCheckoutSessionId;
    }

    public function getStripePaymentIntentId(): ?string
    {
        return $this->stripePaymentIntentId;
    }

    public function setStripePaymentIntentId(?string $stripePaymentIntentId): void
    {
        $this->stripePaymentIntentId = $stripePaymentIntentId;
    }

    public function getPaidAt(): ?\DateTimeImmutable
    {
        return $this->paidAt;
    }

    public function setPaidAt(?\DateTimeImmutable $paidAt): void
    {
        $this->paidAt = $paidAt;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeImmutable $createdAt): void
    {
        $this->createdAt = $createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(\DateTimeImmutable $updatedAt): void
    {
        $this->updatedAt = $updatedAt;
    }
}
