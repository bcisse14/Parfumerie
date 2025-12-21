<?php

declare(strict_types=1);

namespace App\Infrastructure\OAuth;

final class OAuthStateSigner
{
    public function __construct(
        private readonly string $appSecret,
        private readonly int $ttlSeconds = 600,
    ) {
    }

    /**
     * @param array<string, mixed> $payload
     */
    public function sign(array $payload): string
    {
        $payload['iat'] = time();
        $json = json_encode($payload, JSON_UNESCAPED_SLASHES);
        if (!is_string($json)) {
            throw new \RuntimeException('Failed to encode OAuth state.');
        }

        $b64 = rtrim(strtr(base64_encode($json), '+/', '-_'), '=');
        $sig = hash_hmac('sha256', $b64, $this->appSecret, true);
        $sigB64 = rtrim(strtr(base64_encode($sig), '+/', '-_'), '=');

        return $b64.'.'.$sigB64;
    }

    /**
     * @return array<string, mixed>
     */
    public function verify(string $state): array
    {
        $parts = explode('.', $state);
        if (count($parts) !== 2) {
            throw new \InvalidArgumentException('Invalid state.');
        }

        [$b64, $sigB64] = $parts;
        $sig = base64_decode(strtr($sigB64, '-_', '+/'), true);
        if ($sig === false) {
            throw new \InvalidArgumentException('Invalid state signature.');
        }

        $expected = hash_hmac('sha256', $b64, $this->appSecret, true);
        if (!hash_equals($expected, $sig)) {
            throw new \InvalidArgumentException('Invalid state signature.');
        }

        $json = base64_decode(strtr($b64, '-_', '+/'), true);
        if ($json === false) {
            throw new \InvalidArgumentException('Invalid state payload.');
        }

        $data = json_decode($json, true);
        if (!is_array($data)) {
            throw new \InvalidArgumentException('Invalid state payload.');
        }

        $iat = (int) ($data['iat'] ?? 0);
        if ($iat <= 0 || (time() - $iat) > $this->ttlSeconds) {
            throw new \InvalidArgumentException('State expired.');
        }

        return $data;
    }
}
