<?php

namespace App\Actions\Games;

use App\Enums\MembershipEventType;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\GameMembership;
use App\Models\User;

class RequestGameMembership
{
    public function __construct(private RecordMembershipEvent $recordEvent) {}

    /**
     * Create (or return the existing) pending membership request for the user.
     */
    public function __invoke(Game $game, User $user): GameMembership
    {
        $membership = $game->memberships()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'status' => MembershipStatus::Pending,
                'requested_at' => now(),
            ],
        );

        if ($membership->wasRecentlyCreated) {
            ($this->recordEvent)($game, $user, MembershipEventType::Requested, $user);
        }

        return $membership;
    }
}
