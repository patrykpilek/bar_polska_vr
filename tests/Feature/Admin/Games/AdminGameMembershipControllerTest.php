<?php

use App\Enums\MembershipEventType;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\GameMembership;
use App\Models\GameMembershipEvent;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->withoutVite();

    $this->seed(RolesAndPermissionsSeeder::class);

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');
});

it('approves a pending membership and logs the event', function () {
    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->pending()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.memberships.approve', [$game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    $membership->refresh();

    expect($membership->status)->toBe(MembershipStatus::Approved)
        ->and($membership->approved_by)->toBe($this->admin->id)
        ->and($membership->approved_at)->not->toBeNull();

    expect(GameMembershipEvent::query()
        ->where('game_id', $game->id)
        ->where('user_id', $membership->user_id)
        ->where('type', MembershipEventType::Approved)
        ->where('actor_id', $this->admin->id)
        ->exists())->toBeTrue();
});

it('rejects a pending membership and logs the event', function () {
    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->pending()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.memberships.reject', [$game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(GameMembership::find($membership->id))->toBeNull();

    expect(GameMembershipEvent::query()
        ->where('game_id', $game->id)
        ->where('user_id', $membership->user_id)
        ->where('type', MembershipEventType::Rejected)
        ->where('actor_id', $this->admin->id)
        ->exists())->toBeTrue();
});

it('removes an approved member and logs the event', function () {
    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->approved()->create();

    $this->actingAs($this->admin)
        ->delete(route('admin.games.memberships.remove', [$game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(GameMembership::find($membership->id))->toBeNull();

    expect(GameMembershipEvent::query()
        ->where('game_id', $game->id)
        ->where('user_id', $membership->user_id)
        ->where('type', MembershipEventType::Removed)
        ->where('actor_id', $this->admin->id)
        ->exists())->toBeTrue();
});

it('does not let an admin remove the game creator', function () {
    $creator = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $creator->id]);
    $membership = GameMembership::factory()->for($game)->approved()->create([
        'user_id' => $creator->id,
    ]);

    $this->actingAs($this->admin)
        ->delete(route('admin.games.memberships.remove', [$game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('error', 'Nie można usunąć założyciela grupy.');

    expect(GameMembership::find($membership->id))->not->toBeNull();

    expect(GameMembershipEvent::query()
        ->where('game_id', $game->id)
        ->where('user_id', $creator->id)
        ->where('type', MembershipEventType::Removed)
        ->exists())->toBeFalse();
});

it('returns 404 when the membership belongs to a different game', function () {
    $game = Game::factory()->approved()->create();
    $otherGame = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($otherGame)->pending()->create();

    $this->actingAs($this->admin)
        ->post(route('admin.games.memberships.approve', [$game, $membership]))
        ->assertNotFound();
});

it('forbids a user without the games permission', function (string $name, string $method) {
    $user = User::factory()->create();
    $user->assignRole('user');

    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->create();

    $this->actingAs($user)
        ->call($method, route($name, [$game, $membership]))
        ->assertForbidden();
})->with([
    'approve' => ['admin.games.memberships.approve', 'post'],
    'reject' => ['admin.games.memberships.reject', 'post'],
    'remove' => ['admin.games.memberships.remove', 'delete'],
]);

it('allows a moderator to manage memberships', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');

    $game = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($game)->pending()->create();

    $this->actingAs($moderator)
        ->post(route('admin.games.memberships.approve', [$game, $membership]))
        ->assertRedirect();

    expect($membership->refresh()->status)->toBe(MembershipStatus::Approved);
});
