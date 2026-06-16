<?php

namespace App\Jobs;

use App\Enums\GameEventStatus;
use App\Mail\GameEventInvitation;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendEventInvitations implements ShouldQueue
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
    public function __construct(public GameEvent $event) {}

    /**
     * Execute the job: invite every approved member exactly once.
     */
    public function handle(): void
    {
        $this->event->loadMissing('game');

        if ($this->event->status !== GameEventStatus::Published) {
            return;
        }

        $this->event->game->members()->each(function (User $member): void {
            $rsvp = GameEventRsvp::firstOrCreate(
                ['game_event_id' => $this->event->id, 'user_id' => $member->id],
            );

            if ($rsvp->invitation_sent_at !== null || $member->email === null) {
                return;
            }

            try {
                Mail::to($member->email)->send(new GameEventInvitation($this->event, $rsvp->token));
                $rsvp->forceFill(['invitation_sent_at' => now()])->save();
            } catch (Throwable $exception) {
                report($exception);
            }
        });
    }
}
