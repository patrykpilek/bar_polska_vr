<?php

use App\Models\Session;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function createSessionFor(User $user, CarbonInterface $lastActivity): Session
{
    return Session::forceCreate([
        'id' => Str::random(40),
        'user_id' => $user->id,
        'payload' => '',
        'last_activity' => $lastActivity->getTimestamp(),
    ]);
}

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

it('shows the most recent session activity for each user', function () {
    $this->freezeTime();

    $user = User::factory()->create(['email' => 'active@example.com']);
    createSessionFor($user, now()->subHours(3));
    createSessionFor($user, now()->subMinutes(10));
    createSessionFor($user, now()->subDay());

    $expected = Carbon::createFromTimestamp(now()->subMinutes(10)->getTimestamp());

    $response = $this->get(route('admin.users.index'));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->where('users.data.0.email', 'active@example.com')
        ->where('users.data.0.last_activity_at', $expected->toJSON())
    );
});

it('shows no activity for users without sessions', function () {
    User::factory()->create(['email' => 'inactive@example.com']);

    $response = $this->get(route('admin.users.index'));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.data.0.email', 'inactive@example.com')
        ->where('users.data.0.last_activity_at', null)
    );
});

it('sorts users by last activity', function () {
    createSessionFor($this->admin, now());

    $oldest = User::factory()->create(['email' => 'oldest@example.com']);
    createSessionFor($oldest, now()->subDays(2));

    $middle = User::factory()->create(['email' => 'middle@example.com']);
    createSessionFor($middle, now()->subDay());
    createSessionFor($middle, now()->subDays(3));

    $response = $this->get(route('admin.users.index', [
        'sort' => 'last_activity_at',
        'direction' => 'asc',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.data.0.email', 'oldest@example.com')
        ->where('users.data.1.email', 'middle@example.com')
        ->where('users.data.2.email', $this->admin->email)
    );
});

it('sorts users by last login', function () {
    $this->admin->forceFill(['last_login_at' => now()])->saveQuietly();
    User::factory()->create(['email' => 'oldest@example.com', 'last_login_at' => now()->subDays(2)]);
    User::factory()->create(['email' => 'middle@example.com', 'last_login_at' => now()->subDay()]);

    $response = $this->get(route('admin.users.index', [
        'sort' => 'last_login_at',
        'direction' => 'asc',
    ]));

    $response->assertSuccessful();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('users.data.0.email', 'oldest@example.com')
        ->where('users.data.1.email', 'middle@example.com')
        ->where('users.data.2.email', $this->admin->email)
    );
});
