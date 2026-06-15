<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\GameGuide;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);
});

function getGuides(Game $game): array
{
    $response = test()->get(route('games.show', $game), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Games/Show',
        'X-Inertia-Partial-Data' => 'guides',
    ]);

    $response->assertSuccessful();

    return $response->json('props.guides');
}

it('returns only published guides on the show page', function () {
    $game = Game::factory()->approved()->create();
    GameGuide::factory()->for($game)->count(2)->create();
    GameGuide::factory()->for($game)->draft()->create();

    expect(getGuides($game))->toHaveCount(2);
});

it('excludes guides scheduled for the future', function () {
    $game = Game::factory()->approved()->create();
    GameGuide::factory()->for($game)->create(['published_at' => now()->addWeek()]);

    expect(getGuides($game))->toBe([]);
});

it('orders published guides newest first', function () {
    $game = Game::factory()->approved()->create();
    $older = GameGuide::factory()->for($game)->create(['published_at' => now()->subMonth()]);
    $newer = GameGuide::factory()->for($game)->create(['published_at' => now()->subDay()]);

    $guides = getGuides($game);

    expect($guides[0]['id'])->toBe($newer->id)
        ->and($guides[1]['id'])->toBe($older->id);
});

it('exposes the guide fields the card needs', function () {
    $author = User::factory()->create(['name' => 'Jan Kowalski']);
    $game = Game::factory()->approved()->create();
    GameGuide::factory()->for($game)->create([
        'title' => 'Getting Started',
        'excerpt' => 'A quick intro.',
        'author_id' => $author->id,
    ]);

    $guide = getGuides($game)[0];

    expect($guide)->toHaveKeys(['id', 'title', 'slug', 'excerpt', 'author', 'published_at'])
        ->and($guide['title'])->toBe('Getting Started')
        ->and($guide['excerpt'])->toBe('A quick intro.')
        ->and($guide['author']['name'])->toBe('Jan Kowalski');
});

it('returns a null author when the author has been removed', function () {
    $game = Game::factory()->approved()->create();
    GameGuide::factory()->for($game)->create(['author_id' => null]);

    expect(getGuides($game)[0]['author'])->toBeNull();
});
