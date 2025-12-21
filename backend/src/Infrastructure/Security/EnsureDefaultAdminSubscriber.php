<?php

declare(strict_types=1);

namespace App\Infrastructure\Security;

use App\Application\Auth\Admin\EnsureAdminUser\EnsureAdminUserCommand;
use App\Application\Auth\Admin\EnsureAdminUser\EnsureAdminUserHandler;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

final class EnsureDefaultAdminSubscriber implements EventSubscriberInterface
{
    private static bool $ran = false;

    public function __construct(private readonly EnsureAdminUserHandler $ensureAdmin)
    {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::REQUEST => ['onKernelRequest', 2048],
        ];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (self::$ran) {
            return;
        }
        self::$ran = true;

        $email = (string) ($_ENV['ADMIN_EMAIL'] ?? $_SERVER['ADMIN_EMAIL'] ?? '');
        $password = (string) ($_ENV['ADMIN_PASSWORD'] ?? $_SERVER['ADMIN_PASSWORD'] ?? '');

        if ($email === '' || $password === '') {
            return;
        }

        try {
            $this->ensureAdmin->handle(new EnsureAdminUserCommand($email, $password));
        } catch (\Throwable) {
            // Do not block requests if DB isn't ready yet (e.g. during migrations).
        }
    }
}
