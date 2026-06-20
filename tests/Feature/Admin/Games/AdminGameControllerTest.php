<?php

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    // Stub Vite so page-render assertions don't depend on a built frontend;
    // these tests verify the controller's Inertia contract, not the assets.
    $this->withoutVite();

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');
});

it('lists games for an admin', function () {
    Game::factory()->count(3)->create();

    $this->actingAs($this->admin)
        ->get(route('admin.games.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Games/Index')
            ->has('games.data', 3)
            ->has('games.data.0.members_count')
        );
});

it('creates an approved game with a cover', function () {
    Storage::fake('public');

    $this->actingAs($this->admin)
        ->post(route('admin.games.store'), [
            'name' => 'Beat Saber',
            'cover' => UploadedFile::fake()->image('cover.jpg'),
        ])
        ->assertRedirect();

    $game = Game::first();

    expect($game->status)->toBe(GameStatus::Approved)
        ->and($game->hasMedia('cover'))->toBeTrue();
});

it('requires a cover when creating a game', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.games.store'), ['name' => 'No Cover'])
        ->assertSessionHasErrors('cover');
});

it('does not approve a game without a cover', function () {
    $game = Game::factory()->pending()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.approve', $game))
        ->assertRedirect();

    expect($game->refresh()->status)->toBe(GameStatus::Pending);
});

it('approves a game that has a cover', function () {
    Storage::fake('public');
    $game = Game::factory()->pending()->withCover()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.approve', $game))
        ->assertRedirect();

    expect($game->refresh()->status)->toBe(GameStatus::Approved)
        ->and($game->approved_by)->toBe($this->admin->id);
});

it('rejects a game', function () {
    $game = Game::factory()->approved()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.reject', $game))
        ->assertRedirect();

    expect($game->refresh()->status)->toBe(GameStatus::Rejected);
});

it('bulk approves only games that have covers', function () {
    Storage::fake('public');
    $withCover = Game::factory()->pending()->withCover()->create();
    $withoutCover = Game::factory()->pending()->create();

    $this->actingAs($this->admin)
        ->patch(route('admin.games.bulk-approve'), ['ids' => [$withCover->id, $withoutCover->id]])
        ->assertRedirect();

    expect($withCover->refresh()->status)->toBe(GameStatus::Approved)
        ->and($withoutCover->refresh()->status)->toBe(GameStatus::Pending);
});

it('bulk rejects games', function () {
    $games = Game::factory()->count(2)->approved()->create();

    $this->actingAs($this->admin)
        ->patch(route('admin.games.bulk-reject'), ['ids' => $games->pluck('id')->all()])
        ->assertRedirect();

    expect(Game::where('status', GameStatus::Rejected)->count())->toBe(2);
});

it('bulk soft deletes games', function () {
    $games = Game::factory()->count(2)->create();

    $this->actingAs($this->admin)
        ->delete(route('admin.games.bulk-destroy'), ['ids' => $games->pluck('id')->all()])
        ->assertRedirect();

    expect(Game::count())->toBe(0)
        ->and(Game::withTrashed()->count())->toBe(2);
});

it('soft deletes, restores and force deletes a game', function () {
    $game = Game::factory()->create();

    $this->actingAs($this->admin)
        ->delete(route('admin.games.destroy', $game))
        ->assertRedirect();
    $this->assertSoftDeleted($game);

    $this->actingAs($this->admin)
        ->post(route('admin.games.restore', $game->id))
        ->assertRedirect();
    expect(Game::find($game->id))->not->toBeNull();

    $game->delete();
    $this->actingAs($this->admin)
        ->delete(route('admin.games.force-destroy', $game->id))
        ->assertRedirect();
    expect(Game::withTrashed()->find($game->id))->toBeNull();
});

it('forbids a regular user from the admin games area', function () {
    $user = User::factory()->create();
    $user->assignRole('user');

    $this->actingAs($user)
        ->get(route('admin.games.index'))
        ->assertForbidden();
});

it('allows a moderator to manage games', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');

    $this->actingAs($moderator)
        ->get(route('admin.games.index'))
        ->assertSuccessful();
});
