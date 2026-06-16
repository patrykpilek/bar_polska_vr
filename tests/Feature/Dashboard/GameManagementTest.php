<?php

use App\Models\Game;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);

    $this->creator = User::factory()->create();
    $this->game = Game::factory()->approved()->create(['created_by' => $this->creator->id]);
});

it('shows the manage page to the game creator', function () {
    $this->actingAs($this->creator)
        ->get(route('dashboard.games.manage', $this->game))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard/Games/Manage')
            ->where('game.slug', $this->game->slug)
        );
});

it('forbids a stranger from the manage page', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard.games.manage', $this->game))
        ->assertForbidden();
});

it('lets the creator update the game info', function () {
    $this->actingAs($this->creator)
        ->put(route('dashboard.games.manage.update', $this->game), [
            'name' => 'Beat Saber PL',
            'short_description' => 'Najlepsza gra rytmiczna',
            'full_description' => 'Pełny opis gry.',
            'video_links' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->game->refresh();

    expect($this->game->name)->toBe('Beat Saber PL')
        ->and($this->game->short_description)->toBe('Najlepsza gra rytmiczna')
        ->and($this->game->video_links)->toBe(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
});

it('lets the creator upload a cover image', function () {
    Storage::fake('public');

    $this->actingAs($this->creator)
        ->put(route('dashboard.games.manage.update', $this->game), [
            'name' => $this->game->name,
            'cover' => UploadedFile::fake()->image('cover.jpg'),
        ])
        ->assertRedirect();

    expect($this->game->refresh()->hasMedia('cover'))->toBeTrue();
});

it('validates the game name on update', function () {
    $this->actingAs($this->creator)
        ->put(route('dashboard.games.manage.update', $this->game), [
            'name' => '',
        ])
        ->assertSessionHasErrors('name');
});

it('forbids a stranger from updating the game', function () {
    $this->actingAs(User::factory()->create())
        ->put(route('dashboard.games.manage.update', $this->game), [
            'name' => 'Hacked',
        ])
        ->assertForbidden();

    expect($this->game->refresh()->name)->not->toBe('Hacked');
});

it('lets the creator delete a gallery image', function () {
    Storage::fake('public');

    $media = $this->game
        ->addMedia(UploadedFile::fake()->image('gallery.jpg'))
        ->toMediaCollection('gallery');

    $this->actingAs($this->creator)
        ->delete(route('dashboard.games.media.destroy', [$this->game, $media]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($this->game->refresh()->getMedia('gallery'))->toHaveCount(0);
});

it('returns 404 when the media belongs to a different game', function () {
    Storage::fake('public');

    $otherGame = Game::factory()->approved()->create();
    $media = $otherGame
        ->addMedia(UploadedFile::fake()->image('gallery.jpg'))
        ->toMediaCollection('gallery');

    $this->actingAs($this->creator)
        ->delete(route('dashboard.games.media.destroy', [$this->game, $media]))
        ->assertNotFound();
});

it('lets an admin manage any game', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($admin)
        ->get(route('dashboard.games.manage', $this->game))
        ->assertOk();
});
