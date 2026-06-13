<?php

use App\Actions\Admin\ForceLogoutUser;
use App\Models\Session;
use App\Models\User;
use Illuminate\Support\Str;

function seedSession(User $user, string $id): Session
{
    return Session::forceCreate([
        'id' => $id,
        'user_id' => $user->id,
        'payload' => '',
        'last_activity' => now()->getTimestamp(),
    ]);
}

it('terminates every session except the protected one', function () {
    $user = User::factory()->create();
    seedSession($user, 'current');
    seedSession($user, Str::random(40));
    seedSession($user, Str::random(40));

    $count = app(ForceLogoutUser::class)($user, 'current');

    expect($count)->toBe(2);
    $this->assertDatabaseHas('sessions', ['id' => 'current']);
    expect(Session::where('user_id', $user->id)->count())->toBe(1);
});

it('terminates all sessions when the protected id is not among them', function () {
    $user = User::factory()->create();
    seedSession($user, Str::random(40));
    seedSession($user, Str::random(40));

    $count = app(ForceLogoutUser::class)($user, 'some-other-session');

    expect($count)->toBe(2);
    expect(Session::where('user_id', $user->id)->count())->toBe(0);
});

it('does not touch sessions belonging to other users', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();
    seedSession($user, Str::random(40));
    seedSession($other, 'other-user-session');

    app(ForceLogoutUser::class)($user, 'current');

    $this->assertDatabaseHas('sessions', ['id' => 'other-user-session']);
});
