<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Auth;

use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class LoginController
{
    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function __invoke(): JsonResponse
    {
        // In normal operation this controller is not executed:
        // the Security firewall's json_login authenticator returns the response.
        return new JsonResponse(['message' => 'Use POST /api/login with JSON credentials.'], 200);
    }
}
