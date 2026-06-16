<?php

namespace App\Models;

use App\Enums\GameCategory;
use App\Enums\GameStatus;
use App\Enums\MembershipStatus;
use Database\Factories\GameFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

#[Fillable(['name', 'slug', 'short_description', 'category', 'full_description', 'video_links', 'status', 'created_by', 'approved_by', 'approved_at'])]
class Game extends Model implements HasMedia
{
    /** @use HasFactory<GameFactory> */
    use HasFactory, InteractsWithMedia, SoftDeletes;

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = ['cover_url', 'cover_thumb_url', 'video_ids'];

    /**
     * Generate a unique slug on creation when one is not supplied.
     */
    protected static function booted(): void
    {
        static::creating(function (Game $game): void {
            if (empty($game->slug)) {
                $game->slug = $game->generateUniqueSlug($game->name);
            }
        });
    }

    /**
     * Get the user who created (suggested) the game.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the admin who approved the game.
     *
     * @return BelongsTo<User, $this>
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Get the users who marked themselves as interested in the game.
     *
     * @return BelongsToMany<User, $this>
     */
    public function interestedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    /**
     * Get the membership records for the game.
     *
     * @return HasMany<GameMembership, $this>
     */
    public function memberships(): HasMany
    {
        return $this->hasMany(GameMembership::class);
    }

    /**
     * Get the community membership history events for the game.
     *
     * @return HasMany<GameMembershipEvent, $this>
     */
    public function membershipEvents(): HasMany
    {
        return $this->hasMany(GameMembershipEvent::class);
    }

    /**
     * Get the users who are approved members of the game's community.
     *
     * @return BelongsToMany<User, $this>
     */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'game_memberships')
            ->wherePivot('status', MembershipStatus::Approved->value)
            ->withPivot(['status', 'approved_at'])
            ->withTimestamps();
    }

    /**
     * Get the current membership record for the given user, if any.
     */
    public function membershipFor(User $user): ?GameMembership
    {
        return $this->memberships()->where('user_id', $user->id)->first();
    }

    /**
     * Get the meetings scheduled for the game.
     *
     * @return HasMany<GameMeeting, $this>
     */
    public function meetings(): HasMany
    {
        return $this->hasMany(GameMeeting::class);
    }

    /**
     * Get the community guides written for the game.
     *
     * @return HasMany<GameGuide, $this>
     */
    public function guides(): HasMany
    {
        return $this->hasMany(GameGuide::class);
    }

    /**
     * Get the events scheduled for the game.
     *
     * @return HasMany<GameEvent, $this>
     */
    public function events(): HasMany
    {
        return $this->hasMany(GameEvent::class);
    }

    /**
     * Scope a query to only approved games.
     *
     * @param  Builder<Game>  $query
     */
    public function scopeApproved(Builder $query): void
    {
        $query->where('status', GameStatus::Approved);
    }

    /**
     * Scope a query to only pending games.
     *
     * @param  Builder<Game>  $query
     */
    public function scopePending(Builder $query): void
    {
        $query->where('status', GameStatus::Pending);
    }

    /**
     * Scope a query to only rejected games.
     *
     * @param  Builder<Game>  $query
     */
    public function scopeRejected(Builder $query): void
    {
        $query->where('status', GameStatus::Rejected);
    }

    /**
     * Scope a query to games whose name matches the given term.
     *
     * @param  Builder<Game>  $query
     */
    public function scopeSearch(Builder $query, string $term): void
    {
        $query->where('name', 'like', "%{$term}%");
    }

    /**
     * Register the media collections for cover and gallery images.
     */
    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('cover')->singleFile();
        $this->addMediaCollection('gallery');
    }

    /**
     * Register optimized WebP conversions for thumbnails and web display.
     */
    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')->width(400)->format('webp')->nonQueued();
        $this->addMediaConversion('web')->width(1600)->format('webp')->nonQueued();
    }

    /**
     * Get the cover image URL, or null when no cover is set.
     *
     * @return Attribute<?string, never>
     */
    protected function coverUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->getFirstMediaUrl('cover') ?: null);
    }

    /**
     * Get the cover thumbnail URL, or null when no cover is set.
     *
     * @return Attribute<?string, never>
     */
    protected function coverThumbUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->getFirstMediaUrl('cover', 'thumb') ?: null);
    }

    /**
     * Get the extracted YouTube video ids from the stored links.
     *
     * @return Attribute<list<string>, never>
     */
    protected function videoIds(): Attribute
    {
        return Attribute::get(fn (): array => collect($this->video_links ?? [])
            ->map(fn (string $url): ?string => self::extractYoutubeId($url))
            ->filter()
            ->values()
            ->all());
    }

    /**
     * Extract the 11-character YouTube video id from a URL.
     */
    public static function extractYoutubeId(string $url): ?string
    {
        if (preg_match('#(?:youtube\.com/(?:watch\?v=|embed/)|youtu\.be/)([A-Za-z0-9_-]{11})#', $url, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Generate a slug that is unique across all games, including trashed ones.
     */
    protected function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $suffix = 2;

        while (static::withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'video_links' => 'array',
            'category' => GameCategory::class,
            'status' => GameStatus::class,
            'approved_at' => 'datetime',
        ];
    }
}
