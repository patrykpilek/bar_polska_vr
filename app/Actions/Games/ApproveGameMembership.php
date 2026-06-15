<?php

namespace App\Actions\Games;

use App\Enums\MembershipStatus;
use App\Models\GameMembership;
use App\Models\User;

class ApproveGameMembership
{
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

        return $membership;
    }
}
