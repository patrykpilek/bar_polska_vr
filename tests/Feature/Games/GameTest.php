<?php

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Storage;

it('auto-generates a slug from the name', function () {
    $game = Game::factory()->create(['name' => 'Beat Saber']);

    expect($game->slug)->toBe('beat-saber');
});

it('appends a suffix when the slug already exists', function () {
    Game::factory()->create(['name' => 'Beat Saber']);
    $second = Game::factory()->create(['name' => 'Beat Saber']);

    expect($second->slug)->toBe('beat-saber-2');
});

it('avoids slug collisions with trashed games', function () {
    Game::factory()->create(['name' => 'Beat Saber'])->delete();
    $second = Game::factory()->create(['name' => 'Beat Saber']);

    expect($second->slug)->toBe('beat-saber-2');
});

it('casts status to the GameStatus enum', function () {
    $game = Game::factory()->approved()->create();

    expect($game->status)->toBe(GameStatus::Approved);
});

it('scopes games by status', function () {
    Game::factory()->approved()->create();
    Game::factory()->pending()->create();
    Game::factory()->rejected()->create();

    expect(Game::approved()->count())->toBe(1)
        ->and(Game::pending()->count())->toBe(1)
        ->and(Game::rejected()->count())->toBe(1);
});

it('searches games by name', function () {
    Game::factory()->create(['name' => 'Beat Saber']);
    Game::factory()->create(['name' => 'Pistol Whip']);

    expect(Game::search('beat')->pluck('name')->all())->toBe(['Beat Saber']);
});

it('extracts youtube ids and returns null cover urls without media', function () {
    $game = Game::factory()->create([
        'video_links' => ['https://youtu.be/dQw4w9WgXcQ', 'not-a-video'],
    ]);

    expect($game->video_ids)->toBe(['dQw4w9WgXcQ'])
        ->and($game->cover_url)->toBeNull()
        ->and($game->cover_thumb_url)->toBeNull();
});

it('enforces one interest per user per game', function () {
    $game = Game::factory()->create();
    $user = User::factory()->create();

    $game->interestedUsers()->syncWithoutDetaching([$user->id]);
    $game->interestedUsers()->syncWithoutDetaching([$user->id]);

    expect($game->interestedUsers()->count())->toBe(1);
});

it('rejects duplicate interest at the database level', function () {
    $game = Game::factory()->create();
    $user = User::factory()->create();

    $game->interestedUsers()->attach($user->id);
    $game->interestedUsers()->attach($user->id);
})->throws(QueryException::class);

it('stores a cover image and generates a thumbnail conversion', function () {
    Storage::fake('public');

    $game = Game::factory()->withCover()->create();

    expect($game->getFirstMedia('cover'))->not->toBeNull()
        ->and($game->cover_url)->not->toBeNull()
        ->and($game->cover_thumb_url)->not->toBeNull();
});
