<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Order;

final class Order
{
    /**
     * @param array{line1: string, line2?: ?string, postalCode: string, city: string, country: string} $shippingAddress
     * @param list<OrderItem> $items
     */
    public function __construct(
        public OrderId $id,
        public OrderStatus $status,
        public string $customerEmail,
        public string $customerName,
        public ?string $customerPhone,
        public array $shippingAddress,
        public array $items,
        public int $subtotalCents,
        public int $shippingCents,
        public int $totalCents,
        public \DateTimeImmutable $createdAt,
        public \DateTimeImmutable $updatedAt,
        public ?string $trackingNumber = null,
        public ?string $stripeCheckoutSessionId = null,
        public ?string $stripePaymentIntentId = null,
        public ?\DateTimeImmutable $paidAt = null,
    ) {
        if (trim($this->customerEmail) === '') {
            throw new \InvalidArgumentException('customerEmail is required.');
        }
        if (trim($this->customerName) === '') {
            throw new \InvalidArgumentException('customerName is required.');
        }
        if ($this->subtotalCents < 0 || $this->shippingCents < 0 || $this->totalCents < 0) {
            throw new \InvalidArgumentException('totals cannot be negative.');
        }
    }

    /**
     * @return list<array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}>
     */
    public function itemsArray(): array
    {
        return array_map(fn (OrderItem $i) => $i->toArray(), $this->items);
    }

    /**
     * @return array{
     *   id: string,
     *   status: string,
     *   customerEmail: string,
     *   customerName: string,
     *   customerPhone: ?string,
     *   shippingAddress: array{line1: string, line2?: ?string, postalCode: string, city: string, country: string},
     *   items: list<array{perfumeId: string, variantId: ?string, brand: string, name: string, volumeMl: ?int, unitPriceCents: int, quantity: int, lineTotalCents: int}>,
     *   subtotalCents: int,
     *   shippingCents: int,
     *   totalCents: int,
     *   trackingNumber: ?string,
     *   createdAt: string,
     *   updatedAt: string
     * }
     */
    public function toArray(): array
    {
        return [
            'id' => (string) $this->id,
            'status' => $this->status->value,
            'customerEmail' => $this->customerEmail,
            'customerName' => $this->customerName,
            'customerPhone' => $this->customerPhone,
            'shippingAddress' => $this->shippingAddress,
            'items' => $this->itemsArray(),
            'subtotalCents' => $this->subtotalCents,
            'shippingCents' => $this->shippingCents,
            'totalCents' => $this->totalCents,
            'trackingNumber' => $this->trackingNumber,
            'stripeCheckoutSessionId' => $this->stripeCheckoutSessionId,
            'stripePaymentIntentId' => $this->stripePaymentIntentId,
            'paidAt' => $this->paidAt?->format(DATE_ATOM),
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'updatedAt' => $this->updatedAt->format(DATE_ATOM),
        ];
    }
}
