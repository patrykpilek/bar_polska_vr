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
 * Load the dashboard games page, requesting the given deferred props via a partial reload.
 *
 * @param  list<string>  $only
 */
function loadDashboardGames(TestCase $test, User $user, array $only): TestResponse
{
    $version = (string) app(HandleInertiaRequests::class)->version(request());

    return $test
        ->actingAs($user)
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $version,
            'X-Inertia-Partial-Component' => 'Dashboard/Games/Index',
            'X-Inertia-Partial-Data' => implode(',', $only),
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

it('lists the communities the user is an approved member of', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    loadDashboardGames($this, $user, ['memberGames', 'pendingGames'])
        ->assertJsonCount(1, 'props.memberGames')
        ->assertJsonPath('props.memberGames.0.id', $game->id)
        ->assertJsonPath('props.memberGames.0.slug', $game->slug)
        ->assertJsonCount(0, 'props.pendingGames');
});

it('includes the member upcoming events with their personal rsvp token', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->approved()->create();

    $event = GameEvent::factory()->for($game)->published()->create();
    $rsvp = GameEventRsvp::factory()->for($event, 'event')->for($user)->yes()->create();

    loadDashboardGames($this, $user, ['memberGames', 'pendingGames'])
        ->assertJsonCount(1, 'props.memberGames.0.upcoming_events')
        ->assertJsonPath('props.memberGames.0.upcoming_events.0.id', $event->id)
        ->assertJsonPath('props.memberGames.0.upcoming_events.0.token', $rsvp->token)
        ->assertJsonPath('props.memberGames.0.upcoming_events.0.response', 'yes');
});

it('lists the communities the user has a pending request for', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create();
    GameMembership::factory()->for($game)->for($user)->pending()->create();

    loadDashboardGames($this, $user, ['memberGames', 'pendingGames'])
        ->assertJsonCount(1, 'props.pendingGames')
        ->assertJsonPath('props.pendingGames.0.id', $game->id)
        ->assertJsonCount(0, 'props.memberGames');
});

it('lists approved games the user moderates with member and pending counts', function () {
    $user = User::factory()->create();
    $game = Game::factory()->approved()->create(['created_by' => $user->id]);
    GameMembership::factory()->for($game)->approved()->count(2)->create();
    GameMembership::factory()->for($game)->pending()->create();

    loadDashboardGames($this, $user, ['moderatedGames'])
        ->assertJsonCount(1, 'props.moderatedGames')
        ->assertJsonPath('props.moderatedGames.0.id', $game->id)
        ->assertJsonPath('props.moderatedGames.0.members_count', 2)
        ->assertJsonPath('props.moderatedGames.0.pending_count', 1);
});

it('excludes games created by others from the moderated list', function () {
    $user = User::factory()->create();
    Game::factory()->approved()->create();

    loadDashboardGames($this, $user, ['moderatedGames'])
        ->assertJsonCount(0, 'props.moderatedGames');
});

it('excludes unapproved games from the moderated list', function () {
    $user = User::factory()->create();
    Game::factory()->pending()->create(['created_by' => $user->id]);

    loadDashboardGames($this, $user, ['moderatedGames'])
        ->assertJsonCount(0, 'props.moderatedGames');
});
