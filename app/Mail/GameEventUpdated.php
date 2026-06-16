<?php

namespace App\Mail;

use App\Concerns\FormatsEventDate;
use App\Models\GameEvent;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class GameEventUpdated extends Mailable
{
    use FormatsEventDate, Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(public GameEvent $event, public string $token) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Zmiana szczegółów wydarzenia: {$this->event->title}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'mail.events.updated',
            with: [
                'event' => $this->event,
                'game' => $this->event->game,
                'formattedDate' => $this->longPolishDate($this->event->starts_at),
                'yesUrl' => route('events.rsvp', ['token' => $this->token, 'response' => 'yes']),
                'noUrl' => route('events.rsvp', ['token' => $this->token, 'response' => 'no']),
            ],
        );
    }
}
