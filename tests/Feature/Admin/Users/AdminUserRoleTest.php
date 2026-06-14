<?php

use App\Models\User;

it('redirects a user without an admin or moderator role away from the admin panel', function () {
    $this->actingAs(User::factory()->create()->assignRole('user'));

    $this->get(route('admin.users.index'))->assertForbidden();
});

it('forbids a roleless account from the admin panel', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('admin.users.index'))->assertForbidden();
});

it('lets a moderator reach the admin panel but blocks user management', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');
    $this->actingAs($moderator);

    $this->get(route('admin.dashboard'))->assertSuccessful();
    $this->get(route('admin.users.index'))->assertForbidden();
});

it('assigns the submitted role when creating a user', function () {
    $this->actingAs(User::factory()->admin()->create());

    $this->post(route('admin.users.store'), [
        'name' => 'New Mod',
        'email' => 'mod@example.com',
        'role' => 'moderator',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    expect(User::where('email', 'mod@example.com')->first()->hasRole('moderator'))->toBeTrue();
});

it('defaults a created user to the user role when none is submitted', function () {
    $this->actingAs(User::factory()->admin()->create());

    $this->post(route('admin.users.store'), [
        'name' => 'Plain User',
        'email' => 'plain@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    expect(User::where('email', 'plain@example.com')->first()->hasRole('user'))->toBeTrue();
});

it('rejects an unknown role when creating a user', function () {
    $this->actingAs(User::factory()->admin()->create());

    $this->post(route('admin.users.store'), [
        'name' => 'Bad Role',
        'email' => 'bad@example.com',
        'role' => 'superuser',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors('role');
});

it('syncs the submitted role when updating a user', function () {
    $this->actingAs(User::factory()->admin()->create());

    $user = User::factory()->create();
    $user->assignRole('user');

    $this->put(route('admin.users.update', $user), [
        'name' => $user->name,
        'email' => $user->email,
        'role' => 'moderator',
    ]);

    expect($user->fresh()->hasRole('moderator'))->toBeTrue()
        ->and($user->fresh()->hasRole('user'))->toBeFalse();
});

it('rejects an unknown role when updating a user', function () {
    $this->actingAs(User::factory()->admin()->create());

    $user = User::factory()->create();

    $this->put(route('admin.users.update', $user), [
        'name' => $user->name,
        'email' => $user->email,
        'role' => 'superuser',
    ])->assertSessionHasErrors('role');
});

it('prevents an admin from changing their own role', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    $response = $this->put(route('admin.users.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'role' => 'user',
    ]);

    $response->assertSessionHas('error', 'You cannot change your own role.');
    expect($admin->fresh()->hasRole('admin'))->toBeTrue();
});
