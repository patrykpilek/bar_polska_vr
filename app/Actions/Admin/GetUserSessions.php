<?php

namespace App\Actions\Admin;

use App\Models\Session;
use App\Models\User;
use App\Support\IpLocationResolver;
use App\Support\UserAgentParser;
use Illuminate\Support\Carbon;

class GetUserSessions
{
    public function __construct(
        protected UserAgentParser $userAgentParser,
        protected IpLocationResolver $ipLocationResolver,
    ) {}

    /**
     * Build the session metadata list for a user, newest activity first.
     *
     * @return array<int, array{
     *     id: string,
     *     ip_address: string|null,
     *     user_agent: string|null,
     *     device: string,
     *     browser: string,
     *     os: string,
     *     location: string,
     *     login_at: string|null,
     *     last_activity: string,
     *     is_current_device: bool,
     * }>
     */
    public function __invoke(User $user, string $currentSessionId): array
    {
        return $user->sessions()
            ->orderByDesc('last_activity')
            ->get()
            ->map(fn (Session $session): array => [
                'id' => $session->id,
                'ip_address' => $session->ip_address,
                'user_agent' => $session->user_agent,
                ...$this->userAgentParser->detect($session->user_agent),
                'location' => $this->ipLocationResolver->resolve($session->ip_address),
                'login_at' => $this->loginAt($session->payload),
                'last_activity' => Carbon::createFromTimestamp($session->last_activity)->toJSON(),
                'is_current_device' => $session->id === $currentSessionId,
            ])
            ->all();
    }

    /**
     * Decode the original login timestamp stored inside the session payload.
     */
    protected function loginAt(?string $payload): ?string
    {
        if (! $payload) {
            return null;
        }

        $data = json_decode(base64_decode($payload), true);

        $timestamp = is_array($data) ? ($data['login_at'] ?? null) : null;

        return $timestamp ? Carbon::createFromTimestamp($timestamp)->toJSON() : null;
    }
}
