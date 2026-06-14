<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

function validUserPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'New User',
        'email' => 'new@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'email_verified' => false,
        'send_password_reset' => false,
    ], $overrides);
}

it('creates a user', function () {
    $response = $this->post(route('admin.users.store'), validUserPayload());

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User created.');

    $this->assertDatabaseHas('users', [
        'name' => 'New User',
        'email' => 'new@example.com',
    ]);

    $user = User::where('email', 'new@example.com')->firstOrFail();

    expect(Hash::check('password', $user->password))->toBeTrue()
        ->and($user->email_verified_at)->toBeNull();
});

it('marks the email as verified when the option is enabled', function () {
    $this->freezeTime();

    $this->post(route('admin.users.store'), validUserPayload([
        'email_verified' => true,
    ]));

    $user = User::where('email', 'new@example.com')->firstOrFail();

    expect($user->email_verified_at->toDateTimeString())
        ->toBe(now()->toDateTimeString());
});

it('fails validation for a duplicate email', function () {
    User::factory()->create(['email' => 'taken@example.com']);

    $response = $this->post(route('admin.users.store'), validUserPayload([
        'email' => 'taken@example.com',
    ]));

    $response->assertSessionHasErrors('email');
    expect(User::where('email', 'taken@example.com')->count())->toBe(1);
});

it('fails validation when a required field is missing', function (string $field) {
    $response = $this->post(route('admin.users.store'), validUserPayload([
        $field => '',
    ]));

    $response->assertSessionHasErrors($field);
    $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
})->with(['name', 'email', 'password']);

it('fails validation when the password confirmation does not match', function () {
    $response = $this->post(route('admin.users.store'), validUserPayload([
        'password' => 'password',
        'password_confirmation' => 'different',
    ]));

    $response->assertSessionHasErrors('password');
    $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
});

it('sends a password reset email when the option is enabled', function () {
    Notification::fake();

    $this->post(route('admin.users.store'), validUserPayload([
        'send_password_reset' => true,
    ]));

    $user = User::where('email', 'new@example.com')->firstOrFail();

    Notification::assertSentTo($user, ResetPassword::class);
});

it('does not send a password reset email by default', function () {
    Notification::fake();

    $this->post(route('admin.users.store'), validUserPayload());

    Notification::assertNothingSent();
});

it('redirects guests to login', function () {
    auth()->logout();

    $response = $this->post(route('admin.users.store'), validUserPayload());

    $response->assertRedirect(route('login'));
    $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
});
