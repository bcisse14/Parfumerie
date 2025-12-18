<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Admin;

use App\Application\Checkout\Shipping\Admin\GetShippingSettings\GetShippingSettingsHandler;
use App\Application\Checkout\Shipping\Admin\UpdateShippingSettings\UpdateShippingSettingsCommand;
use App\Application\Checkout\Shipping\Admin\UpdateShippingSettings\UpdateShippingSettingsHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class ShippingSettingsAdminController
{
    public function __construct(
        private readonly GetShippingSettingsHandler $getHandler,
        private readonly UpdateShippingSettingsHandler $updateHandler,
    ) {
    }

    #[Route('/api/admin/shipping/settings', name: 'api_admin_shipping_settings_get', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function get(): JsonResponse
    {
        return new JsonResponse($this->getHandler->handle());
    }

    #[Route('/api/admin/shipping/settings', name: 'api_admin_shipping_settings_update', methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $policy = (string) ($data['policy'] ?? '');
        $fixedFeeCents = (int) ($data['fixedFeeCents'] ?? 0);
        $freeShippingAboveCents = (int) ($data['freeShippingAboveCents'] ?? 0);

        if (trim($policy) == '') {
            throw new BadRequestHttpException('policy is required.');
        }

        $result = $this->updateHandler->handle(new UpdateShippingSettingsCommand(
            policy: $policy,
            fixedFeeCents: $fixedFeeCents,
            freeShippingAboveCents: $freeShippingAboveCents,
        ));

        return new JsonResponse($result);
    }
}
