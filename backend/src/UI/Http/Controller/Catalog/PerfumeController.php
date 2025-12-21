<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Catalog;

use App\Application\Catalog\CreatePerfume\CreatePerfumeCommand;
use App\Application\Catalog\CreatePerfume\CreatePerfumeHandler;
use App\Application\Catalog\UpdatePerfume\UpdatePerfumeCommand;
use App\Application\Catalog\UpdatePerfume\UpdatePerfumeHandler;
use App\Application\Catalog\DeletePerfume\DeletePerfumeCommand;
use App\Application\Catalog\DeletePerfume\DeletePerfumeHandler;
use App\Application\Catalog\ListPerfumes\ListPerfumesHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class PerfumeController
{
    public function __construct(
        private readonly CreatePerfumeHandler $createHandler,
        private readonly UpdatePerfumeHandler $updateHandler,
        private readonly DeletePerfumeHandler $deleteHandler,
        private readonly ListPerfumesHandler $listHandler,
    ) {
    }

    #[Route('/api/perfumes', name: 'api_perfumes_list', methods: ['GET'])]
    public function list(Request $request): JsonResponse
    {
        $filters = [];
        
        if ($search = $request->query->get('search')) {
            $filters['search'] = (string) $search;
        }
        if ($gender = $request->query->get('gender')) {
            $filters['gender'] = (string) $gender;
        }
        if ($scentFamily = $request->query->get('scentFamily')) {
            $filters['scentFamily'] = (string) $scentFamily;
        }
        if ($minPrice = $request->query->get('minPrice')) {
            $filters['minPrice'] = (int) $minPrice;
        }
        if ($maxPrice = $request->query->get('maxPrice')) {
            $filters['maxPrice'] = (int) $maxPrice;
        }
        if ($notes = $request->query->get('notes')) {
            $filters['notes'] = is_array($notes) ? $notes : explode(',', (string) $notes);
        }

        if (null !== $request->query->get('isOnSale')) {
            $raw = $request->query->get('isOnSale');
            $filters['isOnSale'] = filter_var($raw, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        }

        return new JsonResponse($this->listHandler->handle($filters));
    }

    #[Route('/api/perfumes', name: 'api_perfumes_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $name = (string) ($data['name'] ?? '');
        $brand = (string) ($data['brand'] ?? '');
        $description = isset($data['description']) ? (string) $data['description'] : null;
        $priceCents = (int) ($data['priceCents'] ?? 0);
        $salePriceCents = array_key_exists('salePriceCents', $data) ? ($data['salePriceCents'] === null ? null : (int) $data['salePriceCents']) : null;
        $discountPercent = array_key_exists('discountPercent', $data) ? ($data['discountPercent'] === null ? null : (int) $data['discountPercent']) : null;
        $stockQuantity = (int) ($data['stockQuantity'] ?? 0);
        $imageUrls = isset($data['imageUrls']) && is_array($data['imageUrls']) ? $data['imageUrls'] : [];
        $scentFamily = isset($data['scentFamily']) ? (string) $data['scentFamily'] : null;
        $gender = isset($data['gender']) ? (string) $data['gender'] : null;
        $topNotes = isset($data['topNotes']) && is_array($data['topNotes']) ? $data['topNotes'] : [];
        $heartNotes = isset($data['heartNotes']) && is_array($data['heartNotes']) ? $data['heartNotes'] : [];
        $baseNotes = isset($data['baseNotes']) && is_array($data['baseNotes']) ? $data['baseNotes'] : [];
        $teneur = array_key_exists('teneur', $data) && $data['teneur'] !== null ? (float) $data['teneur'] : null;
        $isOnSale = isset($data['isOnSale']) ? (bool) $data['isOnSale'] : false;

        if ($salePriceCents !== null && $discountPercent !== null) {
            throw new BadRequestHttpException('Only one of salePriceCents or discountPercent can be set.');
        }
        if ($salePriceCents !== null && $salePriceCents >= $priceCents) {
            throw new BadRequestHttpException('salePriceCents must be lower than priceCents.');
        }
        if ($discountPercent !== null && ($discountPercent < 0 || $discountPercent > 90)) {
            throw new BadRequestHttpException('discountPercent must be between 0 and 90.');
        }

        $isOnSale = $salePriceCents !== null || ($discountPercent !== null && $discountPercent > 0);

        if ($name === '' || $brand === '') {
            throw new BadRequestHttpException('name and brand are required.');
        }

        $result = $this->createHandler->handle(
            new CreatePerfumeCommand(
                $name,
                $brand,
                $description,
                $priceCents,
                $salePriceCents,
                $discountPercent,
                $stockQuantity,
                $imageUrls,
                $scentFamily,
                $gender,
                $topNotes,
                $heartNotes,
                $baseNotes,
                $teneur,
                $isOnSale,
            ),
        );

        return new JsonResponse(
            [
                'id' => $result->id,
                'name' => $result->name,
                'brand' => $result->brand,
                'description' => $result->description,
                'priceCents' => $result->priceCents,
                'salePriceCents' => $result->salePriceCents,
                'discountPercent' => $result->discountPercent,
                'effectivePriceCents' => $result->effectivePriceCents,
                'stockQuantity' => $result->stockQuantity,
                'imageUrls' => $result->imageUrls,
                'scentFamily' => $result->scentFamily,
                'gender' => $result->gender,
                'topNotes' => $result->topNotes,
                'heartNotes' => $result->heartNotes,
                'baseNotes' => $result->baseNotes,
                'teneur' => $result->teneur,
                'isOnSale' => $result->isOnSale,
            ],
            201,
        );
    }

    #[Route('/api/perfumes/{id}', name: 'api_perfumes_update', methods: ['PUT'])]
    public function update(string $id, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $name = (string) ($data['name'] ?? '');
        $brand = (string) ($data['brand'] ?? '');
        $description = isset($data['description']) ? (string) $data['description'] : null;
        $priceCents = (int) ($data['priceCents'] ?? 0);
        $salePriceCents = array_key_exists('salePriceCents', $data) ? ($data['salePriceCents'] === null ? null : (int) $data['salePriceCents']) : null;
        $discountPercent = array_key_exists('discountPercent', $data) ? ($data['discountPercent'] === null ? null : (int) $data['discountPercent']) : null;
        $stockQuantity = (int) ($data['stockQuantity'] ?? 0);
        $imageUrls = isset($data['imageUrls']) && is_array($data['imageUrls']) ? $data['imageUrls'] : [];
        $scentFamily = isset($data['scentFamily']) ? (string) $data['scentFamily'] : null;
        $gender = isset($data['gender']) ? (string) $data['gender'] : null;
        $topNotes = isset($data['topNotes']) && is_array($data['topNotes']) ? $data['topNotes'] : [];
        $heartNotes = isset($data['heartNotes']) && is_array($data['heartNotes']) ? $data['heartNotes'] : [];
        $baseNotes = isset($data['baseNotes']) && is_array($data['baseNotes']) ? $data['baseNotes'] : [];
        $teneur = array_key_exists('teneur', $data) ? ($data['teneur'] === null ? null : (float) $data['teneur']) : null;
        $isOnSale = array_key_exists('isOnSale', $data) ? (bool) $data['isOnSale'] : null;

        if ($salePriceCents !== null && $discountPercent !== null) {
            throw new BadRequestHttpException('Only one of salePriceCents or discountPercent can be set.');
        }
        if ($salePriceCents !== null && $salePriceCents >= $priceCents) {
            throw new BadRequestHttpException('salePriceCents must be lower than priceCents.');
        }
        if ($discountPercent !== null && ($discountPercent < 0 || $discountPercent > 90)) {
            throw new BadRequestHttpException('discountPercent must be between 0 and 90.');
        }

        $isOnSale = $salePriceCents !== null || ($discountPercent !== null && $discountPercent > 0);

        if ($name === '' || $brand === '') {
            throw new BadRequestHttpException('name and brand are required.');
        }

        try {
            $this->updateHandler->handle(
                new UpdatePerfumeCommand(
                    $id,
                    $name,
                    $brand,
                    $description,
                    $priceCents,
                    $salePriceCents,
                    $discountPercent,
                    $stockQuantity,
                    $imageUrls,
                    $scentFamily,
                    $gender,
                    $topNotes,
                    $heartNotes,
                    $baseNotes,
                    $teneur,
                    $isOnSale,
                ),
            );
        } catch (\InvalidArgumentException $e) {
            throw new NotFoundHttpException($e->getMessage());
        }

        return new JsonResponse(['success' => true]);
    }

    #[Route('/api/perfumes/{id}', name: 'api_perfumes_delete', methods: ['DELETE'])]
    public function delete(string $id): JsonResponse
    {
        try {
            $this->deleteHandler->handle(new DeletePerfumeCommand($id));
        } catch (\InvalidArgumentException $e) {
            throw new NotFoundHttpException($e->getMessage());
        }

        return new JsonResponse(['success' => true]);
    }
}
