<?php

namespace App\Policies;

use App\Models\GameEvent;
use App\Models\User;

class GameEventPolicy
{
    /**
     * Determine whether the user can view the event's management details.
     */
    public function view(User $user, GameEvent $event): bool
    {
        return $this->moderatesEvent($user, $event);
    }

    /**
     * Determine whether the user can update the event.
     */
    public function update(User $user, GameEvent $event): bool
    {
        return $this->moderatesEvent($user, $event);
    }

    /**
     * Determine whether the user can delete (cancel) the event.
     */
    public function delete(User $user, GameEvent $event): bool
    {
        return $this->moderatesEvent($user, $event);
    }

    /**
     * Determine whether the user moderates the event's game.
     */
    private function moderatesEvent(User $user, GameEvent $event): bool
    {
        return $user->can('games.update') || $user->id === $event->game->created_by;
    }
}
