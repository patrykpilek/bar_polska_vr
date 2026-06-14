<?php

use App\Models\Session;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

it('renders the edit page', function () {
    $user = User::factory()->create(['email' => 'target@example.com']);

    $response = $this->get(route('admin.users.edit', $user));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Edit')
        ->where('user.id', $user->id)
        ->where('user.email', 'target@example.com')
    );
});

it('renders the edit page for a soft-deleted user', function () {
    $user = User::factory()->trashed()->create();

    $response = $this->get(route('admin.users.edit', $user));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Edit')
        ->where('user.id', $user->id)
        ->whereNot('user.deleted_at', null)
    );
});

it('includes the most recent session activity', function () {
    $this->freezeTime();

    $user = User::factory()->create();

    Session::forceCreate([
        'id' => Str::random(40),
        'user_id' => $user->id,
        'payload' => '',
        'last_activity' => now()->subMinutes(5)->getTimestamp(),
    ]);

    $expected = Carbon::createFromTimestamp(now()->subMinutes(5)->getTimestamp());

    $response = $this->get(route('admin.users.edit', $user));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('user.last_activity_at', $expected->toJSON())
    );
});

it('updates the user name and email', function () {
    $user = User::factory()->create();

    $response = $this->put(route('admin.users.update', $user), [
        'name' => 'Updated Name',
        'email' => 'updated@example.com',
        'role' => 'user',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User updated.');

    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'name' => 'Updated Name',
        'email' => 'updated@example.com',
    ]);
});

it('validates the profile fields', function () {
    $other = User::factory()->create(['email' => 'taken@example.com']);
    $user = User::factory()->create();

    $response = $this->put(route('admin.users.update', $user), [
        'name' => '',
        'email' => $other->email,
    ]);

    $response->assertSessionHasErrors(['name', 'email']);
});

it('updates a soft-deleted user', function () {
    $user = User::factory()->trashed()->create();

    $response = $this->put(route('admin.users.update', $user), [
        'name' => 'Trashed Update',
        'email' => $user->email,
        'role' => 'user',
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'name' => 'Trashed Update',
    ]);
});

it('verifies an unverified user email', function () {
    $this->freezeTime();

    $user = User::factory()->unverified()->create();

    $response = $this->post(route('admin.users.verify-email', $user));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Email verified.');

    expect($user->refresh()->email_verified_at->toDateTimeString())
        ->toBe(now()->toDateTimeString());
});

it('keeps the original timestamp when verifying an already verified email', function () {
    $verifiedAt = now()->subDays(3);
    $user = User::factory()->create(['email_verified_at' => $verifiedAt]);

    $response = $this->post(route('admin.users.verify-email', $user));

    $response->assertRedirect();
    $response->assertSessionMissing('success');

    expect($user->refresh()->email_verified_at->toDateTimeString())
        ->toBe($verifiedAt->toDateTimeString());
});

it('removes email verification', function () {
    $user = User::factory()->create();

    $response = $this->delete(route('admin.users.unverify-email', $user));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Email verification removed.');

    expect($user->refresh()->email_verified_at)->toBeNull();
});

it('blocks unverifying your own email', function () {
    $response = $this->delete(route('admin.users.unverify-email', $this->admin));

    $response->assertRedirect();
    $response->assertSessionHas('error', 'You cannot unverify your own email.');

    expect($this->admin->refresh()->email_verified_at)->not->toBeNull();
});

it('resets two-factor authentication', function () {
    $user = User::factory()->create();
    $user->forceFill([
        'two_factor_secret' => 'secret',
        'two_factor_recovery_codes' => 'codes',
        'two_factor_confirmed_at' => now(),
    ])->save();

    $response = $this->delete(route('admin.users.reset-two-factor', $user));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Two-factor authentication reset.');

    $user->refresh();

    expect($user->two_factor_secret)->toBeNull()
        ->and($user->two_factor_recovery_codes)->toBeNull()
        ->and($user->two_factor_confirmed_at)->toBeNull();
});

it('redirects guests to login', function (string $method, string $routeName) {
    auth()->logout();

    $user = User::factory()->create();

    $this->{$method}(route($routeName, $user))
        ->assertRedirect(route('login'));
})->with([
    'verify email' => ['post', 'admin.users.verify-email'],
    'unverify email' => ['delete', 'admin.users.unverify-email'],
    'reset two-factor' => ['delete', 'admin.users.reset-two-factor'],
]);
