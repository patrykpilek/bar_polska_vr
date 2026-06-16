<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());

    // 49 additional users + the admin above = 50 total.
    User::factory()->count(49)->create();
});

it('returns paginated users with default parameters', function () {
    $response = $this->get(route('admin.users.index'));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->has('users', fn (Assert $users) => $users
            ->where('per_page', 10)
            ->where('current_page', 1)
            ->where('total', 50)
            ->where('last_page', 5)
            ->has('data', 10)
            ->etc()
        )
    );
});

it('returns correct page size when specified', function () {
    $response = $this->get(route('admin.users.index', ['per_page' => 20]));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.per_page', 20)
        ->has('users.data', 20)
    );
});

it('returns correct page data when page specified', function () {
    $response1 = $this->get(route('admin.users.index', ['per_page' => 10, 'page' => 1]));
    $response2 = $this->get(route('admin.users.index', ['per_page' => 10, 'page' => 2]));

    $response1->assertInertia(fn (Assert $page) => $page
        ->has('users.data.0.email')
    );

    $response2->assertInertia(fn (Assert $page) => $page
        ->where('users.current_page', 2)
        ->has('users.data.0.email')
    );
});

it('handles different page sizes correctly', function (int $pageSize) {
    $response = $this->get(route('admin.users.index', ['per_page' => $pageSize, 'page' => 1]));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.per_page', $pageSize)
    );
})->with([10, 20, 25, 30, 40, 50]);
