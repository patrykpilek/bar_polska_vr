<?php

namespace App\Mail;

use App\Concerns\FormatsEventDate;
use App\Models\Game;
use App\Models\GameEventRsvp;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Collection;

class MemberEventInvitations extends Mailable
{
    use FormatsEventDate, Queueable, SerializesModels;

    /**
     * Create a new message instance.
     *
     * @param  Collection<int, GameEventRsvp>  $rsvps
     */
    public function __construct(public Game $game, public Collection $rsvps) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Zaproszenia na nadchodzące wydarzenia – {$this->game->name}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'mail.events.member-digest',
            with: [
                'game' => $this->game,
                'events' => $this->rsvps->map(fn (GameEventRsvp $rsvp): array => [
                    'title' => $rsvp->event->title,
                    'description' => $rsvp->event->description,
                    'formattedDate' => $this->longPolishDate($rsvp->event->starts_at),
                    'yesUrl' => route('events.rsvp', ['token' => $rsvp->token, 'response' => 'yes']),
                    'noUrl' => route('events.rsvp', ['token' => $rsvp->token, 'response' => 'no']),
                ])->all(),
            ],
        );
    }
}
