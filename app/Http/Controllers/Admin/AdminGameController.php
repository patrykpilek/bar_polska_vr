<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Games\ApproveGame;
use App\Actions\Games\CreateGame;
use App\Actions\Games\RejectGame;
use App\Enums\GameStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BulkApproveGamesRequest;
use App\Http\Requests\Admin\BulkDestroyGamesRequest;
use App\Http\Requests\Admin\BulkRejectGamesRequest;
use App\Http\Requests\Admin\BulkRestoreGamesRequest;
use App\Http\Requests\Admin\IndexGamesRequest;
use App\Http\Requests\Admin\InlineUpdateGameRequest;
use App\Http\Requests\Admin\StoreGameRequest;
use App\Http\Requests\Admin\UpdateGameRequest;
use App\Models\Game;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminGameController extends Controller
{
    /**
     * Display a listing of the games.
     */
    public function index(IndexGamesRequest $request): Response
    {
        $search = $request->string('search');
        $perPage = $request->integer('per_page', 10);
        $sort = $request->string('sort', 'created_at');
        $direction = $request->string('direction', 'desc');
        $trashed = $request->boolean('trashed', false);
        $status = $request->validated('status');
        $createdFrom = $request->validated('created_from');
        $createdTo = $request->validated('created_to');

        $allowedSorts = [
            'id',
            'name',
            'status',
            'interested_users_count',
            'created_at',
            'updated_at',
            'deleted_at',
        ];

        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }

        $games = ($trashed ? Game::onlyTrashed() : Game::query())
            ->with(['media', 'creator:id,name'])
            ->withCount('interestedUsers')
            ->when(
                $search,
                fn ($query) => $query->where('name', 'like', "%{$search}%")
            )
            ->when(
                $status,
                fn ($query) => $query->where('status', $status)
            )
            ->when(
                $createdFrom,
                fn ($query) => $query->where('created_at', '>=', Carbon::parse($createdFrom)->startOfDay())
            )
            ->when(
                $createdTo,
                fn ($query) => $query->where('created_at', '<=', Carbon::parse($createdTo)->endOfDay())
            )
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/Games/Index', [
            'games' => $games,
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
                'sort' => $sort,
                'direction' => $direction,
                'trashed' => $trashed,
                'status' => $status,
                'created_from' => $createdFrom,
                'created_to' => $createdTo,
            ],
        ]);
    }

    /**
     * Store a newly created game (admin direct create, approved).
     */
    public function store(StoreGameRequest $request, CreateGame $createGame): RedirectResponse
    {
        $createGame($request->validated(), $request->user(), GameStatus::Approved, $request->user());

        return back()->with('success', 'Game created.');
    }

    /**
     * Show the form for editing the specified game.
     */
    public function edit(Game $game): Response
    {
        $game->load(['media', 'creator:id,name', 'approver:id,name']);
        $game->loadCount('interestedUsers');

        return Inertia::render('Admin/Games/Edit', [
            'game' => $game,
            'pendingMemberships' => Inertia::defer(fn (): array => $this->pendingMembershipsData($game)),
            'members' => Inertia::defer(fn (): array => $this->membersData($game)),
        ]);
    }

    /**
     * Build the list of pending membership requests for the community tab.
     *
     * @return list<array<string, mixed>>
     */
    private function pendingMembershipsData(Game $game): array
    {
        return $game->memberships()
            ->pending()
            ->with('user:id,name,email')
            ->orderBy('requested_at')
            ->get()
            ->map(fn ($membership): array => [
                'id' => $membership->id,
                'user' => [
                    'id' => $membership->user->id,
                    'name' => $membership->user->name,
                    'email' => $membership->user->email,
                ],
                'requested_at' => $membership->requested_at,
            ])
            ->all();
    }

    /**
     * Build the list of approved members with their event history.
     *
     * @return list<array<string, mixed>>
     */
    private function membersData(Game $game): array
    {
        $events = $game->membershipEvents()
            ->with('actor:id,name')
            ->orderBy('created_at')
            ->get()
            ->groupBy('user_id');

        return $game->memberships()
            ->approved()
            ->with('user:id,name,email')
            ->orderBy('approved_at')
            ->get()
            ->map(fn ($membership): array => [
                'id' => $membership->id,
                'user' => [
                    'id' => $membership->user->id,
                    'name' => $membership->user->name,
                    'email' => $membership->user->email,
                ],
                'joined_at' => $membership->approved_at,
                'events' => $events->get($membership->user_id, collect())
                    ->map(fn ($event): array => [
                        'type' => $event->type,
                        'created_at' => $event->created_at,
                        'actor_name' => $event->actor?->name,
                    ])
                    ->all(),
            ])
            ->all();
    }

    /**
     * Update the specified game.
     */
    public function update(UpdateGameRequest $request, Game $game): RedirectResponse
    {
        $validated = $request->validated();

        $game->update([
            'name' => $validated['name'],
            'short_description' => $validated['short_description'] ?? null,
            'full_description' => $validated['full_description'] ?? null,
            'video_links' => array_values($validated['video_links'] ?? []),
        ]);

        if (! empty($validated['cover'])) {
            $game->addMedia($validated['cover'])->toMediaCollection('cover');
        }

        foreach ($validated['gallery'] ?? [] as $image) {
            $game->addMedia($image)->toMediaCollection('gallery');
        }

        return back()->with('success', 'Game updated.');
    }

    /**
     * Update a single inline-editable field (name).
     */
    public function inlineUpdate(InlineUpdateGameRequest $request, Game $game): RedirectResponse
    {
        $game->update($request->validated());

        return back()->with('success', 'Game updated.');
    }

    /**
     * Approve the specified game.
     */
    public function approve(Request $request, Game $game, ApproveGame $approveGame): RedirectResponse
    {
        if (! $approveGame($game, $request->user())) {
            return back()->with('error', 'A cover image is required before approving.');
        }

        return back()->with('success', 'Game approved.');
    }

    /**
     * Reject the specified game.
     */
    public function reject(Game $game, RejectGame $rejectGame): RedirectResponse
    {
        $rejectGame($game);

        return back()->with('success', 'Game rejected.');
    }

    /**
     * Soft delete the specified game.
     */
    public function destroy(Game $game): RedirectResponse
    {
        $game->delete();

        return back();
    }

    /**
     * Soft delete multiple games.
     */
    public function bulkDestroy(BulkDestroyGamesRequest $request): RedirectResponse
    {
        DB::transaction(fn (): int => Game::whereIn('id', $request->validated('ids'))->delete());

        return back();
    }

    /**
     * Approve multiple games (skips any without a cover image).
     */
    public function bulkApprove(BulkApproveGamesRequest $request, ApproveGame $approveGame): RedirectResponse
    {
        $approver = $request->user();

        $count = DB::transaction(function () use ($request, $approveGame, $approver): int {
            $approved = 0;

            foreach (Game::whereIn('id', $request->validated('ids'))->get() as $game) {
                if ($approveGame($game, $approver)) {
                    $approved++;
                }
            }

            return $approved;
        });

        return back()->with('success', "Approved {$count} game(s).");
    }

    /**
     * Reject multiple games.
     */
    public function bulkReject(BulkRejectGamesRequest $request): RedirectResponse
    {
        $count = DB::transaction(
            fn (): int => Game::whereIn('id', $request->validated('ids'))
                ->update([
                    'status' => GameStatus::Rejected,
                    'approved_by' => null,
                    'approved_at' => null,
                ])
        );

        return back()->with('success', "Rejected {$count} game(s).");
    }

    /**
     * Restore a single soft-deleted game.
     */
    public function restore(int $id): RedirectResponse
    {
        Game::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Game restored.');
    }

    /**
     * Restore multiple soft-deleted games.
     */
    public function bulkRestore(BulkRestoreGamesRequest $request): RedirectResponse
    {
        $count = DB::transaction(
            fn (): int => Game::onlyTrashed()
                ->whereIn('id', $request->validated('ids'))
                ->restore()
        );

        return back()->with(
            'success',
            $count === 1 ? 'Game restored.' : "Restored {$count} games."
        );
    }

    /**
     * Permanently delete a single game and its media.
     */
    public function forceDestroy(int $id): RedirectResponse
    {
        Game::onlyTrashed()->findOrFail($id)->forceDelete();

        return back()->with('success', 'Game permanently deleted.');
    }

    /**
     * Permanently delete multiple games and their media.
     */
    public function bulkForceDestroy(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer',
        ]);

        $games = Game::onlyTrashed()->whereIn('id', $validated['ids'])->get();

        foreach ($games as $game) {
            $game->forceDelete();
        }

        return back()->with('success', "Permanently deleted {$games->count()} games.");
    }
}
