<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Shipping;

interface ShippingSettingsRepository
{
    public function get(): ShippingSettings;

    public function save(ShippingSettings $settings): void;
}
