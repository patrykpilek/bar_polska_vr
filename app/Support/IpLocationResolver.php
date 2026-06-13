<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class IpLocationResolver
{
    protected const UNKNOWN = 'Unknown Location';

    /**
     * Resolve a country name for the given IP address.
     *
     * Private, reserved, and invalid addresses short-circuit without a network call.
     * Only successful lookups are cached.
     */
    public function resolve(?string $ip): string
    {
        if (! $this->isPublicIp($ip)) {
            return self::UNKNOWN;
        }

        $cacheKey = "geo:{$ip}";

        if ($cached = Cache::get($cacheKey)) {
            return $cached;
        }

        $country = $this->lookup($ip);

        if ($country !== self::UNKNOWN) {
            Cache::put($cacheKey, $country, now()->addDays(7));
        }

        return $country;
    }

    protected function isPublicIp(?string $ip): bool
    {
        return $ip !== null && filter_var(
            $ip,
            FILTER_VALIDATE_IP,
            FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
        ) !== false;
    }

    protected function lookup(string $ip): string
    {
        $response = Http::timeout(3)->get("http://ip-api.com/json/{$ip}", [
            'fields' => 'status,country',
        ]);

        if ($response->successful() && $response->json('status') === 'success') {
            return $response->json('country') ?: self::UNKNOWN;
        }

        return self::UNKNOWN;
    }
}
