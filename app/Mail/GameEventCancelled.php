<?php

namespace App\Mail;

use App\Concerns\FormatsEventDate;
use App\Models\GameEvent;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class GameEventCancelled extends Mailable
{
    use FormatsEventDate, Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(public GameEvent $event) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Wydarzenie odwołane: {$this->event->title}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'mail.events.cancelled',
            with: [
                'event' => $this->event,
                'game' => $this->event->game,
                'formattedDate' => $this->longPolishDate($this->event->starts_at),
            ],
        );
    }
}
