<?php

namespace App\Actions\Games;

use App\Enums\RsvpResponse;
use App\Models\GameEventRsvp;

class RecordRsvpResponse
{
    /**
     * Record an invitee's RSVP response.
     */
    public function __invoke(GameEventRsvp $rsvp, RsvpResponse $response): GameEventRsvp
    {
        $rsvp->forceFill([
            'response' => $response,
            'responded_at' => now(),
        ])->save();

        return $rsvp;
    }
}
