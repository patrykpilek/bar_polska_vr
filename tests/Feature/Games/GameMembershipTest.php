<?php

use App\Enums\MembershipEventType;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\GameMembership;
use App\Models\GameMembershipEvent;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);
});

it('lets an authenticated user request to join a game community', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();

    $this->actingAs($user)
        ->post(route('games.membership.store', $game))
        ->assertRedirect();

    $membership = $game->memberships()->first();

    expect($membership)->not->toBeNull()
        ->and($membership->user_id)->toBe($user->id)
        ->and($membership->status)->toBe(MembershipStatus::Pending);
});

it('does not duplicate a membership request', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();

    $this->actingAs($user)->post(route('games.membership.store', $game));
    $this->actingAs($user)->post(route('games.membership.store', $game));

    expect($game->memberships()->count())->toBe(1);
});

it('requires authentication to request membership', function () {
    $game = Game::factory()->approved()->create();

    $this->post(route('games.membership.store', $game))
        ->assertRedirect(route('login'));
});

it('does not allow joining a non-approved game', function () {
    $user = User::factory()->create();
    $game = Game::factory()->pending()->create();

    $this->actingAs($user)
        ->post(route('games.membership.store', $game))
        ->assertNotFound();
});

it('lets a user leave or cancel their membership', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->create();

    $this->actingAs($user)
        ->delete(route('games.membership.destroy', $game))
        ->assertRedirect();

    expect($game->memberships()->count())->toBe(0);

    expect(GameMembershipEvent::query()
        ->where('game_id', $game->id)
        ->where('user_id', $user->id)
        ->where('type', MembershipEventType::Left)
        ->exists())->toBeTrue();
});

it('reports the membership status on the show page', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    $this->actingAs($user)
        ->get(route('games.show', $game))
        ->assertInertia(fn (Assert $page) => $page
            ->where('membership.status', 'member')
            ->where('game.members_count', 1)
        );
});

it('reports a pending status on the show page', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->pending()->create();

    $this->actingAs($user)
        ->get(route('games.show', $game))
        ->assertInertia(fn (Assert $page) => $page
            ->where('membership.status', 'pending')
        );
});

it('reports none for a guest viewer', function () {
    $game = Game::factory()->approved()->create();

    $this->get(route('games.show', $game))
        ->assertInertia(fn (Assert $page) => $page
            ->where('membership.status', 'none')
        );
});

it('lets a moderator approve a pending membership', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');

    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->pending()->create();

    $this->actingAs($moderator)
        ->post(route('admin.games.memberships.approve', [$game, $membership]))
        ->assertRedirect();

    $membership->refresh();

    expect($membership->status)->toBe(MembershipStatus::Approved)
        ->and($membership->approved_by)->toBe($moderator->id)
        ->and($membership->approved_at)->not->toBeNull();
});

it('forbids a regular user from approving a membership', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->pending()->create();

    $this->actingAs($user)
        ->post(route('admin.games.memberships.approve', [$game, $membership]))
        ->assertForbidden();
});

it('counts only approved members in the members relation', function () {
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->approved()->count(2)->create();
    GameMembership::factory()->for($game)->pending()->create();

    expect($game->members()->count())->toBe(2);
});
