<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Auth;

use App\Infrastructure\OAuth\GoogleOAuthClient;
use App\Infrastructure\OAuth\MicrosoftOAuthClient;
use App\Infrastructure\OAuth\OAuthStateSigner;
use App\Infrastructure\OAuth\OAuthUserProvisioner;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class OAuthController
{
    public function __construct(
        private readonly OAuthStateSigner $stateSigner,
        private readonly GoogleOAuthClient $google,
        private readonly MicrosoftOAuthClient $microsoft,
        private readonly OAuthUserProvisioner $users,
        private readonly JWTTokenManagerInterface $jwt,
        private readonly string $frontendBaseUrl,
    ) {
    }

    #[Route("/api/oauth/google/start", name: "api_oauth_google_start", methods: ["GET"])]
    public function googleStart(Request $request): Response
    {
        try {
            $redirectUri = $this->redirectUri($request, "/api/oauth/google/callback");
            $state = $this->stateSigner->sign([
                "provider" => "google",
                "nonce" => bin2hex(random_bytes(16)),
            ]);

            return new RedirectResponse($this->google->getAuthorizationUrl($redirectUri, $state));
        } catch (\Throwable) {
            return $this->redirectError("oauth_not_configured");
        }
    }

    #[Route("/api/oauth/google/callback", name: "api_oauth_google_callback", methods: ["GET"])]
    public function googleCallback(Request $request): Response
    {
        return $this->handleCallback($request, "google");
    }

    #[Route("/api/oauth/microsoft/start", name: "api_oauth_microsoft_start", methods: ["GET"])]
    public function microsoftStart(Request $request): Response
    {
        try {
            $redirectUri = $this->redirectUri($request, "/api/oauth/microsoft/callback");
            $state = $this->stateSigner->sign([
                "provider" => "microsoft",
                "nonce" => bin2hex(random_bytes(16)),
            ]);

            return new RedirectResponse($this->microsoft->getAuthorizationUrl($redirectUri, $state));
        } catch (\Throwable) {
            return $this->redirectError("oauth_not_configured");
        }
    }

    #[Route("/api/oauth/microsoft/callback", name: "api_oauth_microsoft_callback", methods: ["GET"])]
    public function microsoftCallback(Request $request): Response
    {
        return $this->handleCallback($request, "microsoft");
    }

    private function handleCallback(Request $request, string $provider): Response
    {
        try {
            $error = (string) $request->query->get("error", "");
            if ($error !== "") {
                return $this->redirectError($error);
            }

            $code = (string) $request->query->get("code", "");
            $state = (string) $request->query->get("state", "");
            if ($code === "" || $state === "") {
                return $this->redirectError("missing_code_or_state");
            }

            $payload = $this->stateSigner->verify($state);
            if (($payload["provider"] ?? null) !== $provider) {
                return $this->redirectError("invalid_state_provider");
            }

            if ($provider === "google") {
                $redirectUri = $this->redirectUri($request, "/api/oauth/google/callback");
                $email = $this->google->fetchEmailFromCode($redirectUri, $code);
            } else {
                $redirectUri = $this->redirectUri($request, "/api/oauth/microsoft/callback");
                $email = $this->microsoft->fetchEmailFromCode($redirectUri, $code);
            }

            $user = $this->users->getOrCreateUser($email);
            $token = $this->jwt->create($user);

            return new RedirectResponse(rtrim($this->frontendBaseUrl, "/")."/oauth/callback?token=".rawurlencode($token));
        } catch (\Throwable) {
            return $this->redirectError("oauth_failed");
        }
    }

    private function redirectUri(Request $request, string $path): string
    {
        return $request->getSchemeAndHttpHost().$path;
    }

    private function redirectError(string $code): Response
    {
        return new RedirectResponse(rtrim($this->frontendBaseUrl, "/")."/oauth/callback?error=".rawurlencode($code));
    }
}
