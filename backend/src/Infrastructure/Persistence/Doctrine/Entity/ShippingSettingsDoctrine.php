<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'shipping_settings')]
class ShippingSettingsDoctrine
{
    #[ORM\Id]
    #[ORM\Column(type: 'integer')]
    #[ORM\GeneratedValue(strategy: 'NONE')]
    private int $id = 1;

    #[ORM\Column(type: 'string', length: 50)]
    private string $policy;

    #[ORM\Column(type: 'integer')]
    private int $fixedFeeCents;

    #[ORM\Column(type: 'integer')]
    private int $freeShippingAboveCents;

    public function getId(): int
    {
        return $this->id;
    }

    public function getPolicy(): string
    {
        return $this->policy;
    }

    public function setPolicy(string $policy): void
    {
        $this->policy = $policy;
    }

    public function getFixedFeeCents(): int
    {
        return $this->fixedFeeCents;
    }

    public function setFixedFeeCents(int $fixedFeeCents): void
    {
        $this->fixedFeeCents = $fixedFeeCents;
    }

    public function getFreeShippingAboveCents(): int
    {
        return $this->freeShippingAboveCents;
    }

    public function setFreeShippingAboveCents(int $freeShippingAboveCents): void
    {
        $this->freeShippingAboveCents = $freeShippingAboveCents;
    }
}
