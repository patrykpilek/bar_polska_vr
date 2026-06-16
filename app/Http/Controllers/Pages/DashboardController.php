<?php

namespace App\Http\Controllers\Pages;

use App\Enums\MembershipStatus;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the authenticated user's dashboard.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('dashboard', [
            'memberGames' => Inertia::defer(fn (): array => $this->myGames($user, MembershipStatus::Approved), 'myGames'),
            'pendingGames' => Inertia::defer(fn (): array => $this->myGames($user, MembershipStatus::Pending), 'myGames'),
            'moderatedGames' => Inertia::defer(fn (): array => $this->moderatedGames($user), 'moderated'),
        ]);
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
