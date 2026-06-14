<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia;

it('returns a 403 status for a user without the required role', function () {
    $this->actingAs(User::factory()->create()->assignRole('user'));

    $this->get(route('admin.users.index'))->assertForbidden();
});

it('renders the custom access denied page for authorization failures', function () {
    $this->actingAs(User::factory()->create()->assignRole('user'));

    $this->get(route('admin.users.index'))
        ->assertForbidden()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/403'));
});

it('does not expose internal authorization details in the response', function () {
    $this->actingAs(User::factory()->create()->assignRole('user'));

    $response = $this->get(route('admin.users.index'))->assertForbidden();

    expect($response->getContent())
        ->not->toContain('User does not have the right roles.')
        ->not->toContain('User does not have the right permissions.')
        ->not->toContain('Necessary roles are')
        ->not->toContain('Necessary permissions are')
        ->not->toContain('users.view');
});

it('blocks a moderator from user management with the access denied page', function () {
    $moderator = User::factory()->create();
    $moderator->assignRole('moderator');
    $this->actingAs($moderator);

    $this->get(route('admin.users.index'))
        ->assertForbidden()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/403'));
});

it('still allows authorized users to access protected pages', function () {
    $this->actingAs(User::factory()->admin()->create());

    $this->get(route('admin.users.index'))->assertSuccessful();
});
