<?php

use App\Models\User;

test('login records the last login timestamp', function () {
    $this->freezeTime();

    $user = User::factory()->create(['updated_at' => now()->subDays(3)]);

    expect($user->last_login_at)->toBeNull();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();

    $user->refresh();

    expect($user->last_login_at->toDateTimeString())->toBe(now()->toDateTimeString())
        ->and($user->updated_at->toDateTimeString())->toBe(now()->subDays(3)->toDateTimeString());
});

test('failed login does not record a last login timestamp', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();

    expect($user->refresh()->last_login_at)->toBeNull();
});
