<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Shipping;

enum ShippingFeePolicy: string
{
    case Fixed = 'fixed';
    case FreeAboveThreshold = 'free_above_threshold';
}
