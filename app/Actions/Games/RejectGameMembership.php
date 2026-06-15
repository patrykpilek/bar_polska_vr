<?php

namespace App\Actions\Games;

use App\Enums\MembershipEventType;
use App\Models\GameMembership;
use App\Models\User;

class RejectGameMembership
{
    public function __construct(private RecordMembershipEvent $recordEvent) {}

    /**
     * Reject a pending membership request and remove it.
     */
    public function __invoke(GameMembership $membership, User $actor): void
    {
        ($this->recordEvent)($membership->game, $membership->user, MembershipEventType::Rejected, $actor);

        $membership->delete();
    }
}
