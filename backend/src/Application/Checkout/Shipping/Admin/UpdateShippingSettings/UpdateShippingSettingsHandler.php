<?php

declare(strict_types=1);

namespace App\Application\Checkout\Shipping\Admin\UpdateShippingSettings;

use App\Domain\Checkout\Shipping\ShippingFeePolicy;
use App\Domain\Checkout\Shipping\ShippingSettings;
use App\Domain\Checkout\Shipping\ShippingSettingsRepository;

final class UpdateShippingSettingsHandler
{
    public function __construct(private readonly ShippingSettingsRepository $repository)
    {
    }

    /** @return array{policy:string,fixedFeeCents:int,freeShippingAboveCents:int} */
    public function handle(UpdateShippingSettingsCommand $command): array
    {
        $policy = ShippingFeePolicy::tryFrom($command->policy);
        if (!$policy instanceof ShippingFeePolicy) {
            throw new \InvalidArgumentException('Invalid shipping policy.');
        }

        $settings = new ShippingSettings(
            policy: $policy,
            fixedFeeCents: $command->fixedFeeCents,
            freeShippingAboveCents: $command->freeShippingAboveCents,
        );

        $this->repository->save($settings);

        return [
            'policy' => $settings->policy->value,
            'fixedFeeCents' => $settings->fixedFeeCents,
            'freeShippingAboveCents' => $settings->freeShippingAboveCents,
        ];
    }
}
