<?php

use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

it('soft deletes a single user', function () {
    $user = User::factory()->create();

    $response = $this->delete(route('admin.users.destroy', $user));

    $response->assertRedirect();
    $this->assertSoftDeleted('users', ['id' => $user->id]);
    $this->assertDatabaseHas('users', ['id' => $user->id]);
});

it('prevents deleting your own account', function () {
    $response = $this->delete(route('admin.users.destroy', $this->admin));

    $response->assertRedirect();
    $response->assertSessionHas('error', 'You cannot delete your own account.');
    $this->assertNotSoftDeleted('users', ['id' => $this->admin->id]);
});

it('soft deletes multiple users in bulk', function () {
    $users = User::factory()->count(3)->create();

    $response = $this->delete(route('admin.users.bulk-destroy'), [
        'ids' => $users->pluck('id')->all(),
    ]);

    $response->assertRedirect();

    $users->each(function (User $user) {
        $this->assertSoftDeleted('users', ['id' => $user->id]);
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    });
});

it('excludes your own account from bulk deletion', function () {
    $user = User::factory()->create();

    $this->delete(route('admin.users.bulk-destroy'), [
        'ids' => [$user->id, $this->admin->id],
    ]);

    $this->assertSoftDeleted('users', ['id' => $user->id]);
    $this->assertNotSoftDeleted('users', ['id' => $this->admin->id]);
});

it('restores a single soft deleted user', function () {
    $user = User::factory()->trashed()->create();

    $response = $this->post(route('admin.users.restore', $user->id));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User restored.');
    $this->assertNotSoftDeleted('users', ['id' => $user->id]);
    expect(User::find($user->id)->deleted_at)->toBeNull();
});

it('restores multiple soft deleted users in bulk', function () {
    $users = User::factory()->count(3)->trashed()->create();

    $response = $this->post(route('admin.users.bulk-restore'), [
        'ids' => $users->pluck('id')->all(),
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Restored 3 users.');

    $users->each(function (User $user) {
        $this->assertNotSoftDeleted('users', ['id' => $user->id]);
        expect(User::find($user->id)->deleted_at)->toBeNull();
    });
});

it('uses a singular message when restoring one user in bulk', function () {
    $user = User::factory()->trashed()->create();

    $response = $this->post(route('admin.users.bulk-restore'), [
        'ids' => [$user->id],
    ]);

    $response->assertSessionHas('success', 'User restored.');
});

it('reports only the number of users actually restored', function () {
    $trashed = User::factory()->trashed()->create();
    $active = User::factory()->create();

    $response = $this->post(route('admin.users.bulk-restore'), [
        'ids' => [$trashed->id, $active->id],
    ]);

    $response->assertSessionHas('success', 'User restored.');
});

it('fails bulk delete validation for invalid ids', function (array $payload, string $errorKey) {
    $response = $this->delete(route('admin.users.bulk-destroy'), $payload);

    $response->assertSessionHasErrors($errorKey);
})->with([
    'missing ids' => [[], 'ids'],
    'ids not an array' => [['ids' => 'not-an-array'], 'ids'],
    'nonexistent id' => [['ids' => [999999]], 'ids.0'],
]);

it('fails bulk restore validation for invalid ids', function (array $payload, string $errorKey) {
    $response = $this->post(route('admin.users.bulk-restore'), $payload);

    $response->assertSessionHasErrors($errorKey);
})->with([
    'missing ids' => [[], 'ids'],
    'ids not an array' => [['ids' => 'not-an-array'], 'ids'],
    'nonexistent id' => [['ids' => [999999]], 'ids.0'],
]);

it('accepts soft deleted ids in bulk restore validation', function () {
    $user = User::factory()->trashed()->create();

    $response = $this->post(route('admin.users.bulk-restore'), [
        'ids' => [$user->id],
    ]);

    $response->assertSessionDoesntHaveErrors();
});

it('redirects guests to the login page', function () {
    auth()->logout();

    $user = User::factory()->trashed()->create();

    $this->delete(route('admin.users.bulk-destroy'), ['ids' => [$user->id]])
        ->assertRedirect(route('login'));

    $this->post(route('admin.users.bulk-restore'), ['ids' => [$user->id]])
        ->assertRedirect(route('login'));

    $this->post(route('admin.users.restore', $user->id))
        ->assertRedirect(route('login'));

    $this->assertSoftDeleted('users', ['id' => $user->id]);
});
