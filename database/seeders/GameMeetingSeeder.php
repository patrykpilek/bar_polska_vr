<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\GameMeeting;
use Illuminate\Database\Seeder;

class GameMeetingSeeder extends Seeder
{
    /**
     * Seed each approved game with a mix of upcoming and past meetings.
     */
    public function run(): void
    {
        Game::query()->approved()->get()->each(function (Game $game): void {
            GameMeeting::factory()
                ->count(random_int(1, 3))
                ->for($game)
                ->create();

            GameMeeting::factory()
                ->count(random_int(0, 2))
                ->for($game)
                ->past()
                ->create();
        });
    }
}
