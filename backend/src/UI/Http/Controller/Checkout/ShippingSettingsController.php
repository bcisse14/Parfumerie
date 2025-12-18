<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Checkout;

use App\Application\Checkout\Shipping\Public\GetShippingSettingsPublic\GetShippingSettingsPublicHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class ShippingSettingsController
{
    public function __construct(private readonly GetShippingSettingsPublicHandler $handler)
    {
    }

    #[Route('/api/shipping/settings', name: 'api_shipping_settings_get', methods: ['GET'])]
    public function get(): JsonResponse
    {
        return new JsonResponse($this->handler->handle());
    }
}
