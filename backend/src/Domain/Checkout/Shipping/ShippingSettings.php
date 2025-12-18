<?php

declare(strict_types=1);

namespace App\Domain\Checkout\Shipping;

final class ShippingSettings
{
    public function __construct(
        public ShippingFeePolicy $policy,
        public int $fixedFeeCents,
        public int $freeShippingAboveCents,
    ) {
        if ($this->fixedFeeCents < 0) {
            throw new \InvalidArgumentException('fixedFeeCents cannot be negative.');
        }
        if ($this->freeShippingAboveCents < 0) {
            throw new \InvalidArgumentException('freeShippingAboveCents cannot be negative.');
        }
    }

    public static function default(): self
    {
        return new self(
            policy: ShippingFeePolicy::Fixed,
            fixedFeeCents: 500,
            freeShippingAboveCents: 5000,
        );
    }
}
