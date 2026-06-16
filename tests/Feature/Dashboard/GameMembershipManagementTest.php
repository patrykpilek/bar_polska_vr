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

    $this->creator = User::factory()->create();
    $this->game = Game::factory()->approved()->create(['created_by' => $this->creator->id]);
});

it('shows the members page to the game creator', function () {
    $this->actingAs($this->creator)
        ->get(route('dashboard.games.members', $this->game))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard/Games/Members')
            ->where('game.slug', $this->game->slug)
        );
});

it('forbids a stranger from viewing the members page', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard.games.members', $this->game))
        ->assertForbidden();
});

it('lets the creator approve a pending membership', function () {
    $membership = GameMembership::factory()->for($this->game)->pending()->create();

    $this->actingAs($this->creator)
        ->post(route('dashboard.games.memberships.approve', [$this->game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    $membership->refresh();

    expect($membership->status)->toBe(MembershipStatus::Approved)
        ->and($membership->approved_by)->toBe($this->creator->id);

    expect(GameMembershipEvent::query()
        ->where('game_id', $this->game->id)
        ->where('user_id', $membership->user_id)
        ->where('type', MembershipEventType::Approved)
        ->where('actor_id', $this->creator->id)
        ->exists())->toBeTrue();
});

it('lets the creator reject a pending membership', function () {
    $membership = GameMembership::factory()->for($this->game)->pending()->create();

    $this->actingAs($this->creator)
        ->post(route('dashboard.games.memberships.reject', [$this->game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(GameMembership::find($membership->id))->toBeNull();
});

it('lets the creator remove an approved member', function () {
    $membership = GameMembership::factory()->for($this->game)->approved()->create();

    $this->actingAs($this->creator)
        ->delete(route('dashboard.games.memberships.remove', [$this->game, $membership]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(GameMembership::find($membership->id))->toBeNull();

    expect(GameMembershipEvent::query()
        ->where('game_id', $this->game->id)
        ->where('user_id', $membership->user_id)
        ->where('type', MembershipEventType::Removed)
        ->exists())->toBeTrue();
});

it('returns 404 when the membership belongs to a different game', function () {
    $otherGame = Game::factory()->approved()->create();
    $membership = GameMembership::factory()->for($otherGame)->pending()->create();

    $this->actingAs($this->creator)
        ->post(route('dashboard.games.memberships.approve', [$this->game, $membership]))
        ->assertNotFound();
});

it('forbids a stranger from managing memberships', function (string $name, string $method) {
    $membership = GameMembership::factory()->for($this->game)->create();

    $this->actingAs(User::factory()->create())
        ->call($method, route($name, [$this->game, $membership]))
        ->assertForbidden();
})->with([
    'approve' => ['dashboard.games.memberships.approve', 'post'],
    'reject' => ['dashboard.games.memberships.reject', 'post'],
    'remove' => ['dashboard.games.memberships.remove', 'delete'],
]);

it('lets an admin manage memberships of any game', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $membership = GameMembership::factory()->for($this->game)->pending()->create();

    $this->actingAs($admin)
        ->post(route('dashboard.games.memberships.approve', [$this->game, $membership]))
        ->assertRedirect();

    expect($membership->refresh()->status)->toBe(MembershipStatus::Approved);
});
