<?php

namespace App\Support;

class UserAgentParser
{
    /**
     * Parse a raw user agent string into device, browser, and operating system labels.
     *
     * @return array{device: string, browser: string, os: string}
     */
    public function detect(?string $userAgent): array
    {
        $userAgent ??= '';

        return [
            'device' => $this->device($userAgent),
            'browser' => $this->browser($userAgent),
            'os' => $this->operatingSystem($userAgent),
        ];
    }

    protected function device(string $userAgent): string
    {
        if ($userAgent === '') {
            return 'Unknown';
        }

        if (preg_match('/iPad|Tablet|PlayBook|Silk/i', $userAgent)) {
            return 'Tablet';
        }

        if (preg_match('/Android/i', $userAgent) && ! preg_match('/Mobile/i', $userAgent)) {
            return 'Tablet';
        }

        if (preg_match('/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry/i', $userAgent)) {
            return 'Mobile';
        }

        if (preg_match('/Windows|Macintosh|Mac OS X|Linux|CrOS|X11/i', $userAgent)) {
            return 'Desktop';
        }

        return 'Unknown';
    }

    protected function browser(string $userAgent): string
    {
        return match (true) {
            (bool) preg_match('/Edg(?:e|A|iOS)?\//i', $userAgent) => 'Edge',
            (bool) preg_match('/OPR\/|Opera/i', $userAgent) => 'Opera',
            (bool) preg_match('/Brave/i', $userAgent) => 'Brave',
            (bool) preg_match('/Firefox\/|FxiOS\//i', $userAgent) => 'Firefox',
            (bool) preg_match('/Chrome\/|CriOS\//i', $userAgent) => 'Chrome',
            (bool) preg_match('/Safari\//i', $userAgent) => 'Safari',
            default => 'Other',
        };
    }

    protected function operatingSystem(string $userAgent): string
    {
        return match (true) {
            (bool) preg_match('/Windows/i', $userAgent) => 'Windows',
            (bool) preg_match('/Android/i', $userAgent) => 'Android',
            (bool) preg_match('/iPhone|iPad|iPod|iOS/i', $userAgent) => 'iOS',
            (bool) preg_match('/Macintosh|Mac OS X/i', $userAgent) => 'macOS',
            (bool) preg_match('/Linux|X11|CrOS/i', $userAgent) => 'Linux',
            default => 'Other',
        };
    }
}
