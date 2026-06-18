<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\GameMembership;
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
 * Load the dashboard games page, requesting the deferred `games` prop via a partial reload.
 */
function loadDashboardGames(TestCase $test, User $user): TestResponse
{
    $version = (string) app(HandleInertiaRequests::class)->version(request());

    return $test
        ->actingAs($user)
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $version,
            'X-Inertia-Partial-Component' => 'Dashboard/Games/Index',
            'X-Inertia-Partial-Data' => 'games',
        ])
        ->get(route('dashboard.games'));
}

it('requires authentication', function () {
    $this->get(route('dashboard.games'))->assertRedirect(route('login'));
});

it('renders the games page for an authenticated user', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard.games'))
        ->assertInertia(fn (Assert $page) => $page->component('Dashboard/Games/Index'));
});

it('lists a community the user is an approved member of as a member', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    loadDashboardGames($this, $user)
        ->assertJsonCount(1, 'props.games')
        ->assertJsonPath('props.games.0.id', $game->id)
        ->assertJsonPath('props.games.0.slug', $game->slug)
        ->assertJsonPath('props.games.0.role', 'member');
});

it('lists a community the user has a pending request for as pending', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->pending()->create();

    loadDashboardGames($this, $user)
        ->assertJsonCount(1, 'props.games')
        ->assertJsonPath('props.games.0.id', $game->id)
        ->assertJsonPath('props.games.0.role', 'pending');
});

it('lists a game the user moderates with member and pending counts, once', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $user->id]);
    GameMembership::factory()->for($game)->for($user)->approved()->create();
    GameMembership::factory()->for($game)->approved()->count(2)->create();
    GameMembership::factory()->for($game)->pending()->create();

    loadDashboardGames($this, $user)
        ->assertJsonCount(1, 'props.games')
        ->assertJsonPath('props.games.0.id', $game->id)
        ->assertJsonPath('props.games.0.role', 'moderator')
        ->assertJsonPath('props.games.0.members_count', 3)
        ->assertJsonPath('props.games.0.pending_count', 1);
});

it('includes the member upcoming events with their personal rsvp token', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    $event = GameEvent::factory()->for($game)->published()->create();
    $rsvp = GameEventRsvp::factory()->for($event, 'event')->for($user)->yes()->create();

    loadDashboardGames($this, $user)
        ->assertJsonCount(1, 'props.games.0.upcoming_events')
        ->assertJsonPath('props.games.0.upcoming_events.0.id', $event->id)
        ->assertJsonPath('props.games.0.upcoming_events.0.token', $rsvp->token)
        ->assertJsonPath('props.games.0.upcoming_events.0.response', 'yes');
});

it('orders moderator games before member games', function () {
    $user = User::factory()->create();

    $memberGame = Game::factory()->approved()->create(['name' => 'Alpha']);
    GameMembership::factory()->for($memberGame)->for($user)->approved()->create();

    $moderatedGame = Game::factory()->approved()->create([
        'name' => 'Zeta',
        'created_by' => $user->id,
    ]);

    loadDashboardGames($this, $user)
        ->assertJsonCount(2, 'props.games')
        ->assertJsonPath('props.games.0.id', $moderatedGame->id)
        ->assertJsonPath('props.games.0.role', 'moderator')
        ->assertJsonPath('props.games.1.id', $memberGame->id)
        ->assertJsonPath('props.games.1.role', 'member');
});

it('excludes games the user has no relationship with', function () {
    $user = User::factory()->create();
    Game::factory()->approved()->create();

    loadDashboardGames($this, $user)
        ->assertJsonCount(0, 'props.games');
});

it('excludes unapproved games the user created', function () {
    $user = User::factory()->create();
    Game::factory()->pending()->create(['created_by' => $user->id]);

    loadDashboardGames($this, $user)
        ->assertJsonCount(0, 'props.games');
});
