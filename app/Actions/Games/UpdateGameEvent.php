<?php

namespace App\Actions\Games;

use App\Enums\GameEventStatus;
use App\Jobs\SendEventInvitations;
use App\Mail\GameEventUpdated;
use App\Models\GameEvent;
use Illuminate\Support\Facades\Mail;

class UpdateGameEvent
{
    /**
     * Update an event, sending invitations or update notices as needed.
     *
     * @param  array{title: string, description?: ?string, starts_at: string, ends_at?: ?string, max_attendees?: ?int, status: string}  $data
     */
    public function __invoke(GameEvent $event, array $data): GameEvent
    {
        $wasPublished = $event->status === GameEventStatus::Published;

        $event->forceFill([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'starts_at' => $data['starts_at'],
            'ends_at' => $data['ends_at'] ?? null,
            'max_attendees' => $data['max_attendees'] ?? null,
            'status' => GameEventStatus::from($data['status']),
        ])->save();

        $isPublished = $event->status === GameEventStatus::Published;

        if (! $wasPublished && $isPublished) {
            SendEventInvitations::dispatch($event);
        } elseif ($wasPublished && $isPublished) {
            $this->notifyInviteesOfUpdate($event);
        }

        return $event;
    }

    /**
     * Queue an update notification to every existing invitee.
     */
    private function notifyInviteesOfUpdate(GameEvent $event): void
    {
        $event->loadMissing('game', 'rsvps.user');

        foreach ($event->rsvps as $rsvp) {
            if ($rsvp->user?->email === null) {
                continue;
            }

            Mail::to($rsvp->user->email)->queue(new GameEventUpdated($event, $rsvp->token));
        }
    }
}
