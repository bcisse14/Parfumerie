<?php

declare(strict_types=1);

namespace App\Application\Checkout\Order\CreateOrder;

use App\Application\Port\IdGenerator;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeRepository;
use App\Domain\Catalog\Perfume\PerfumeVariantId;
use App\Domain\Catalog\Perfume\PerfumeVariantRepository;
use App\Domain\Checkout\Order\Order;
use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderItem;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Checkout\Order\OrderStatus;
use App\Domain\Checkout\Shipping\ShippingFeePolicy;
use App\Domain\Checkout\Shipping\ShippingSettingsRepository;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

final class CreateOrderHandler
{
    public function __construct(
        private readonly IdGenerator $idGenerator,
        private readonly OrderRepository $orderRepository,
        private readonly PerfumeRepository $perfumeRepository,
        private readonly PerfumeVariantRepository $variantRepository,
        private readonly ShippingSettingsRepository $shippingSettingsRepository,
    ) {
    }

    /**
     * @return array{id: string}
     */
    public function handle(CreateOrderCommand $command): array
    {
        if (trim($command->customerEmail) === '' || trim($command->customerName) === '') {
            throw new BadRequestHttpException('customerEmail and customerName are required.');
        }
        if (!isset($command->shippingAddress['line1'], $command->shippingAddress['postalCode'], $command->shippingAddress['city'], $command->shippingAddress['country'])) {
            throw new BadRequestHttpException('shippingAddress is incomplete.');
        }
        if (count($command->items) === 0) {
            throw new BadRequestHttpException('items is required.');
        }

        $items = [];
        $subtotalCents = 0;
        $variantStockToDecrement = [];
        $perfumeStockToDecrement = [];

        foreach ($command->items as $row) {
            $perfumeIdStr = (string) ($row['perfumeId'] ?? '');
            $variantIdStr = array_key_exists('variantId', $row) ? ($row['variantId'] !== null ? (string) $row['variantId'] : null) : null;
            $quantity = (int) ($row['quantity'] ?? 0);

            if (trim($perfumeIdStr) === '' || $quantity <= 0) {
                throw new BadRequestHttpException('Each item must have perfumeId and quantity >= 1.');
            }

            $perfumeId = PerfumeId::fromUuid(Uuid::fromString($perfumeIdStr));
            $perfume = $this->perfumeRepository->findById($perfumeId);
            if (!$perfume) {
                throw new BadRequestHttpException(sprintf('Perfume not found: %s', $perfumeIdStr));
            }

            $volumeMl = null;
            $unitPriceCents = $perfume->effectivePriceCents();

            if ($variantIdStr !== null) {
                $variant = $this->variantRepository->findById(PerfumeVariantId::fromUuid(Uuid::fromString($variantIdStr)));
                if (!$variant) {
                    throw new BadRequestHttpException(sprintf('Variant not found: %s', $variantIdStr));
                }
                if ((string) $variant->perfumeId !== (string) $perfume->id) {
                    throw new BadRequestHttpException('Variant does not belong to perfume.');
                }
                if ($variant->stockQuantity < $quantity) {
                    throw new BadRequestHttpException('Insufficient stock for selected variant.');
                }

                $variantStockToDecrement[] = ['variant' => $variant, 'quantity' => $quantity];
                $volumeMl = $variant->volumeMl;
                $unitPriceCents = $variant->effectivePriceCents();
            } else {
                if ($perfume->stockQuantity < $quantity) {
                    throw new BadRequestHttpException('Insufficient stock for selected perfume.');
                }

                $perfumeStockToDecrement[] = ['perfume' => $perfume, 'quantity' => $quantity];
            }

            $item = new OrderItem(
                perfumeId: (string) $perfume->id,
                variantId: $variantIdStr,
                brand: $perfume->brand,
                name: $perfume->name,
                volumeMl: $volumeMl,
                unitPriceCents: $unitPriceCents,
                quantity: $quantity,
            );

            $subtotalCents += $item->lineTotalCents();
            $items[] = $item;
        }

        foreach ($variantStockToDecrement as $row) {
            $variant = $row['variant'];
            $variant->stockQuantity -= (int) $row['quantity'];
            $this->variantRepository->save($variant);
        }

        foreach ($perfumeStockToDecrement as $row) {
            $perfume = $row['perfume'];
            $perfume->stockQuantity -= (int) $row['quantity'];
            $this->perfumeRepository->save($perfume);
        }

        $shippingSettings = $this->shippingSettingsRepository->get();
        $shippingCents = $shippingSettings->policy === ShippingFeePolicy::Fixed
            ? $shippingSettings->fixedFeeCents
            : ($subtotalCents >= $shippingSettings->freeShippingAboveCents ? 0 : $shippingSettings->fixedFeeCents);

        $now = new \DateTimeImmutable();
        $orderId = OrderId::fromUuid($this->idGenerator->newUuid());
        $trackingNumber = self::generateTrackingNumber();
        $order = new Order(
            id: $orderId,
            status: OrderStatus::Pending,
            customerEmail: $command->customerEmail,
            customerName: $command->customerName,
            customerPhone: $command->customerPhone,
            shippingAddress: $command->shippingAddress,
            items: $items,
            subtotalCents: $subtotalCents,
            shippingCents: $shippingCents,
            totalCents: $subtotalCents + $shippingCents,
            createdAt: $now,
            updatedAt: $now,
            trackingNumber: $trackingNumber,
        );

        $this->orderRepository->save($order);

        return ['id' => (string) $order->id];
    }

    private static function generateTrackingNumber(): string
    {
        // Example: TRK-20251219-5F2A9C1B4E7D8A90
        $date = (new \DateTimeImmutable())->format('Ymd');
        $rand = strtoupper(bin2hex(random_bytes(8)));

        return sprintf('TRK-%s-%s', $date, $rand);
    }
}
