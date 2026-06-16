<?php

use App\Enums\RsvpResponse;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

function makeRsvp(array $eventOverrides = [], array $rsvpOverrides = []): GameEventRsvp
{
    $event = GameEvent::factory()->published()->create($eventOverrides);

    return GameEventRsvp::factory()
        ->for($event, 'event')
        ->pending()
        ->create($rsvpOverrides);
}

it('records a yes response from the email link', function () {
    $rsvp = makeRsvp();

    $this->get(route('events.rsvp', ['token' => $rsvp->token, 'response' => 'yes']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Events/Rsvp')
            ->where('state', 'valid')
            ->where('response', 'yes')
        );

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::Yes)
        ->and($rsvp->responded_at)->not->toBeNull();
});

it('records a no response from the email link', function () {
    $rsvp = makeRsvp();

    $this->get(route('events.rsvp', ['token' => $rsvp->token, 'response' => 'no']));

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::No);
});

it('shows the page without recording when no response is given', function () {
    $rsvp = makeRsvp();

    $this->get(route('events.rsvp', ['token' => $rsvp->token]))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'valid'));

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::Pending);
});

it('lets the invitee change their response via post', function () {
    $rsvp = makeRsvp(rsvpOverrides: ['response' => RsvpResponse::Yes]);

    $this->post(route('events.rsvp.update', ['token' => $rsvp->token]), ['response' => 'no'])
        ->assertRedirect();

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::No);
});

it('shows an invalid state for an unknown token', function () {
    $this->get(route('events.rsvp', ['token' => 'does-not-exist']))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'invalid'));
});

it('does not record a response for an expired token', function () {
    $rsvp = makeRsvp(eventOverrides: ['starts_at' => now()->subDay()]);

    $this->get(route('events.rsvp', ['token' => $rsvp->token, 'response' => 'yes']))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'expired'));

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::Pending);
});

it('does not record a response for a cancelled event', function () {
    $event = GameEvent::factory()->cancelled()->create();
    $rsvp = GameEventRsvp::factory()->for($event, 'event')->pending()->create();

    $this->get(route('events.rsvp', ['token' => $rsvp->token, 'response' => 'yes']))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'cancelled'));

    expect($rsvp->refresh()->response)->toBe(RsvpResponse::Pending);
});

it('rejects an invalid response value on post', function () {
    $rsvp = makeRsvp();

    $this->post(route('events.rsvp.update', ['token' => $rsvp->token]), ['response' => 'maybe'])
        ->assertSessionHasErrors('response');
});
