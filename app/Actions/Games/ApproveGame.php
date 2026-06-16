<?php

namespace App\Actions\Games;

use App\Enums\GameStatus;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\User;

class ApproveGame
{
    /**
     * Approve a game, guarding that it has a cover image first.
     *
     * Returns false when the game cannot be approved (missing cover).
     */
    public function __invoke(Game $game, User $approver): bool
    {
        if (! $game->hasMedia('cover')) {
            return false;
        }

        $game->forceFill([
            'status' => GameStatus::Approved,
            'approved_by' => $approver->id,
            'approved_at' => now(),
        ])->save();

        $game->memberships()->firstOrCreate(
            ['user_id' => $game->created_by],
            [
                'status' => MembershipStatus::Approved,
                'requested_at' => now(),
                'approved_at' => now(),
                'approved_by' => $approver->id,
            ],
        );

        return true;
    }
}
