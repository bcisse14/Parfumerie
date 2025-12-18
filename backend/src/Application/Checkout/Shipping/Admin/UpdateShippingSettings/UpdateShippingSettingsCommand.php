<?php

declare(strict_types=1);

namespace App\Application\Checkout\Shipping\Admin\UpdateShippingSettings;

final class UpdateShippingSettingsCommand
{
    public function __construct(
        public readonly string $policy,
        public readonly int $fixedFeeCents,
        public readonly int $freeShippingAboveCents,
    ) {
    }
}
