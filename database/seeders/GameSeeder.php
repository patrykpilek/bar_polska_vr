<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\User;
use Illuminate\Database\Seeder;

class GameSeeder extends Seeder
{
    /**
     * Seed the games table with sample games.
     */
    public function run(): void
    {
        $creator = User::query()->first() ?? User::factory()->create();

        Game::factory()
            ->count(6)
            ->approved()
            ->withCover()
            ->create(['created_by' => $creator->id]);

        Game::factory()->count(3)->pending()->create(['created_by' => $creator->id]);
        Game::factory()->count(2)->rejected()->create(['created_by' => $creator->id]);
    }
}
