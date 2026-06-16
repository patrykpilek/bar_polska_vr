<?php

namespace App\Actions\Games;

use App\Enums\GameEventStatus;
use App\Jobs\SendEventInvitations;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\User;

class CreateGameEvent
{
    /**
     * Persist a new event for the game and invite members when published.
     *
     * @param  array{title: string, description?: ?string, starts_at: string, ends_at?: ?string, max_attendees?: ?int, status: string}  $data
     */
    public function __invoke(array $data, Game $game, User $creator): GameEvent
    {
        $event = new GameEvent;

        $event->forceFill([
            'game_id' => $game->id,
            'created_by' => $creator->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'starts_at' => $data['starts_at'],
            'ends_at' => $data['ends_at'] ?? null,
            'max_attendees' => $data['max_attendees'] ?? null,
            'status' => GameEventStatus::from($data['status']),
        ])->save();

        if ($event->status === GameEventStatus::Published) {
            SendEventInvitations::dispatch($event);
        }

        return $event;
    }
}
