<?php

namespace App\Actions\Games;

use App\Enums\GameStatus;
use App\Models\Game;

class RejectGame
{
    /**
     * Reject a game and clear any approval metadata.
     */
    public function __invoke(Game $game): void
    {
        $game->forceFill([
            'status' => GameStatus::Rejected,
            'approved_by' => null,
            'approved_at' => null,
        ])->save();
    }
}
