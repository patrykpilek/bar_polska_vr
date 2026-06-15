<?php

namespace App\Actions\Games;

use App\Enums\MembershipEventType;
use App\Models\Game;
use App\Models\GameMembershipEvent;
use App\Models\User;

class RecordMembershipEvent
{
    /**
     * Record a durable event in the membership history log.
     */
    public function __invoke(Game $game, User $user, MembershipEventType $type, ?User $actor = null): GameMembershipEvent
    {
        return GameMembershipEvent::create([
            'game_id' => $game->id,
            'user_id' => $user->id,
            'type' => $type,
            'actor_id' => $actor?->id,
            'created_at' => now(),
        ]);
    }
}
