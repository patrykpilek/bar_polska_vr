<?php

namespace App\Http\Controllers\Pages;

use App\Actions\Games\CreateGame;
use App\Actions\Games\ToggleGameInterest;
use App\Enums\GameStatus;
use App\Enums\MembershipStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Games\SuggestGameRequest;
use App\Http\Requests\Games\UpdateGameRequest;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameGuide;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class GameController extends Controller
{
    /**
     * Display a listing of approved games.
     */
    public function index(Request $request): Response
    {
        $search = $request->string('search');

        $games = Game::query()
            ->approved()
            ->with(['media', 'creator' => fn ($query) => $query->withTrashed()->with('roles')])
            ->withCount('members')
            ->when(
                $search,
                fn ($query) => $query->where('name', 'like', "%{$search}%")
            )
            ->orderByDesc('created_at')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Game $game): array => [
                'id' => $game->id,
                'name' => $game->name,
                'slug' => $game->slug,
                'short_description' => $game->short_description,
                'category' => $game->category?->value,
                'cover_url' => $game->cover_url,
                'cover_thumb_url' => $game->cover_thumb_url,
                'members_count' => $game->members_count,
                'creator' => [
                    'id' => $game->creator->id,
                    'name' => $game->creator->name,
                    'role' => $this->creatorRoleLabel($game->creator),
                ],
            ]);

        return Inertia::render('Games/Index', [
            'games' => $games,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Display the specified game.
     */
    public function show(Request $request, Game $game): Response
    {
        $canView = $game->status === GameStatus::Approved
            || ($request->user()?->can('view', $game) ?? false);

        abort_unless($canView, 404);

        $game->load(['media', 'creator:id,name']);
        $game->loadCount('members');

        $user = $request->user();
        $membership = $user !== null ? $game->membershipFor($user) : null;

        return Inertia::render('Games/Show', [
            'game' => $game,
            'gallery' => $game->getMedia('gallery')->map(fn ($media): array => [
                'id' => $media->id,
                'url' => $media->getUrl('web'),
                'thumb_url' => $media->getUrl('thumb'),
            ])->values(),
            'membership' => [
                'status' => match (true) {
                    $membership === null => 'none',
                    $membership->status === MembershipStatus::Approved => 'member',
                    default => 'pending',
                },
            ],
            'members' => Inertia::defer(fn () => $game->members()
                ->orderBy('name')
                ->take(24)
                ->get(['users.id', 'users.name'])
                ->map(fn (User $member): array => [
                    'id' => $member->id,
                    'name' => $member->name,
                    'is_moderator' => $member->id === $game->created_by,
                ])
                ->values()),
            'events' => Inertia::defer(fn () => $game->events()
                ->published()
                ->upcoming()
                ->with(['creator' => fn ($query) => $query->withTrashed()])
                ->get()
                ->map(fn (GameEvent $event): array => [
                    'id' => $event->id,
                    'title' => $event->title,
                    'description' => $event->description,
                    'starts_at' => $event->starts_at?->toIso8601String(),
                    'created_at' => $event->created_at?->toIso8601String(),
                    'author' => [
                        'id' => $event->creator->id,
                        'name' => $event->creator->name,
                    ],
                ])
                ->values()),
            'guides' => Inertia::defer(fn () => $game->guides()
                ->published()
                ->with('author:id,name')
                ->get()
                ->map(fn (GameGuide $guide): array => [
                    'id' => $guide->id,
                    'title' => $guide->title,
                    'slug' => $guide->slug,
                    'excerpt' => $guide->excerpt,
                    'author' => $guide->author === null ? null : [
                        'id' => $guide->author->id,
                        'name' => $guide->author->name,
                    ],
                    'published_at' => $guide->published_at?->toIso8601String(),
                ])
                ->values()),
        ]);
    }

    /**
     * Show the form for suggesting a new game.
     */
    public function suggest(): Response
    {
        return Inertia::render('Games/Suggest');
    }

    /**
     * Store a game suggestion (pending review).
     */
    public function store(SuggestGameRequest $request, CreateGame $createGame): RedirectResponse
    {
        $createGame($request->validated(), $request->user(), GameStatus::Pending);

        return redirect()->route('games.index')
            ->with('success', 'Thanks! Your game suggestion has been submitted for review.');
    }

    /**
     * Show the form for editing the user's own pending suggestion.
     */
    public function edit(Game $game): Response
    {
        Gate::authorize('update', $game);

        $game->load('media');

        return Inertia::render('Games/Edit', [
            'game' => $game,
        ]);
    }

    /**
     * Update the user's own pending suggestion.
     */
    public function update(UpdateGameRequest $request, Game $game): RedirectResponse
    {
        $validated = $request->validated();

        $game->update([
            'name' => $validated['name'],
            'short_description' => $validated['short_description'] ?? null,
            'category' => $validated['category'] ?? null,
            'full_description' => $validated['full_description'] ?? null,
            'video_links' => array_values($validated['video_links'] ?? []),
        ]);

        if (! empty($validated['cover'])) {
            $game->addMedia($validated['cover'])->toMediaCollection('cover');
        }

        foreach ($validated['gallery'] ?? [] as $image) {
            $game->addMedia($image)->toMediaCollection('gallery');
        }

        return redirect()->route('games.show', $game)->with('success', 'Game updated.');
    }

    /**
     * Delete the user's own pending suggestion.
     */
    public function destroy(Game $game): RedirectResponse
    {
        Gate::authorize('delete', $game);

        $game->delete();

        return redirect()->route('games.index')
            ->with('success', 'Your game suggestion has been removed.');
    }

    /**
     * Toggle the authenticated user's interest in a game.
     */
    public function toggleInterest(Request $request, Game $game, ToggleGameInterest $toggleGameInterest): RedirectResponse
    {
        abort_unless($game->status === GameStatus::Approved, 404);

        $toggleGameInterest($game, $request->user());

        return back();
    }

    /**
     * Resolve the highest-privilege spatie role label for a game creator.
     */
    private function creatorRoleLabel(User $creator): string
    {
        foreach (['admin', 'moderator', 'user'] as $role) {
            if ($creator->hasRole($role)) {
                return ucfirst($role);
            }
        }

        return 'User';
    }
}
