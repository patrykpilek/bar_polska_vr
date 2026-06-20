<?php

namespace App\Actions\Games;

use App\Enums\MembershipEventType;
use App\Enums\MembershipStatus;
use App\Jobs\SendMemberEventInvitations;
use App\Models\GameMembership;
use App\Models\User;

class ApproveGameMembership
{
    public function __construct(private RecordMembershipEvent $recordEvent) {}

    /**
     * Approve a pending membership request.
     */
    public function __invoke(GameMembership $membership, User $approver): GameMembership
    {
        $membership->update([
            'status' => MembershipStatus::Approved,
            'approved_at' => now(),
            'approved_by' => $approver->id,
        ]);

        ($this->recordEvent)($membership->game, $membership->user, MembershipEventType::Approved, $approver);

        SendMemberEventInvitations::dispatch($membership->game, $membership->user);

        return $membership;
    }
}
