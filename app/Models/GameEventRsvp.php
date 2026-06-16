<?php

namespace App\Models;

use App\Enums\RsvpResponse;
use Database\Factories\GameEventRsvpFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

#[Fillable(['game_event_id', 'user_id', 'token', 'response', 'responded_at', 'token_expires_at', 'invitation_sent_at'])]
class GameEventRsvp extends Model
{
    /** @use HasFactory<GameEventRsvpFactory> */
    use HasFactory;

    /**
     * Register the model's lifecycle hooks.
     */
    protected static function booted(): void
    {
        static::creating(function (GameEventRsvp $rsvp): void {
            if (empty($rsvp->token)) {
                $rsvp->token = self::generateUniqueToken();
            }

            if ($rsvp->token_expires_at === null && $rsvp->game_event_id !== null) {
                $rsvp->token_expires_at = $rsvp->event?->starts_at;
            }
        });
    }

    /**
     * Generate a unique RSVP token.
     */
    public static function generateUniqueToken(): string
    {
        do {
            $token = Str::random(40);
        } while (self::query()->where('token', $token)->exists());

        return $token;
    }

    /**
     * Get the event the RSVP belongs to.
     *
     * @return BelongsTo<GameEvent, $this>
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(GameEvent::class, 'game_event_id');
    }

    /**
     * Get the user the RSVP belongs to.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Determine whether the RSVP token has expired.
     */
    public function isExpired(): bool
    {
        return $this->token_expires_at !== null && $this->token_expires_at->isPast();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'response' => RsvpResponse::class,
            'responded_at' => 'datetime',
            'token_expires_at' => 'datetime',
            'invitation_sent_at' => 'datetime',
        ];
    }
}
