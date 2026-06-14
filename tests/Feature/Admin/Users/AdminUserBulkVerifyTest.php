<?php

use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

it('verifies multiple selected unverified users', function () {
    $users = User::factory()->count(3)->unverified()->create();

    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => $users->pluck('id')->all(),
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Verified 3 users.');

    $users->each(function (User $user) {
        expect($user->fresh()->email_verified_at)->not->toBeNull();
    });
});

it('skips users that are already verified', function () {
    $verifiedAt = now()->subYear()->startOfSecond();
    $verified = User::factory()->create(['email_verified_at' => $verifiedAt]);
    $unverified = User::factory()->unverified()->create();

    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => [$verified->id, $unverified->id],
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Verified 1 users.');

    expect($verified->fresh()->email_verified_at->startOfSecond())
        ->toEqual($verifiedAt);
    expect($unverified->fresh()->email_verified_at)->not->toBeNull();
});

it('does not verify users that were not selected', function () {
    $selected = User::factory()->unverified()->create();
    $notSelected = User::factory()->unverified()->create();

    $this->post(route('admin.users.bulk-verify'), [
        'ids' => [$selected->id],
    ]);

    expect($selected->fresh()->email_verified_at)->not->toBeNull();
    expect($notSelected->fresh()->email_verified_at)->toBeNull();
});

it('fails validation when ids are missing', function () {
    $response = $this->post(route('admin.users.bulk-verify'), []);

    $response->assertSessionHasErrors('ids');
});

it('fails validation when ids is not an array', function () {
    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => 'not-an-array',
    ]);

    $response->assertSessionHasErrors('ids');
});

it('fails validation when an id does not exist', function () {
    $user = User::factory()->unverified()->create();

    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => [$user->id, 999999],
    ]);

    $response->assertSessionHasErrors('ids.1');
    expect($user->fresh()->email_verified_at)->toBeNull();
});

it('redirects guests to the login page', function () {
    auth()->logout();

    $user = User::factory()->unverified()->create();

    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => [$user->id],
    ]);

    $response->assertRedirect(route('login'));
    expect($user->fresh()->email_verified_at)->toBeNull();
});

it('blocks unverified admins from bulk verifying', function () {
    $this->actingAs(User::factory()->unverified()->create());

    $user = User::factory()->unverified()->create();

    $response = $this->post(route('admin.users.bulk-verify'), [
        'ids' => [$user->id],
    ]);

    $response->assertRedirect(route('verification.notice'));
    expect($user->fresh()->email_verified_at)->toBeNull();
});
