<?php

namespace App\Http\Controllers\Pages;

use App\Actions\Games\RecordMembershipEvent;
use App\Actions\Games\RequestGameMembership;
use App\Enums\GameStatus;
use App\Enums\MembershipEventType;
use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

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
    public function destroy(Request $request, Game $game, RecordMembershipEvent $recordEvent): RedirectResponse
    {
        $user = $request->user();
        $membership = $game->memberships()->where('user_id', $user->id)->first();

        if ($membership !== null) {
            $recordEvent($game, $user, MembershipEventType::Left, $user);
            $membership->delete();
        }

        return back()->with('success', 'Opuszczono społeczność.');
    }
}
