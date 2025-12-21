<?php

declare(strict_types=1);

namespace App\Infrastructure\OAuth;

use TheNetworg\OAuth2\Client\Provider\Azure;

final class MicrosoftOAuthClient
{
    public function __construct(
        private readonly string $clientId,
        private readonly string $clientSecret,
        private readonly string $tenant = 'common',
    ) {
    }

    public function getAuthorizationUrl(string $redirectUri, string $state): string
    {
        $provider = $this->provider($redirectUri);

        return $provider->getAuthorizationUrl([
            'scope' => ['openid', 'email', 'profile'],
            'state' => $state,
            // Force account chooser.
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
            // Some tenants/providers may not return email; fall back to UPN.
            $upn = method_exists($owner, 'getUpn') ? $owner->getUpn() : null;
            if (is_string($upn) && trim($upn) !== '') {
                $email = $upn;
            }
        }

        if (!is_string($email) || trim($email) === '') {
            throw new \RuntimeException('Microsoft OAuth did not return an email.');
        }

        return $email;
    }

    private function provider(string $redirectUri): Azure
    {
        if ($this->clientId === '' || $this->clientSecret === '') {
            throw new \RuntimeException('Microsoft OAuth is not configured (missing env vars).');
        }

        return new Azure([
            'clientId' => $this->clientId,
            'clientSecret' => $this->clientSecret,
            'redirectUri' => $redirectUri,
            'tenant' => $this->tenant,
        ]);
    }
}
