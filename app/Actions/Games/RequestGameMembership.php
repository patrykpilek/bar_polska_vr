<?php

namespace App\Actions\Games;

use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\GameMembership;
use App\Models\User;

class RequestGameMembership
{
    /**
     * Create (or return the existing) pending membership request for the user.
     */
    public function __invoke(Game $game, User $user): GameMembership
    {
        return $game->memberships()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'status' => MembershipStatus::Pending,
                'requested_at' => now(),
            ],
        );
    }
}
