<?php

namespace App\Http\Controllers\Pages;

use App\Actions\Games\ApproveGameMembership;
use App\Actions\Games\RequestGameMembership;
use App\Enums\GameStatus;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameMembership;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GameMembershipController extends Controller
{
    /**
     * Request to join the game's community.
     */
    public function store(Request $request, Game $game, RequestGameMembership $requestGameMembership): RedirectResponse
    {
        abort_unless($game->status === GameStatus::Approved, 404);

        $requestGameMembership($game, $request->user());

        return back()->with('success', 'Wysłano prośbę o dołączenie.');
    }

    /**
     * Leave the community or cancel a pending request.
     */
    public function destroy(Request $request, Game $game): RedirectResponse
    {
        $game->memberships()
            ->where('user_id', $request->user()->id)
            ->delete();

        return back()->with('success', 'Opuszczono społeczność.');
    }

    /**
     * Approve a pending membership request (moderators only).
     */
    public function approve(Request $request, Game $game, GameMembership $membership, ApproveGameMembership $approveGameMembership): RedirectResponse
    {
        Gate::authorize('approveMembership', $game);

        abort_unless($membership->game_id === $game->id, 404);

        $approveGameMembership($membership, $request->user());

        return back()->with('success', 'Zaakceptowano nowego członka.');
    }
}
