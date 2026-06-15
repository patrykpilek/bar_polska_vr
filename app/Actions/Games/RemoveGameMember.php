<?php

namespace App\Actions\Games;

use App\Enums\MembershipEventType;
use App\Models\GameMembership;
use App\Models\User;

class RemoveGameMember
{
    public function __construct(private RecordMembershipEvent $recordEvent) {}

    /**
     * Remove an approved member from the game's community.
     */
    public function __invoke(GameMembership $membership, User $actor): void
    {
        ($this->recordEvent)($membership->game, $membership->user, MembershipEventType::Removed, $actor);

        $membership->delete();
    }
}
