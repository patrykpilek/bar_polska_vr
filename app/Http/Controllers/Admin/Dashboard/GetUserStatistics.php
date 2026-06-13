<?php

namespace App\Http\Controllers\Admin\Dashboard;

use App\Models\User;

class GetUserStatistics
{
    /**
     * Calculate aggregate statistics about the user base.
     *
     * @return array{total: int, verified: int, unverified: int, deleted: int, active: int}
     */
    public function __invoke(): array
    {
        $counts = User::query()
            ->selectRaw('count(*) as total, count(email_verified_at) as verified')
            ->first();

        $total = (int) $counts->total;
        $verified = (int) $counts->verified;

        return [
            'total' => $total,
            'verified' => $verified,
            'unverified' => $total - $verified,
            'deleted' => User::onlyTrashed()->count(),
            'active' => $this->activeWithinLastDay(),
        ];
    }

    /**
     * Count non-deleted users whose latest session activity falls within the last 24 hours.
     */
    protected function activeWithinLastDay(): int
    {
        return User::query()
            ->whereHas(
                'sessions',
                fn ($query) => $query->where('last_activity', '>=', now()->subDay()->getTimestamp())
            )
            ->count();
    }
}
