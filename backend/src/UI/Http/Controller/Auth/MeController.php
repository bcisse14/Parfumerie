<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Auth;

use App\Infrastructure\Persistence\Doctrine\Entity\UserDoctrine;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class MeController
{
    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    #[IsGranted('IS_AUTHENTICATED_FULLY')]
    public function __invoke(#[CurrentUser] ?UserDoctrine $user): JsonResponse
    {
        if (!$user) {
            return new JsonResponse(['message' => 'Not authenticated.'], 401);
        }

        return new JsonResponse([
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'roles' => $user->getRoles(),
        ]);
    }
}
