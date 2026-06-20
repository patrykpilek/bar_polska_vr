<?php

use App\Enums\RsvpResponse;
use App\Jobs\SendMemberEventInvitations;
use App\Mail\MemberEventInvitations;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    Mail::fake();

    $this->game = Game::factory()->approved()->create();
    $this->member = User::factory()->create();
});

it('creates a pending rsvp for each upcoming published event with token expiry at start', function () {
    $events = GameEvent::factory()->for($this->game)->published()->count(2)->create();

    (new SendMemberEventInvitations($this->game, $this->member))->handle();

    foreach ($events as $event) {
        $rsvp = GameEventRsvp::query()
            ->where('game_event_id', $event->id)
            ->where('user_id', $this->member->id)
            ->first();

        expect($rsvp)->not->toBeNull()
            ->and($rsvp->response)->toBe(RsvpResponse::Pending)
            ->and($rsvp->token)->not->toBeEmpty()
            ->and($rsvp->token_expires_at->equalTo($event->starts_at))->toBeTrue()
            ->and($rsvp->invitation_sent_at)->not->toBeNull();
    }
});

it('sends exactly one combined digest email covering all upcoming events', function () {
    $events = GameEvent::factory()->for($this->game)->published()->count(3)->create();

    (new SendMemberEventInvitations($this->game, $this->member))->handle();

    Mail::assertSentCount(1);
    Mail::assertSent(MemberEventInvitations::class, function (MemberEventInvitations $mail) use ($events): bool {
        return $mail->hasTo($this->member->email)
            && $mail->rsvps->pluck('game_event_id')->sort()->values()->all() === $events->pluck('id')->sort()->values()->all();
    });
});

it('does not duplicate or re-email an event the member already has an rsvp for', function () {
    $event = GameEvent::factory()->for($this->game)->published()->create();
    $existing = GameEventRsvp::factory()->for($event, 'event')->for($this->member)->yes()->create();

    (new SendMemberEventInvitations($this->game, $this->member))->handle();

    expect(GameEventRsvp::query()
        ->where('game_event_id', $event->id)
        ->where('user_id', $this->member->id)
        ->count())->toBe(1)
        ->and($existing->refresh()->response)->toBe(RsvpResponse::Yes);

    Mail::assertNothingSent();
});

it('does nothing when the game has no upcoming events', function () {
    (new SendMemberEventInvitations($this->game, $this->member))->handle();

    expect(GameEventRsvp::query()->where('user_id', $this->member->id)->exists())->toBeFalse();

    Mail::assertNothingSent();
});

it('ignores draft and past events', function () {
    GameEvent::factory()->for($this->game)->draft()->create();
    GameEvent::factory()->for($this->game)->published()->past()->create();
    $upcoming = GameEvent::factory()->for($this->game)->published()->create();

    (new SendMemberEventInvitations($this->game, $this->member))->handle();

    expect(GameEventRsvp::query()->where('user_id', $this->member->id)->count())->toBe(1)
        ->and(GameEventRsvp::query()
            ->where('user_id', $this->member->id)
            ->where('game_event_id', $upcoming->id)
            ->exists())->toBeTrue();

    Mail::assertSentCount(1);
});
