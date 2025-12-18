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
        $stockQuantity = (int) ($data['stockQuantity'] ?? 0);

        if ($volumeMl <= 0) {
            throw new BadRequestHttpException('volumeMl must be positive.');
        }

        $variant = new PerfumeVariant(
            id: PerfumeVariantId::fromUuid($this->idGenerator->newUuid()),
            perfumeId: PerfumeId::fromUuid(Uuid::fromString($perfumeId)),
            volumeMl: $volumeMl,
            price: Money::fromCents($priceCents),
            stockQuantity: $stockQuantity,
        );

        $this->variants->save($variant);

        return new JsonResponse(
            [
                'id' => (string) $variant->id,
                'perfumeId' => (string) $variant->perfumeId,
                'volumeMl' => $variant->volumeMl,
                'priceCents' => $variant->price->cents,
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

        $variant->volumeMl = (int) ($data['volumeMl'] ?? $variant->volumeMl);
        $variant->price = Money::fromCents((int) ($data['priceCents'] ?? $variant->price->cents));
        $variant->stockQuantity = (int) ($data['stockQuantity'] ?? $variant->stockQuantity);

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
