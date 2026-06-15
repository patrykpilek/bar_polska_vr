<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\GameMeeting;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);
});

function getMeetings(Game $game): array
{
    $response = test()->get(route('games.show', $game), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Games/Show',
        'X-Inertia-Partial-Data' => 'meetings',
    ]);

    $response->assertSuccessful();

    return $response->json('props.meetings');
}

it('returns only upcoming meetings on the show page', function () {
    $game = Game::factory()->approved()->create();
    GameMeeting::factory()->for($game)->count(2)->create();
    GameMeeting::factory()->for($game)->past()->create();

    expect(getMeetings($game))->toHaveCount(2);
});

it('orders upcoming meetings soonest first', function () {
    $game = Game::factory()->approved()->create();
    $later = GameMeeting::factory()->for($game)->create(['starts_at' => now()->addWeek()]);
    $sooner = GameMeeting::factory()->for($game)->create(['starts_at' => now()->addDay()]);

    $meetings = getMeetings($game);

    expect($meetings[0]['id'])->toBe($sooner->id)
        ->and($meetings[1]['id'])->toBe($later->id);
});

it('exposes the meeting fields the card needs', function () {
    $game = Game::factory()->approved()->create();
    GameMeeting::factory()->for($game)->create([
        'title' => 'VR Night',
        'location' => 'VRChat',
        'capacity' => 20,
    ]);

    $meeting = getMeetings($game)[0];

    expect($meeting)->toHaveKeys([
        'id', 'title', 'description', 'starts_at', 'location', 'url', 'capacity',
    ])
        ->and($meeting['title'])->toBe('VR Night')
        ->and($meeting['location'])->toBe('VRChat')
        ->and($meeting['capacity'])->toBe(20);
});

it('returns an empty array when a game has no upcoming meetings', function () {
    $game = Game::factory()->approved()->create();
    GameMeeting::factory()->for($game)->past()->create();

    expect(getMeetings($game))->toBe([]);
});
