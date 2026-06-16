<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia;

it('renders the custom 404 page with the correct status', function () {
    $this->get('/a-route-that-does-not-exist')
        ->assertNotFound()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/404'));
});

it('renders the custom 401 page with the correct status', function () {
    Route::middleware('web')->get('/__test/401', fn () => abort(401));

    $this->get('/__test/401')
        ->assertStatus(401)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/401'));
});

it('renders the custom 403 page without leaking the abort message', function () {
    Route::middleware('web')->get('/__test/403', fn () => abort(403, 'User does not have the right roles.'));

    $response = $this->get('/__test/403')
        ->assertForbidden()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/403'));

    expect($response->getContent())->not->toContain('User does not have the right roles.');
});

it('renders the custom 500 page without leaking the exception message in production', function () {
    config(['app.debug' => false]);

    Route::middleware('web')->get('/__test/500', fn () => throw new RuntimeException('secret database failure'));

    $response = $this->get('/__test/500')
        ->assertStatus(500)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/500'));

    expect($response->getContent())->not->toContain('secret database failure');
});

it('renders the custom 503 page with the correct status', function () {
    Route::middleware('web')->get('/__test/503', fn () => abort(503));

    $this->get('/__test/503')
        ->assertStatus(503)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/503'));
});

it('shows the custom 404 page to unauthenticated users', function () {
    $this->get('/a-route-that-does-not-exist')
        ->assertNotFound()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/404'));
});

it('shows the custom 404 page to authenticated users', function () {
    $this->actingAs(User::factory()->create());

    $this->get('/a-route-that-does-not-exist')
        ->assertNotFound()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('errors/404'));
});

it('keeps redirecting unauthenticated users to login instead of showing an error page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});
