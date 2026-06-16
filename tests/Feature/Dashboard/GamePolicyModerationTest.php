<?php

use App\Models\Game;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Gate;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

it('lets the game creator moderate and manage memberships', function () {
    $creator = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $creator->id]);

    expect(Gate::forUser($creator)->allows('moderate', $game))->toBeTrue()
        ->and(Gate::forUser($creator)->allows('manageMemberships', $game))->toBeTrue();
});

it('forbids an unrelated user from moderating', function () {
    $stranger = User::factory()->create();
    $game = Game::factory()->approved()->create();

    expect(Gate::forUser($stranger)->allows('moderate', $game))->toBeFalse()
        ->and(Gate::forUser($stranger)->allows('manageMemberships', $game))->toBeFalse();
});

it('lets a global moderator manage any game', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');
    $game = Game::factory()->approved()->create();

    expect(Gate::forUser($moderator)->allows('moderate', $game))->toBeTrue()
        ->and(Gate::forUser($moderator)->allows('manageMemberships', $game))->toBeTrue();
});

it('lets an admin manage any game', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $game = Game::factory()->approved()->create();

    expect(Gate::forUser($admin)->allows('moderate', $game))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('manageMemberships', $game))->toBeTrue();
});
