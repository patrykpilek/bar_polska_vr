<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\GameGuide;
use App\Models\User;
use Illuminate\Database\Seeder;

class GameGuideSeeder extends Seeder
{
    /**
     * Seed each approved game with a few published guides.
     */
    public function run(): void
    {
        $authors = User::query()->take(10)->get();

        Game::query()->approved()->get()->each(function (Game $game) use ($authors): void {
            GameGuide::factory()
                ->count(random_int(1, 3))
                ->for($game)
                ->state(fn (): array => [
                    'author_id' => $authors->isNotEmpty() ? $authors->random()->id : User::factory(),
                ])
                ->create();
        });
    }
}
