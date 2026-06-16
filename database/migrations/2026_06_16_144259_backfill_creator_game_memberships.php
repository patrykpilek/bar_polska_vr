<?php

use App\Enums\MembershipStatus;
use App\Models\Game;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Ensure every approved game's creator has an approved membership so they
     * are counted and listed as a member (as the game moderator).
     */
    public function up(): void
    {
        Game::query()
            ->approved()
            ->each(function (Game $game): void {
                $game->memberships()->firstOrCreate(
                    ['user_id' => $game->created_by],
                    [
                        'status' => MembershipStatus::Approved,
                        'requested_at' => $game->approved_at ?? $game->created_at,
                        'approved_at' => $game->approved_at ?? $game->created_at,
                        'approved_by' => $game->approved_by,
                    ],
                );
            });
    }

    /**
     * Reverse the migrations.
     *
     * Backfilled creator memberships are intentionally left in place.
     */
    public function down(): void
    {
        //
    }
};
