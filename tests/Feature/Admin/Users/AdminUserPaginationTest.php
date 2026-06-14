<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

it('returns paginated users with default parameters', function () {
    $response = $this->get(route('admin.users.index'));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->has('pagination', fn (Assert $pagination) => $pagination
            ->where('per_page', 10)
            ->where('current_page', 1)
            ->where('total', 50)
            ->where('last_page', 5)
        )
        ->has('data', 10)
    );
});

it('returns correct page size when specified', function () {
    $response = $this->get(route('admin.users.index', ['pageSize' => 20]));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('pagination.per_page', 20)
        ->has('data', 20)
    );
});

it('returns correct page data when page specified', function () {
    $response1 = $this->get(route('admin.users.index', ['pageSize' => 10, 'page' => 1]));
    $response2 = $this->get(route('admin.users.index', ['pageSize' => 10, 'page' => 2]));

    $response1->assertInertia(fn (Assert $page) => $page
        ->has('data.0.email')
    );

    $response2->assertInertia(fn (Assert $page) => $page
        ->where('pagination.current_page', 2)
        ->has('data.0.email')
    );
});

it('handles different page sizes correctly', function (int $pageSize) {
    $response = $this->get(route('admin.users.index', ['pageSize' => $pageSize, 'page' => 1]));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('pagination.per_page', $pageSize)
    );
})->with([10, 20, 25, 30, 40, 50]);
