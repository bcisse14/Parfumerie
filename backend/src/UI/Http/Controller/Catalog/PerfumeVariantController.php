<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Catalog;

use App\Application\Port\IdGenerator;
use App\Domain\Catalog\Perfume\Money;
use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeVariant;
use App\Domain\Catalog\Perfume\PerfumeVariantId;
use App\Domain\Catalog\Perfume\PerfumeVariantRepository;
use App\Domain\Shared\Id\Uuid;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class PerfumeVariantController
{
    public function __construct(
        private readonly PerfumeVariantRepository $variants,
        private readonly IdGenerator $idGenerator,
    ) {
    }

    #[Route('/api/perfumes/{perfumeId}/variants', name: 'api_perfume_variants_list', methods: ['GET'])]
    public function listByPerfume(string $perfumeId): JsonResponse
    {
        $variants = $this->variants->findByPerfumeId(
            PerfumeId::fromUuid(Uuid::fromString($perfumeId))
        );

        return new JsonResponse(
            array_map(
                fn(PerfumeVariant $v) => [
                    'id' => (string) $v->id,
                    'perfumeId' => (string) $v->perfumeId,
                    'volumeMl' => $v->volumeMl,
                    'priceCents' => $v->price->cents,
                    'salePriceCents' => $v->salePriceCents,
                    'discountPercent' => $v->discountPercent,
                    'effectivePriceCents' => $v->effectivePriceCents(),
                    'isOnSale' => $v->isOnSale(),
                    'stockQuantity' => $v->stockQuantity,
                ],
                $variants
            )
        );
    }

    #[Route('/api/perfumes/{perfumeId}/variants', name: 'api_perfume_variants_create', methods: ['POST'])]
    public function create(string $perfumeId, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $volumeMl = (int) ($data['volumeMl'] ?? 0);
        $priceCents = (int) ($data['priceCents'] ?? 0);
        $salePriceCents = array_key_exists('salePriceCents', $data) ? ($data['salePriceCents'] === null ? null : (int) $data['salePriceCents']) : null;
        $discountPercent = array_key_exists('discountPercent', $data) ? ($data['discountPercent'] === null ? null : (int) $data['discountPercent']) : null;
        $stockQuantity = (int) ($data['stockQuantity'] ?? 0);

        if ($volumeMl <= 0) {
            throw new BadRequestHttpException('volumeMl must be positive.');
        }

        if ($salePriceCents !== null && $discountPercent !== null) {
            throw new BadRequestHttpException('Only one of salePriceCents or discountPercent can be set.');
        }
        if ($salePriceCents !== null && $salePriceCents >= $priceCents) {
            throw new BadRequestHttpException('salePriceCents must be lower than priceCents.');
        }
        if ($discountPercent !== null && ($discountPercent < 0 || $discountPercent > 90)) {
            throw new BadRequestHttpException('discountPercent must be between 0 and 90.');
        }

        $variant = new PerfumeVariant(
            id: PerfumeVariantId::fromUuid($this->idGenerator->newUuid()),
            perfumeId: PerfumeId::fromUuid(Uuid::fromString($perfumeId)),
            volumeMl: $volumeMl,
            price: Money::fromCents($priceCents),
            salePriceCents: $salePriceCents,
            discountPercent: $discountPercent,
            stockQuantity: $stockQuantity,
        );

        $this->variants->save($variant);

        return new JsonResponse(
            [
                'id' => (string) $variant->id,
                'perfumeId' => (string) $variant->perfumeId,
                'volumeMl' => $variant->volumeMl,
                'priceCents' => $variant->price->cents,
                'salePriceCents' => $variant->salePriceCents,
                'discountPercent' => $variant->discountPercent,
                'effectivePriceCents' => $variant->effectivePriceCents(),
                'isOnSale' => $variant->isOnSale(),
                'stockQuantity' => $variant->stockQuantity,
            ],
            201
        );
    }

    #[Route('/api/perfumes/{perfumeId}/variants/{variantId}', name: 'api_perfume_variants_update', methods: ['PUT'])]
    public function update(string $perfumeId, string $variantId, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $variant = $this->variants->findById(
            PerfumeVariantId::fromUuid(Uuid::fromString($variantId))
        );

        if (!$variant) {
            throw new NotFoundHttpException('Variant not found.');
        }

        $newVolumeMl = (int) ($data['volumeMl'] ?? $variant->volumeMl);
        $newPriceCents = (int) ($data['priceCents'] ?? $variant->price->cents);
        $newSalePriceCents = array_key_exists('salePriceCents', $data) ? ($data['salePriceCents'] === null ? null : (int) $data['salePriceCents']) : $variant->salePriceCents;
        $newDiscountPercent = array_key_exists('discountPercent', $data) ? ($data['discountPercent'] === null ? null : (int) $data['discountPercent']) : $variant->discountPercent;
        $newStockQuantity = (int) ($data['stockQuantity'] ?? $variant->stockQuantity);

        if ($newSalePriceCents !== null && $newDiscountPercent !== null) {
            throw new BadRequestHttpException('Only one of salePriceCents or discountPercent can be set.');
        }
        if ($newSalePriceCents !== null && $newSalePriceCents >= $newPriceCents) {
            throw new BadRequestHttpException('salePriceCents must be lower than priceCents.');
        }
        if ($newDiscountPercent !== null && ($newDiscountPercent < 0 || $newDiscountPercent > 90)) {
            throw new BadRequestHttpException('discountPercent must be between 0 and 90.');
        }

        $variant->volumeMl = $newVolumeMl;
        $variant->price = Money::fromCents($newPriceCents);
        $variant->salePriceCents = $newSalePriceCents;
        $variant->discountPercent = $newDiscountPercent;
        $variant->stockQuantity = $newStockQuantity;

        if ($variant->volumeMl <= 0) {
            throw new BadRequestHttpException('volumeMl must be positive.');
        }

        $this->variants->save($variant);

        return new JsonResponse(['success' => true]);
    }

    #[Route('/api/perfumes/{perfumeId}/variants/{variantId}', name: 'api_perfume_variants_delete', methods: ['DELETE'])]
    public function delete(string $perfumeId, string $variantId): JsonResponse
    {
        $variant = $this->variants->findById(
            PerfumeVariantId::fromUuid(Uuid::fromString($variantId))
        );

        if (!$variant) {
            throw new NotFoundHttpException('Variant not found.');
        }

        $this->variants->delete($variant);

        return new JsonResponse(['success' => true]);
    }
}
