<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);
});

function getShowEvents(Game $game): array
{
    $response = test()->get(route('games.show', $game), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Games/Show',
        'X-Inertia-Partial-Data' => 'events',
    ]);

    $response->assertSuccessful();

    return $response->json('props.events');
}

it('shows only published upcoming events on the show page', function () {
    $game = Game::factory()->approved()->create();
    GameEvent::factory()->for($game)->published()->count(2)->create();
    GameEvent::factory()->for($game)->draft()->create();
    GameEvent::factory()->for($game)->published()->past()->create();
    GameEvent::factory()->for($game)->cancelled()->create();

    expect(getShowEvents($game))->toHaveCount(2);
});

it('orders upcoming events soonest first', function () {
    $game = Game::factory()->approved()->create();
    $later = GameEvent::factory()->for($game)->published()->create(['starts_at' => now()->addWeek()]);
    $sooner = GameEvent::factory()->for($game)->published()->create(['starts_at' => now()->addDay()]);

    $events = getShowEvents($game);

    expect($events[0]['id'])->toBe($sooner->id)
        ->and($events[1]['id'])->toBe($later->id);
});

it('exposes the event fields the feed needs', function () {
    $game = Game::factory()->approved()->create();
    $creator = User::factory()->create(['name' => 'Event Host']);
    GameEvent::factory()->for($game)->published()->create([
        'title' => 'VR Night',
        'description' => 'Beat Saber tournament',
        'created_by' => $creator->id,
    ]);

    $event = getShowEvents($game)[0];

    expect($event)->toHaveKeys([
        'id', 'title', 'description', 'starts_at', 'created_at', 'author',
    ])
        ->and($event['title'])->toBe('VR Night')
        ->and($event['description'])->toBe('Beat Saber tournament')
        ->and($event['author']['id'])->toBe($creator->id)
        ->and($event['author']['name'])->toBe('Event Host');
});

it('still shows an event whose creator was soft-deleted', function () {
    $game = Game::factory()->approved()->create();
    $creator = User::factory()->create(['name' => 'Gone Host']);
    GameEvent::factory()->for($game)->published()->create(['created_by' => $creator->id]);
    $creator->delete();

    $event = getShowEvents($game)[0];

    expect($event['author']['name'])->toBe('Gone Host');
});

it('returns an empty array when a game has no upcoming events', function () {
    $game = Game::factory()->approved()->create();
    GameEvent::factory()->for($game)->published()->past()->create();

    expect(getShowEvents($game))->toBe([]);
});
