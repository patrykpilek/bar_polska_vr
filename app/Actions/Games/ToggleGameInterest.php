<?php

namespace App\Actions\Games;

use App\Models\Game;
use App\Models\User;

class ToggleGameInterest
{
    /**
     * Toggle the user's interest in a game.
     *
     * @return array{interested: bool, count: int}
     */
    public function __invoke(Game $game, User $user): array
    {
        if ($game->interestedUsers()->whereKey($user->id)->exists()) {
            $game->interestedUsers()->detach($user->id);
            $interested = false;
        } else {
            $game->interestedUsers()->syncWithoutDetaching([$user->id]);
            $interested = true;
        }

        return [
            'interested' => $interested,
            'count' => $game->interestedUsers()->count(),
        ];
    }
}
