<?php

use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

it('updates the name of a user', function () {
    $user = User::factory()->create(['name' => 'Old Name']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'name' => 'New Name',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User updated.');

    expect($user->fresh()->name)->toBe('New Name');
});

it('updates the email of a user', function () {
    $user = User::factory()->create(['email' => 'old@example.com']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'email' => 'new@example.com',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User updated.');

    expect($user->fresh()->email)->toBe('new@example.com');
});

it('updates only the submitted field', function () {
    $user = User::factory()->create([
        'name' => 'Original Name',
        'email' => 'original@example.com',
    ]);

    $this->patch(route('admin.users.inline-update', $user), [
        'name' => 'Changed Name',
    ]);

    $user->refresh();

    expect($user->name)->toBe('Changed Name');
    expect($user->email)->toBe('original@example.com');
});

it('fails validation for an invalid email', function () {
    $user = User::factory()->create(['email' => 'valid@example.com']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'email' => 'not-an-email',
    ]);

    $response->assertSessionHasErrors('email');
    expect($user->fresh()->email)->toBe('valid@example.com');
});

it('fails validation for a duplicate email', function () {
    User::factory()->create(['email' => 'taken@example.com']);
    $user = User::factory()->create(['email' => 'mine@example.com']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'email' => 'taken@example.com',
    ]);

    $response->assertSessionHasErrors('email');
    expect($user->fresh()->email)->toBe('mine@example.com');
});

it('allows a user to keep their own email', function () {
    $user = User::factory()->create(['email' => 'mine@example.com']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'email' => 'mine@example.com',
    ]);

    $response->assertRedirect();
    $response->assertSessionHasNoErrors();
});

it('fails validation when a submitted field is empty', function (string $field) {
    $user = User::factory()->create();

    $response = $this->patch(route('admin.users.inline-update', $user), [
        $field => '',
    ]);

    $response->assertSessionHasErrors($field);
})->with(['name', 'email']);

it('redirects guests to the login page', function () {
    auth()->logout();

    $user = User::factory()->create(['name' => 'Original Name']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'name' => 'Changed Name',
    ]);

    $response->assertRedirect(route('login'));
    expect($user->fresh()->name)->toBe('Original Name');
});

it('blocks unverified admins from inline updating', function () {
    $this->actingAs(User::factory()->unverified()->create());

    $user = User::factory()->create(['name' => 'Original Name']);

    $response = $this->patch(route('admin.users.inline-update', $user), [
        'name' => 'Changed Name',
    ]);

    $response->assertRedirect(route('verification.notice'));
    expect($user->fresh()->name)->toBe('Original Name');
});
