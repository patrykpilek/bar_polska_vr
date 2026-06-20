<?php

namespace App\Http\Controllers\Pages;

use App\Actions\Games\ApproveGameMembership;
use App\Actions\Games\RejectGameMembership;
use App\Actions\Games\RemoveGameMember;
use App\Concerns\PresentsGameCommunity;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameMembership;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class GameMembershipManagementController extends Controller
{
    use PresentsGameCommunity;

    /**
     * Display the community management page for a moderated game.
     */
    public function index(Game $game): Response
    {
        Gate::authorize('manageMemberships', $game);

        return Inertia::render('Dashboard/Games/Members', [
            'game' => [
                'id' => $game->id,
                'name' => $game->name,
                'slug' => $game->slug,
            ],
            'pendingMemberships' => Inertia::defer(fn (): array => $this->pendingMembershipsData($game)),
            'members' => Inertia::defer(fn (): array => $this->membersData($game)),
        ]);
    }

    /**
     * Approve a pending membership request.
     */
    public function approve(Request $request, Game $game, GameMembership $membership, ApproveGameMembership $approveGameMembership): RedirectResponse
    {
        Gate::authorize('manageMemberships', $game);

        abort_unless($membership->game_id === $game->id, 404);

        $approveGameMembership($membership, $request->user());

        return back()->with('success', 'Zaakceptowano nowego członka.');
    }

    /**
     * Reject a pending membership request.
     */
    public function reject(Request $request, Game $game, GameMembership $membership, RejectGameMembership $rejectGameMembership): RedirectResponse
    {
        Gate::authorize('manageMemberships', $game);

        abort_unless($membership->game_id === $game->id, 404);

        $rejectGameMembership($membership, $request->user());

        return back()->with('success', 'Odrzucono prośbę o dołączenie.');
    }

    /**
     * Remove an approved member from the community.
     */
    public function remove(Request $request, Game $game, GameMembership $membership, RemoveGameMember $removeGameMember): RedirectResponse
    {
        Gate::authorize('manageMemberships', $game);

        abort_unless($membership->game_id === $game->id, 404);

        if ($membership->user_id === $game->created_by) {
            return back()->with('error', 'Nie można usunąć założyciela grupy.');
        }

        $removeGameMember($membership, $request->user());

        return back()->with('success', 'Usunięto członka z grupy.');
    }
}
