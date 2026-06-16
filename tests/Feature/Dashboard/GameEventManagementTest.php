<?php

use App\Enums\GameEventStatus;
use App\Mail\GameEventInvitation;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameMembership;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);

    $this->creator = User::factory()->create();
    $this->game = Game::factory()->approved()->create(['created_by' => $this->creator->id]);
});

function eventPayload(array $overrides = []): array
{
    return array_merge([
        'title' => 'Turniej VR',
        'description' => 'Wspólna gra wieczorem.',
        'starts_at' => now()->addWeek()->format('Y-m-d H:i:s'),
        'ends_at' => null,
        'max_attendees' => 20,
        'status' => 'draft',
    ], $overrides);
}

it('shows the events index to the game creator', function () {
    $this->actingAs($this->creator)
        ->get(route('dashboard.games.events.index', $this->game))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard/Games/Events/Index')
            ->where('game.slug', $this->game->slug)
        );
});

it('forbids a stranger from the events index', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard.games.events.index', $this->game))
        ->assertForbidden();
});

it('creates a draft event without sending invitations', function () {
    Mail::fake();

    $this->actingAs($this->creator)
        ->post(route('dashboard.games.events.store', $this->game), eventPayload())
        ->assertRedirect(route('dashboard.games.events.index', $this->game))
        ->assertSessionHas('success');

    expect(GameEvent::query()
        ->where('game_id', $this->game->id)
        ->where('status', GameEventStatus::Draft)
        ->exists())->toBeTrue();

    Mail::assertNothingSent();
});

it('publishes an event and invites approved members', function () {
    Mail::fake();

    $member = User::factory()->create();
    GameMembership::factory()->for($this->game)->for($member)->approved()->create();

    $this->actingAs($this->creator)
        ->post(route('dashboard.games.events.store', $this->game), eventPayload(['status' => 'published']))
        ->assertRedirect();

    Mail::assertSent(GameEventInvitation::class, fn (GameEventInvitation $mail) => $mail->hasTo($member->email));
});

it('validates the event payload', function () {
    $this->actingAs($this->creator)
        ->from(route('dashboard.games.events.create', $this->game))
        ->post(route('dashboard.games.events.store', $this->game), eventPayload([
            'title' => '',
            'starts_at' => now()->subDay()->format('Y-m-d H:i:s'),
        ]))
        ->assertSessionHasErrors(['title', 'starts_at']);
});

it('updates an existing event', function () {
    $event = GameEvent::factory()->for($this->game)->draft()->create();

    $this->actingAs($this->creator)
        ->put(route('dashboard.games.events.update', [$this->game, $event]), eventPayload([
            'title' => 'Nowy tytuł',
            'status' => 'draft',
        ]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($event->refresh()->title)->toBe('Nowy tytuł');
});

it('cancels and soft deletes an event', function () {
    Mail::fake();

    $event = GameEvent::factory()->for($this->game)->published()->create();

    $this->actingAs($this->creator)
        ->delete(route('dashboard.games.events.destroy', [$this->game, $event]))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(GameEvent::find($event->id))->toBeNull()
        ->and(GameEvent::withTrashed()->find($event->id)->status)->toBe(GameEventStatus::Cancelled);
});

it('returns 404 when the event belongs to a different game', function () {
    $otherGame = Game::factory()->approved()->create();
    $event = GameEvent::factory()->for($otherGame)->create();

    $this->actingAs($this->creator)
        ->get(route('dashboard.games.events.show', [$this->game, $event]))
        ->assertNotFound();
});

it('forbids a stranger from creating events', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('dashboard.games.events.store', $this->game), eventPayload())
        ->assertForbidden();
});

it('lets an admin manage events of any game', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($admin)
        ->post(route('dashboard.games.events.store', $this->game), eventPayload())
        ->assertRedirect();
});
