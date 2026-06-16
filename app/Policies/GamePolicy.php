<?php

namespace App\Policies;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;

class GamePolicy
{
    /**
     * Determine whether the user can view any games.
     */
    public function viewAny(?User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the game.
     */
    public function view(?User $user, Game $game): bool
    {
        if ($game->status === GameStatus::Approved) {
            return true;
        }

        return $user !== null
            && ($user->id === $game->created_by || $user->can('games.view'));
    }

    /**
     * Determine whether the user can suggest a new game.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the game.
     */
    public function update(User $user, Game $game): bool
    {
        if ($user->can('games.update')) {
            return true;
        }

        return $user->id === $game->created_by && $game->status === GameStatus::Pending;
    }

    /**
     * Determine whether the user can delete the game.
     */
    public function delete(User $user, Game $game): bool
    {
        if ($user->can('games.delete')) {
            return true;
        }

        return $user->id === $game->created_by && $game->status === GameStatus::Pending;
    }

    /**
     * Determine whether the user can moderate the game (manage its content and community).
     */
    public function moderate(User $user, Game $game): bool
    {
        return $user->can('games.update') || $user->id === $game->created_by;
    }

    /**
     * Determine whether the user can manage the game's community memberships.
     */
    public function manageMemberships(User $user, Game $game): bool
    {
        return $user->can('games.update') || $user->id === $game->created_by;
    }
}
