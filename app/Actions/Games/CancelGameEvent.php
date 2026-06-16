<?php

namespace App\Actions\Games;

use App\Enums\GameEventStatus;
use App\Mail\GameEventCancelled;
use App\Models\GameEvent;
use Illuminate\Support\Facades\Mail;

class CancelGameEvent
{
    /**
     * Cancel an event and notify its invitees.
     */
    public function __invoke(GameEvent $event): GameEvent
    {
        $wasPublished = $event->status === GameEventStatus::Published;

        $event->forceFill(['status' => GameEventStatus::Cancelled])->save();

        if ($wasPublished) {
            $this->notifyInvitees($event);
        }

        return $event;
    }

    /**
     * Queue a cancellation notification to every existing invitee.
     */
    private function notifyInvitees(GameEvent $event): void
    {
        $event->loadMissing('game', 'rsvps.user');

        foreach ($event->rsvps as $rsvp) {
            if ($rsvp->user?->email === null) {
                continue;
            }

            Mail::to($rsvp->user->email)->queue(new GameEventCancelled($event));
        }
    }
}
