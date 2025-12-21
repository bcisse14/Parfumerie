<?php

declare(strict_types=1);

namespace App\Infrastructure\OAuth;

use League\OAuth2\Client\Provider\Google;

final class GoogleOAuthClient
{
    public function __construct(
        private readonly string $clientId,
        private readonly string $clientSecret,
    ) {
    }

    public function getAuthorizationUrl(string $redirectUri, string $state): string
    {
        $provider = $this->provider($redirectUri);

        return $provider->getAuthorizationUrl([
            'scope' => ['openid', 'email', 'profile'],
            'state' => $state,
            'access_type' => 'online',
            'prompt' => 'select_account',
        ]);
    }

    public function fetchEmailFromCode(string $redirectUri, string $code): string
    {
        $provider = $this->provider($redirectUri);
        $token = $provider->getAccessToken('authorization_code', ['code' => $code]);
        $owner = $provider->getResourceOwner($token);

        $email = $owner->getEmail();
        if (!is_string($email) || trim($email) === '') {
            throw new \RuntimeException('Google OAuth did not return an email.');
        }

        return $email;
    }

    private function provider(string $redirectUri): Google
    {
        if ($this->clientId === '' || $this->clientSecret === '') {
            throw new \RuntimeException('Google OAuth is not configured (missing env vars).');
        }

        return new Google([
            'clientId' => $this->clientId,
            'clientSecret' => $this->clientSecret,
            'redirectUri' => $redirectUri,
        ]);
    }
}
