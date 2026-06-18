<?php

use App\Enums\MembershipEventType;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\GameMembership;
use App\Models\GameMembershipEvent;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);
});

/**
 * Load the dashboard overview, requesting the given deferred props via a partial reload.
 *
 * @param  list<string>  $only
 */
function loadDashboard(TestCase $test, User $user, array $only): TestResponse
{
    $version = (string) app(HandleInertiaRequests::class)->version(request());

    return $test
        ->actingAs($user)
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $version,
            'X-Inertia-Partial-Component' => 'dashboard',
            'X-Inertia-Partial-Data' => implode(',', $only),
        ])
        ->get(route('dashboard'));
}

it('requires authentication', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

it('renders the overview for an authenticated user', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('moderatesGames', false));
});

it('flags users who moderate at least one approved game', function () {
    $user = User::factory()->create();
    Game::factory()->approved()->create(['created_by' => $user->id]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('moderatesGames', true));
});

it('lists upcoming events from communities the user is an approved member of', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    $event = GameEvent::factory()->for($game)->published()->create();
    $rsvp = GameEventRsvp::factory()->for($event, 'event')->for($user)->yes()->create();

    loadDashboard($this, $user, ['upcomingEvents'])
        ->assertJsonCount(1, 'props.upcomingEvents')
        ->assertJsonPath('props.upcomingEvents.0.id', $event->id)
        ->assertJsonPath('props.upcomingEvents.0.game_slug', $game->slug)
        ->assertJsonPath('props.upcomingEvents.0.token', $rsvp->token)
        ->assertJsonPath('props.upcomingEvents.0.response', 'yes');
});

it('excludes events from communities the user is not an approved member of', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->pending()->create();

    $event = GameEvent::factory()->for($game)->published()->create();
    GameEventRsvp::factory()->for($event, 'event')->for($user)->create();

    loadDashboard($this, $user, ['upcomingEvents'])
        ->assertJsonCount(0, 'props.upcomingEvents');
});

it('lists the user own recent membership activity newest first', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();

    GameMembershipEvent::factory()->for($game)->for($user)->create([
        'type' => MembershipEventType::Requested,
        'created_at' => now()->subDay(),
    ]);
    GameMembershipEvent::factory()->for($game)->for($user)->create([
        'type' => MembershipEventType::Approved,
        'created_at' => now(),
    ]);

    loadDashboard($this, $user, ['recentActivity'])
        ->assertJsonCount(2, 'props.recentActivity')
        ->assertJsonPath('props.recentActivity.0.type', 'approved')
        ->assertJsonPath('props.recentActivity.0.type_label', MembershipEventType::Approved->label())
        ->assertJsonPath('props.recentActivity.0.game_slug', $game->slug);
});

it('excludes membership activity belonging to other users', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembershipEvent::factory()->for($game)->create();

    loadDashboard($this, $user, ['recentActivity'])
        ->assertJsonCount(0, 'props.recentActivity');
});

it('counts pending requests across the user moderated games', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $user->id]);
    GameMembership::factory()->for($game)->pending()->count(3)->create();
    GameMembership::factory()->for($game)->approved()->create();

    $otherGame = Game::factory()->approved()->create();
    GameMembership::factory()->for($otherGame)->pending()->create();

    loadDashboard($this, $user, ['pendingSummary'])
        ->assertJsonPath('props.pendingSummary.pending_count', 3);
});
