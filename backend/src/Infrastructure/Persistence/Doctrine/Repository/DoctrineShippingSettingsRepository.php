<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Checkout\Shipping\ShippingFeePolicy;
use App\Domain\Checkout\Shipping\ShippingSettings;
use App\Domain\Checkout\Shipping\ShippingSettingsRepository;
use App\Infrastructure\Persistence\Doctrine\Entity\ShippingSettingsDoctrine;
use Doctrine\ORM\EntityManagerInterface;

final class DoctrineShippingSettingsRepository implements ShippingSettingsRepository
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function get(): ShippingSettings
    {
        $entity = $this->em->find(ShippingSettingsDoctrine::class, 1);
        if (!$entity instanceof ShippingSettingsDoctrine) {
            $settings = ShippingSettings::default();
            $this->save($settings);
            return $settings;
        }

        $policy = ShippingFeePolicy::tryFrom($entity->getPolicy()) ?? ShippingFeePolicy::Fixed;

        return new ShippingSettings(
            policy: $policy,
            fixedFeeCents: $entity->getFixedFeeCents(),
            freeShippingAboveCents: $entity->getFreeShippingAboveCents(),
        );
    }

    public function save(ShippingSettings $settings): void
    {
        $entity = $this->em->find(ShippingSettingsDoctrine::class, 1);
        if (!$entity instanceof ShippingSettingsDoctrine) {
            $entity = new ShippingSettingsDoctrine();
        }

        $entity->setPolicy($settings->policy->value);
        $entity->setFixedFeeCents($settings->fixedFeeCents);
        $entity->setFreeShippingAboveCents($settings->freeShippingAboveCents);

        $this->em->persist($entity);
        $this->em->flush();
    }
}
