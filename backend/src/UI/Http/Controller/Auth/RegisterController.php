<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Auth;

use App\Application\Auth\Register\RegisterUserCommand;
use App\Application\Auth\Register\RegisterUserHandler;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class RegisterController
{
    public function __construct(private readonly RegisterUserHandler $handler)
    {
    }

    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function __invoke(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            throw new BadRequestHttpException('Invalid JSON.');
        }

        $email = (string) ($data['email'] ?? '');
        $password = (string) ($data['password'] ?? '');
        if ($email === '' || $password === '') {
            throw new BadRequestHttpException('email and password are required.');
        }

        try {
            $result = $this->handler->handle(new RegisterUserCommand($email, $password));
        } catch (\DomainException $e) {
            return new JsonResponse(['error' => $e->getMessage()], 409);
        }

        return new JsonResponse(['id' => $result->id, 'email' => $result->email], 201);
    }
}
