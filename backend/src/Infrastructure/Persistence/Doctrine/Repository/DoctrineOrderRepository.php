<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Checkout\Order\Order;
use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderItem;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Checkout\Order\OrderStatus;
use App\Domain\Shared\Id\Uuid;
use App\Infrastructure\Persistence\Doctrine\Entity\OrderDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrineOrderRepository implements OrderRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function save(Order $order): void
    {
        $entity = $this->em->find(OrderDoctrine::class, (string) $order->id);
        if (!$entity instanceof OrderDoctrine) {
            $entity = new OrderDoctrine();
            $entity->setId((string) $order->id);
            $entity->setCreatedAt($order->createdAt);
        }

        $entity->setStatus($order->status->value);
        $entity->setCustomerEmail($order->customerEmail);
        $entity->setCustomerName($order->customerName);
        $entity->setCustomerPhone($order->customerPhone);
        $entity->setShippingAddress($order->shippingAddress);
        $entity->setItems($order->itemsArray());
        $entity->setSubtotalCents($order->subtotalCents);
        $entity->setShippingCents($order->shippingCents);
        $entity->setTotalCents($order->totalCents);
        $entity->setTrackingNumber($order->trackingNumber);
        $entity->setStripeCheckoutSessionId($order->stripeCheckoutSessionId);
        $entity->setStripePaymentIntentId($order->stripePaymentIntentId);
        $entity->setPaidAt($order->paidAt);
        $entity->setUpdatedAt($order->updatedAt);

        $this->em->persist($entity);
        $this->em->flush();
    }

    public function findById(OrderId $id): ?Order
    {
        $entity = $this->em->find(OrderDoctrine::class, (string) $id);
        if (!$entity instanceof OrderDoctrine) {
            return null;
        }

        return $this->toDomain($entity);
    }

    public function listAll(int $limit = 100): array
    {
        $repo = $this->em->getRepository(OrderDoctrine::class);
        $rows = $repo->findBy([], ['createdAt' => 'DESC'], $limit);

        return array_map(fn (OrderDoctrine $e) => $this->toDomain($e), $rows);
    }

    private function toDomain(OrderDoctrine $entity): Order
    {
        $items = [];
        foreach ($entity->getItems() as $row) {
            $items[] = new OrderItem(
                perfumeId: (string) ($row['perfumeId'] ?? ''),
                variantId: isset($row['variantId']) ? (string) $row['variantId'] : null,
                brand: (string) ($row['brand'] ?? ''),
                name: (string) ($row['name'] ?? ''),
                volumeMl: array_key_exists('volumeMl', $row) && $row['volumeMl'] !== null ? (int) $row['volumeMl'] : null,
                unitPriceCents: (int) ($row['unitPriceCents'] ?? 0),
                quantity: (int) ($row['quantity'] ?? 1),
            );
        }

        $status = OrderStatus::tryFrom($entity->getStatus()) ?? OrderStatus::Pending;

        return new Order(
            id: OrderId::fromUuid(Uuid::fromString($entity->getId())),
            status: $status,
            customerEmail: $entity->getCustomerEmail(),
            customerName: $entity->getCustomerName(),
            customerPhone: $entity->getCustomerPhone(),
            shippingAddress: $entity->getShippingAddress(),
            items: $items,
            subtotalCents: $entity->getSubtotalCents(),
            shippingCents: $entity->getShippingCents(),
            totalCents: $entity->getTotalCents(),
            createdAt: $entity->getCreatedAt(),
            updatedAt: $entity->getUpdatedAt(),
            trackingNumber: $entity->getTrackingNumber(),
            stripeCheckoutSessionId: $entity->getStripeCheckoutSessionId(),
            stripePaymentIntentId: $entity->getStripePaymentIntentId(),
            paidAt: $entity->getPaidAt(),
        );
    }
}
