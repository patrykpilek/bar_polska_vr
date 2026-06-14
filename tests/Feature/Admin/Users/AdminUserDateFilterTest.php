<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create(['created_at' => '2025-06-01 12:00:00']);
    $this->actingAs($this->admin);
});

it('filters users created on or after the from date', function () {
    User::factory()->create(['email' => 'january@example.com', 'created_at' => '2026-01-10 10:00:00']);
    User::factory()->create(['email' => 'february@example.com', 'created_at' => '2026-02-10 10:00:00']);
    User::factory()->create(['email' => 'march@example.com', 'created_at' => '2026-03-10 10:00:00']);

    $response = $this->get(route('admin.users.index', ['created_from' => '2026-02-01']));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->where('users.total', 2)
        ->where('users.data.0.email', 'march@example.com')
        ->where('users.data.1.email', 'february@example.com')
    );
});

it('filters users created on or before the to date', function () {
    User::factory()->create(['email' => 'january@example.com', 'created_at' => '2026-01-10 10:00:00']);
    User::factory()->create(['email' => 'february@example.com', 'created_at' => '2026-02-10 10:00:00']);

    $response = $this->get(route('admin.users.index', ['created_to' => '2026-01-31']));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.total', 2)
        ->where('users.data.0.email', 'january@example.com')
        ->where('users.data.1.email', $this->admin->email)
    );
});

it('filters users within the selected date range', function () {
    User::factory()->create(['email' => 'january@example.com', 'created_at' => '2026-01-10 10:00:00']);
    User::factory()->create(['email' => 'february@example.com', 'created_at' => '2026-02-10 10:00:00']);
    User::factory()->create(['email' => 'march@example.com', 'created_at' => '2026-03-10 10:00:00']);

    $response = $this->get(route('admin.users.index', [
        'created_from' => '2026-02-01',
        'created_to' => '2026-02-28',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.total', 1)
        ->where('users.data.0.email', 'february@example.com')
    );
});

it('includes the entire boundary days of the range', function () {
    User::factory()->create(['email' => 'range-start@example.com', 'created_at' => '2026-02-01 00:00:00']);
    User::factory()->create(['email' => 'range-end@example.com', 'created_at' => '2026-02-28 23:59:59']);
    User::factory()->create(['email' => 'before-range@example.com', 'created_at' => '2026-01-31 23:59:59']);
    User::factory()->create(['email' => 'after-range@example.com', 'created_at' => '2026-03-01 00:00:00']);

    $response = $this->get(route('admin.users.index', [
        'created_from' => '2026-02-01',
        'created_to' => '2026-02-28',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.total', 2)
        ->where('users.data.0.email', 'range-end@example.com')
        ->where('users.data.1.email', 'range-start@example.com')
    );
});

it('fails validation for invalid date values', function (string $field) {
    $response = $this->get(route('admin.users.index', [$field => 'not-a-date']));

    $response->assertSessionHasErrors($field);
})->with(['created_from', 'created_to']);

it('fails validation when the to date is before the from date', function () {
    $response = $this->get(route('admin.users.index', [
        'created_from' => '2026-02-10',
        'created_to' => '2026-02-01',
    ]));

    $response->assertSessionHasErrors('created_to');
});

it('returns the date filters and keeps them in pagination links', function () {
    User::factory()->count(15)->create(['created_at' => '2026-02-10 10:00:00']);

    $response = $this->get(route('admin.users.index', [
        'created_from' => '2026-02-01',
        'created_to' => '2026-02-28',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('filters.created_from', '2026-02-01')
        ->where('filters.created_to', '2026-02-28')
        ->where('users.total', 15)
        ->where('users.next_page_url', fn ($url) => str_contains($url, 'created_from=2026-02-01')
            && str_contains($url, 'created_to=2026-02-28'))
    );
});

it('combines date filters with search', function () {
    User::factory()->create(['name' => 'Alice In Range', 'created_at' => '2026-02-10 10:00:00']);
    User::factory()->create(['name' => 'Alice Out Of Range', 'created_at' => '2026-01-10 10:00:00']);
    User::factory()->create(['name' => 'Bob In Range', 'created_at' => '2026-02-15 10:00:00']);

    $response = $this->get(route('admin.users.index', [
        'search' => 'Alice',
        'created_from' => '2026-02-01',
        'created_to' => '2026-02-28',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.total', 1)
        ->where('users.data.0.name', 'Alice In Range')
    );
});

it('combines date filters with sorting', function () {
    User::factory()->create(['email' => 'zoe@example.com', 'created_at' => '2026-02-10 10:00:00']);
    User::factory()->create(['email' => 'adam@example.com', 'created_at' => '2026-02-15 10:00:00']);
    User::factory()->create(['email' => 'outside@example.com', 'created_at' => '2026-01-10 10:00:00']);

    $response = $this->get(route('admin.users.index', [
        'created_from' => '2026-02-01',
        'created_to' => '2026-02-28',
        'sort' => 'email',
        'direction' => 'asc',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.total', 2)
        ->where('users.data.0.email', 'adam@example.com')
        ->where('users.data.1.email', 'zoe@example.com')
    );
});
