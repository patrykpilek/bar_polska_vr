<?php

namespace App\Http\Controllers\Pages;

use App\Enums\MembershipStatus;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameMembership;
use App\Models\GameMembershipEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the authenticated user's dashboard overview.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('dashboard', [
            'moderatesGames' => $this->moderatesGames($user),
            'upcomingEvents' => Inertia::defer(fn (): array => $this->upcomingEvents($user)),
            'recentActivity' => Inertia::defer(fn (): array => $this->recentActivity($user)),
            'pendingSummary' => Inertia::defer(fn (): array => $this->pendingSummary($user)),
        ]);
    }

    /**
     * Display the user's community games (member, pending, and moderated).
     */
    public function games(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Dashboard/Games/Index', [
            'memberGames' => Inertia::defer(fn (): array => $this->myGames($user, MembershipStatus::Approved), 'myGames'),
            'pendingGames' => Inertia::defer(fn (): array => $this->myGames($user, MembershipStatus::Pending), 'myGames'),
            'moderatedGames' => Inertia::defer(fn (): array => $this->moderatedGames($user), 'moderated'),
        ]);
    }

    /**
     * Determine whether the user moderates at least one approved game.
     */
    private function moderatesGames(User $user): bool
    {
        return Game::query()
            ->where('created_by', $user->id)
            ->approved()
            ->exists();
    }

    /**
     * Get the upcoming published events from games the user is an approved member of.
     *
     * @return list<array<string, mixed>>
     */
    private function upcomingEvents(User $user): array
    {
        return GameEvent::query()
            ->published()
            ->upcoming()
            ->whereHas('game.memberships', fn (Builder $query) => $query
                ->where('user_id', $user->id)
                ->where('status', MembershipStatus::Approved))
            ->with([
                'game:id,name,slug',
                'rsvps' => fn ($rsvps) => $rsvps->where('user_id', $user->id),
            ])
            ->limit(5)
            ->get()
            ->map(function (GameEvent $event): ?array {
                $rsvp = $event->rsvps->first();

                if ($rsvp === null) {
                    return null;
                }

                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'starts_at' => $event->starts_at,
                    'game_name' => $event->game->name,
                    'game_slug' => $event->game->slug,
                    'token' => $rsvp->token,
                    'response' => $rsvp->response,
                ];
            })
            ->filter()
            ->values()
            ->all();
    }

    /**
     * Get the user's recent membership activity across all communities.
     *
     * @return list<array<string, mixed>>
     */
    private function recentActivity(User $user): array
    {
        return GameMembershipEvent::query()
            ->where('user_id', $user->id)
            ->with('game:id,name,slug')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (GameMembershipEvent $event): array => [
                'id' => $event->id,
                'type' => $event->type,
                'type_label' => $event->type->label(),
                'game_name' => $event->game->name,
                'game_slug' => $event->game->slug,
                'created_at' => $event->created_at,
            ])
            ->all();
    }

    /**
     * Summarise pending membership requests across the user's moderated games.
     *
     * @return array{pending_count: int}
     */
    private function pendingSummary(User $user): array
    {
        $pendingCount = GameMembership::query()
            ->pending()
            ->whereHas('game', fn (Builder $query) => $query
                ->where('created_by', $user->id)
                ->approved())
            ->count();

        return ['pending_count' => $pendingCount];
    }

    /**
     * Get the user's community games for the given membership status.
     *
     * @return list<array<string, mixed>>
     */
    private function myGames(User $user, MembershipStatus $status): array
    {
        $isMember = $status === MembershipStatus::Approved;

        return Game::query()
            ->whereHas('memberships', fn (Builder $query) => $query
                ->where('user_id', $user->id)
                ->where('status', $status))
            ->with('media')
            ->withCount('members')
            ->when($isMember, fn (Builder $query) => $query->with([
                'events' => fn ($events) => $events
                    ->published()
                    ->upcoming()
                    ->with(['rsvps' => fn ($rsvps) => $rsvps->where('user_id', $user->id)]),
            ]))
            ->orderBy('name')
            ->get()
            ->map(fn (Game $game): array => [
                'id' => $game->id,
                'name' => $game->name,
                'slug' => $game->slug,
                'cover_thumb_url' => $game->cover_thumb_url,
                'short_description' => $game->short_description,
                'members_count' => $game->members_count,
                'upcoming_events' => $isMember ? $this->upcomingEventsData($game) : [],
            ])
            ->all();
    }

    /**
     * Shape the member's upcoming events with their personal RSVP token.
     *
     * @return list<array<string, mixed>>
     */
    private function upcomingEventsData(Game $game): array
    {
        return $game->events
            ->map(function (GameEvent $event): ?array {
                $rsvp = $event->rsvps->first();

                if ($rsvp === null) {
                    return null;
                }

                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'starts_at' => $event->starts_at,
                    'token' => $rsvp->token,
                    'response' => $rsvp->response,
                ];
            })
            ->filter()
            ->values()
            ->all();
    }

    /**
     * Get the approved games the user moderates, with member and pending counts.
     *
     * @return list<array<string, mixed>>
     */
    private function moderatedGames(User $user): array
    {
        return Game::query()
            ->where('created_by', $user->id)
            ->approved()
            ->with('media')
            ->withCount([
                'members',
                'memberships as pending_count' => fn (Builder $query) => $query->pending(),
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Game $game): array => [
                'id' => $game->id,
                'name' => $game->name,
                'slug' => $game->slug,
                'cover_thumb_url' => $game->cover_thumb_url,
                'members_count' => $game->members_count,
                'pending_count' => $game->pending_count,
            ])
            ->all();
    }
}
