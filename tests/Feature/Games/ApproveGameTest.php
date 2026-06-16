<?php

use App\Actions\Games\ApproveGame;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

it('adds the creator as an approved member when approving a game', function () {
    Storage::fake('public');
    $game = Game::factory()->pending()->withCover()->create();
    $approver = User::factory()->create();

    $approved = app(ApproveGame::class)($game, $approver);

    expect($approved)->toBeTrue();

    $membership = $game->memberships()->where('user_id', $game->created_by)->first();

    expect($membership)->not->toBeNull()
        ->and($membership->status)->toBe(MembershipStatus::Approved)
        ->and($membership->approved_by)->toBe($approver->id)
        ->and($game->members()->count())->toBe(1);
});

it('does not duplicate the creator membership when re-approving', function () {
    Storage::fake('public');
    $game = Game::factory()->pending()->withCover()->create();
    $approver = User::factory()->create();

    app(ApproveGame::class)($game, $approver);
    app(ApproveGame::class)($game, $approver);

    expect($game->memberships()->where('user_id', $game->created_by)->count())->toBe(1);
});

it('does not add the creator membership when approval fails for a missing cover', function () {
    $game = Game::factory()->pending()->create();
    $approver = User::factory()->create();

    $approved = app(ApproveGame::class)($game, $approver);

    expect($approved)->toBeFalse()
        ->and($game->memberships()->count())->toBe(0);
});

it('backfills creator memberships for already-approved games', function () {
    // factory()->approved() bypasses the action, leaving no creator membership.
    $game = Game::factory()->approved()->create();

    expect($game->memberships()->count())->toBe(0);

    $migration = require database_path('migrations/2026_06_16_144259_backfill_creator_game_memberships.php');
    $migration->up();

    $membership = $game->memberships()->where('user_id', $game->created_by)->first();

    expect($membership)->not->toBeNull()
        ->and($membership->status)->toBe(MembershipStatus::Approved);
});
