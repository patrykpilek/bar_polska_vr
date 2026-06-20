<?php

namespace App\Jobs;

use App\Mail\MemberEventInvitations;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendMemberEventInvitations implements ShouldQueue
{
    use Queueable;

    /**
     * The number of times the job may be attempted.
     */
    public int $tries = 3;

    /**
     * The number of seconds to wait before retrying the job.
     */
    public int $backoff = 10;

    /**
     * Create a new job instance.
     */
    public function __construct(public Game $game, public User $member) {}

    /**
     * Execute the job: backfill RSVPs for the member's upcoming events and
     * invite them once with a single digest email.
     */
    public function handle(): void
    {
        $events = $this->game->events()->published()->upcoming()->get();

        if ($events->isEmpty()) {
            return;
        }

        $pending = $events
            ->map(function (GameEvent $event): GameEventRsvp {
                $rsvp = GameEventRsvp::firstOrCreate([
                    'game_event_id' => $event->id,
                    'user_id' => $this->member->id,
                ]);

                $rsvp->setRelation('event', $event);

                return $rsvp;
            })
            ->filter(fn (GameEventRsvp $rsvp): bool => $rsvp->invitation_sent_at === null)
            ->values();

        if ($pending->isEmpty() || $this->member->email === null) {
            return;
        }

        try {
            Mail::to($this->member->email)->send(new MemberEventInvitations($this->game, $pending));

            $pending->each(fn (GameEventRsvp $rsvp) => $rsvp->forceFill(['invitation_sent_at' => now()])->save());
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}
