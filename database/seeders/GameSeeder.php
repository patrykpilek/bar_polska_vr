<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\User;
use Illuminate\Database\Seeder;

class GameSeeder extends Seeder
{
    /**
     * Seed the games table with sample games and interests.
     */
    public function run(): void
    {
        $creator = User::query()->first() ?? User::factory()->create();
        $pool = User::query()->take(10)->get();

        if ($pool->isEmpty()) {
            $pool = collect([$creator]);
        }

        Game::factory()
            ->count(6)
            ->approved()
            ->withCover()
            ->create(['created_by' => $creator->id])
            ->each(function (Game $game) use ($pool): void {
                $game->interestedUsers()->attach(
                    $pool->random(random_int(1, $pool->count()))->pluck('id')
                );
            });

        Game::factory()->count(3)->pending()->create(['created_by' => $creator->id]);
        Game::factory()->count(2)->rejected()->create(['created_by' => $creator->id]);
    }
}
