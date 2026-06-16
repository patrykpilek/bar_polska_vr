<?php

namespace App\Http\Controllers\Pages;

use App\Actions\Games\CancelGameEvent;
use App\Actions\Games\CreateGameEvent;
use App\Actions\Games\UpdateGameEvent;
use App\Enums\GameEventStatus;
use App\Enums\RsvpResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Games\StoreGameEventRequest;
use App\Http\Requests\Games\UpdateGameEventRequest;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class GameEventController extends Controller
{
    /**
     * Display the events list for a moderated game.
     */
    public function index(Game $game): Response
    {
        Gate::authorize('moderate', $game);

        $events = $game->events()
            ->withCount($this->responseCounts())
            ->orderByDesc('starts_at')
            ->get();

        return Inertia::render('Dashboard/Games/Events/Index', [
            'game' => $this->gameData($game),
            'upcomingEvents' => $events->where('starts_at', '>=', now())
                ->sortBy('starts_at')
                ->map(fn (GameEvent $event): array => $this->eventListData($event))
                ->values()
                ->all(),
            'pastEvents' => $events->where('starts_at', '<', now())
                ->map(fn (GameEvent $event): array => $this->eventListData($event))
                ->values()
                ->all(),
        ]);
    }

    /**
     * Show the form to create a new event.
     */
    public function create(Game $game): Response
    {
        Gate::authorize('moderate', $game);

        return Inertia::render('Dashboard/Games/Events/Create', [
            'game' => $this->gameData($game),
        ]);
    }

    /**
     * Persist a new event.
     */
    public function store(StoreGameEventRequest $request, Game $game, CreateGameEvent $createGameEvent): RedirectResponse
    {
        $createGameEvent($request->validated(), $game, $request->user());

        return redirect()
            ->route('dashboard.games.events.index', $game)
            ->with('success', 'Wydarzenie zostało utworzone.');
    }

    /**
     * Display a single event with its RSVP breakdown for the moderator.
     */
    public function show(Game $game, GameEvent $event): Response
    {
        $this->ensureEventBelongsToGame($game, $event);
        Gate::authorize('view', $event);

        return Inertia::render('Dashboard/Games/Events/Show', [
            'game' => $this->gameData($game),
            'event' => $this->eventListData($event->loadCount($this->responseCounts())),
            'rsvps' => Inertia::defer(fn (): array => $this->rsvpData($event)),
        ]);
    }

    /**
     * Show the form to edit an existing event.
     */
    public function edit(Game $game, GameEvent $event): Response
    {
        $this->ensureEventBelongsToGame($game, $event);
        Gate::authorize('update', $event);

        return Inertia::render('Dashboard/Games/Events/Edit', [
            'game' => $this->gameData($game),
            'event' => $this->eventFormData($event),
        ]);
    }

    /**
     * Update an existing event.
     */
    public function update(UpdateGameEventRequest $request, Game $game, GameEvent $event, UpdateGameEvent $updateGameEvent): RedirectResponse
    {
        $this->ensureEventBelongsToGame($game, $event);
        Gate::authorize('update', $event);

        $updateGameEvent($event, $request->validated());

        return redirect()
            ->route('dashboard.games.events.index', $game)
            ->with('success', 'Wydarzenie zostało zaktualizowane.');
    }

    /**
     * Cancel and remove an event.
     */
    public function destroy(Game $game, GameEvent $event, CancelGameEvent $cancelGameEvent): RedirectResponse
    {
        $this->ensureEventBelongsToGame($game, $event);
        Gate::authorize('delete', $event);

        $cancelGameEvent($event);
        $event->delete();

        return redirect()
            ->route('dashboard.games.events.index', $game)
            ->with('success', 'Wydarzenie zostało odwołane.');
    }

    /**
     * Get the withCount aggregates for RSVP responses.
     *
     * @return array<string, callable>
     */
    private function responseCounts(): array
    {
        return [
            'rsvps as yes_count' => fn (Builder $query) => $query->where('response', RsvpResponse::Yes),
            'rsvps as no_count' => fn (Builder $query) => $query->where('response', RsvpResponse::No),
            'rsvps as pending_count' => fn (Builder $query) => $query->where('response', RsvpResponse::Pending),
        ];
    }

    /**
     * Shape the minimal game payload shared by event pages.
     *
     * @return array<string, mixed>
     */
    private function gameData(Game $game): array
    {
        return [
            'id' => $game->id,
            'name' => $game->name,
            'slug' => $game->slug,
        ];
    }

    /**
     * Shape an event for list/detail display, including RSVP counts.
     *
     * @return array<string, mixed>
     */
    private function eventListData(GameEvent $event): array
    {
        return [
            'id' => $event->id,
            'title' => $event->title,
            'description' => $event->description,
            'starts_at' => $event->starts_at,
            'ends_at' => $event->ends_at,
            'max_attendees' => $event->max_attendees,
            'status' => $event->status,
            'rsvp_counts' => [
                'yes' => (int) $event->yes_count,
                'no' => (int) $event->no_count,
                'pending' => (int) $event->pending_count,
                'total' => (int) $event->yes_count + (int) $event->no_count + (int) $event->pending_count,
            ],
        ];
    }

    /**
     * Shape an event for the edit form.
     *
     * @return array<string, mixed>
     */
    private function eventFormData(GameEvent $event): array
    {
        return [
            'id' => $event->id,
            'title' => $event->title,
            'description' => $event->description,
            'starts_at' => $event->starts_at?->format('Y-m-d\TH:i'),
            'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
            'max_attendees' => $event->max_attendees,
            'status' => $event->status === GameEventStatus::Cancelled
                ? GameEventStatus::Draft->value
                : $event->status->value,
        ];
    }

    /**
     * Shape the RSVP responses for the moderator detail page.
     *
     * @return list<array<string, mixed>>
     */
    private function rsvpData(GameEvent $event): array
    {
        return $event->rsvps()
            ->with('user:id,name,email')
            ->get()
            ->map(fn (GameEventRsvp $rsvp): array => [
                'id' => $rsvp->id,
                'user' => [
                    'id' => $rsvp->user->id,
                    'name' => $rsvp->user->name,
                    'email' => $rsvp->user->email,
                ],
                'response' => $rsvp->response,
                'responded_at' => $rsvp->responded_at,
            ])
            ->all();
    }

    /**
     * Ensure the event belongs to the given game.
     */
    private function ensureEventBelongsToGame(Game $game, GameEvent $event): void
    {
        abort_unless($event->game_id === $game->id, 404);
    }
}
