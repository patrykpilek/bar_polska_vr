<?php

namespace App\Models;

use App\Enums\GameEventStatus;
use Database\Factories\GameEventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['game_id', 'created_by', 'title', 'description', 'starts_at', 'ends_at', 'max_attendees', 'status'])]
class GameEvent extends Model
{
    /** @use HasFactory<GameEventFactory> */
    use HasFactory, SoftDeletes;

    /**
     * Get the game the event belongs to.
     *
     * @return BelongsTo<Game, $this>
     */
    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }

    /**
     * Get the moderator who created the event.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the RSVP invitations for the event.
     *
     * @return HasMany<GameEventRsvp, $this>
     */
    public function rsvps(): HasMany
    {
        return $this->hasMany(GameEventRsvp::class);
    }

    /**
     * Scope a query to only published events.
     *
     * @param  Builder<GameEvent>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', GameEventStatus::Published);
    }

    /**
     * Scope a query to upcoming events, soonest first.
     *
     * @param  Builder<GameEvent>  $query
     */
    public function scopeUpcoming(Builder $query): void
    {
        $query->where('starts_at', '>=', now())->orderBy('starts_at');
    }

    /**
     * Scope a query to past events, most recent first.
     *
     * @param  Builder<GameEvent>  $query
     */
    public function scopePast(Builder $query): void
    {
        $query->where('starts_at', '<', now())->orderByDesc('starts_at');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'max_attendees' => 'integer',
            'status' => GameEventStatus::class,
        ];
    }
}
