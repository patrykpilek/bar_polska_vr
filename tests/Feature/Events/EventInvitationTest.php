<?php

use App\Actions\Games\CancelGameEvent;
use App\Actions\Games\UpdateGameEvent;
use App\Jobs\SendEventInvitations;
use App\Mail\GameEventCancelled;
use App\Mail\GameEventInvitation;
use App\Mail\GameEventUpdated;
use App\Models\Game;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\GameMembership;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    $this->game = Game::factory()->approved()->create();
    $this->event = GameEvent::factory()->for($this->game)->published()->create();
});

it('invites only approved members', function () {
    Mail::fake();

    $member = User::factory()->create();
    GameMembership::factory()->for($this->game)->for($member)->approved()->create();

    $pending = User::factory()->create();
    GameMembership::factory()->for($this->game)->for($pending)->pending()->create();

    User::factory()->create(); // unrelated user

    (new SendEventInvitations($this->event))->handle();

    Mail::assertSent(GameEventInvitation::class, 1);
    Mail::assertSent(GameEventInvitation::class, fn (GameEventInvitation $mail) => $mail->hasTo($member->email));

    expect(GameEventRsvp::query()
        ->where('game_event_id', $this->event->id)
        ->where('user_id', $member->id)
        ->whereNotNull('invitation_sent_at')
        ->exists())->toBeTrue();

    expect(GameEventRsvp::query()
        ->where('game_event_id', $this->event->id)
        ->where('user_id', $pending->id)
        ->exists())->toBeFalse();
});

it('does not send duplicate invitations when run again', function () {
    Mail::fake();

    $member = User::factory()->create();
    GameMembership::factory()->for($this->game)->for($member)->approved()->create();

    (new SendEventInvitations($this->event))->handle();
    (new SendEventInvitations($this->event))->handle();

    Mail::assertSent(GameEventInvitation::class, 1);
});

it('notifies invitees when a published event is updated', function () {
    Mail::fake();

    $rsvp = GameEventRsvp::factory()->for($this->event, 'event')->pending()->create();

    (new UpdateGameEvent)($this->event, [
        'title' => 'Zmieniony tytuł',
        'description' => null,
        'starts_at' => now()->addWeeks(2)->format('Y-m-d H:i:s'),
        'ends_at' => null,
        'max_attendees' => null,
        'status' => 'published',
    ]);

    Mail::assertQueued(GameEventUpdated::class, fn (GameEventUpdated $mail) => $mail->hasTo($rsvp->user->email));
});

it('notifies invitees when a published event is cancelled', function () {
    Mail::fake();

    $rsvp = GameEventRsvp::factory()->for($this->event, 'event')->pending()->create();

    (new CancelGameEvent)($this->event);

    Mail::assertQueued(GameEventCancelled::class, fn (GameEventCancelled $mail) => $mail->hasTo($rsvp->user->email));
});
