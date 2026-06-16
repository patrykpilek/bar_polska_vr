<?php

namespace App\Http\Controllers\Public;

use App\Actions\Games\RecordRsvpResponse;
use App\Enums\GameEventStatus;
use App\Enums\RsvpResponse;
use App\Http\Controllers\Controller;
use App\Models\GameEventRsvp;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RsvpController extends Controller
{
    /**
     * Display the standalone RSVP confirmation page and optionally record a
     * response passed via the email link query string.
     */
    public function show(Request $request, string $token, RecordRsvpResponse $recordRsvpResponse): Response
    {
        $rsvp = $this->findRsvp($token);

        if ($rsvp === null) {
            return $this->render('invalid');
        }

        $state = $this->resolveState($rsvp);

        if ($state === 'valid') {
            $response = $this->responseFromRequest($request);

            if ($response !== null) {
                $recordRsvpResponse($rsvp, $response);
                $rsvp->refresh();
            }
        }

        return $this->render($state, $rsvp);
    }

    /**
     * Record an RSVP response submitted from the page or dashboard.
     */
    public function update(Request $request, string $token, RecordRsvpResponse $recordRsvpResponse): RedirectResponse
    {
        $validated = $request->validate([
            'response' => ['required', Rule::in([RsvpResponse::Yes->value, RsvpResponse::No->value])],
        ]);

        $rsvp = $this->findRsvp($token);

        if ($rsvp === null || $this->resolveState($rsvp) !== 'valid') {
            return back()->with('error', 'Nie można już zapisać odpowiedzi na to wydarzenie.');
        }

        $recordRsvpResponse($rsvp, RsvpResponse::from($validated['response']));

        return back()->with('success', 'Zapisaliśmy Twoją odpowiedź.');
    }

    /**
     * Find an RSVP by its token with the event and game eager loaded.
     */
    private function findRsvp(string $token): ?GameEventRsvp
    {
        return GameEventRsvp::query()
            ->where('token', $token)
            ->with('event.game')
            ->first();
    }

    /**
     * Resolve the RSVP page state.
     */
    private function resolveState(GameEventRsvp $rsvp): string
    {
        if ($rsvp->event === null || $rsvp->event->game === null) {
            return 'invalid';
        }

        if ($rsvp->event->status === GameEventStatus::Cancelled) {
            return 'cancelled';
        }

        if ($rsvp->isExpired()) {
            return 'expired';
        }

        return 'valid';
    }

    /**
     * Read a valid yes/no response from the request query, if present.
     */
    private function responseFromRequest(Request $request): ?RsvpResponse
    {
        $value = $request->query('response');

        return in_array($value, [RsvpResponse::Yes->value, RsvpResponse::No->value], true)
            ? RsvpResponse::from($value)
            : null;
    }

    /**
     * Render the standalone RSVP page.
     */
    private function render(string $state, ?GameEventRsvp $rsvp = null): Response
    {
        return Inertia::render('Events/Rsvp', [
            'state' => $state,
            'token' => $rsvp?->token,
            'response' => $rsvp?->response,
            'event' => $rsvp?->event === null ? null : [
                'title' => $rsvp->event->title,
                'description' => $rsvp->event->description,
                'starts_at' => $rsvp->event->starts_at,
                'game_name' => $rsvp->event->game?->name,
            ],
        ]);
    }
}
