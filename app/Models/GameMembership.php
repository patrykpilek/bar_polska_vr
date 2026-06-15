<?php

namespace App\Models;

use App\Enums\MembershipStatus;
use Database\Factories\GameMembershipFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['game_id', 'user_id', 'status', 'requested_at', 'approved_at', 'approved_by'])]
class GameMembership extends Model
{
    /** @use HasFactory<GameMembershipFactory> */
    use HasFactory;

    /**
     * Get the game the membership belongs to.
     *
     * @return BelongsTo<Game, $this>
     */
    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }

    /**
     * Get the user the membership belongs to.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the moderator who approved the membership.
     *
     * @return BelongsTo<User, $this>
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Scope a query to only approved memberships.
     *
     * @param  Builder<GameMembership>  $query
     */
    public function scopeApproved(Builder $query): void
    {
        $query->where('status', MembershipStatus::Approved);
    }

    /**
     * Scope a query to only pending memberships.
     *
     * @param  Builder<GameMembership>  $query
     */
    public function scopePending(Builder $query): void
    {
        $query->where('status', MembershipStatus::Pending);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => MembershipStatus::class,
            'requested_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }
}
