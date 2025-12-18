<?php

declare(strict_types=1);

namespace App\Application\Checkout\Shipping\Public\GetShippingSettingsPublic;

use App\Domain\Checkout\Shipping\ShippingSettingsRepository;

final class GetShippingSettingsPublicHandler
{
    public function __construct(private readonly ShippingSettingsRepository $repository)
    {
    }

    /** @return array{policy:string,fixedFeeCents:int,freeShippingAboveCents:int} */
    public function handle(): array
    {
        $settings = $this->repository->get();

        return [
            'policy' => $settings->policy->value,
            'fixedFeeCents' => $settings->fixedFeeCents,
            'freeShippingAboveCents' => $settings->freeShippingAboveCents,
        ];
    }
}
