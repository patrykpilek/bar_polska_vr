<?php

namespace App\Concerns;

use App\Models\Game;

trait PresentsGameCommunity
{
    /**
     * Build the list of pending membership requests for the community view.
     *
     * @return list<array<string, mixed>>
     */
    protected function pendingMembershipsData(Game $game): array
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
    protected function membersData(Game $game): array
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
                'is_creator' => $membership->user_id === $game->created_by,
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
}
