<?php

use App\Http\Controllers\Admin\Dashboard\GetUserStatistics;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Session;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;

function createDashboardSession(User $user, CarbonInterface $lastActivity): Session
{
    return Session::forceCreate([
        'id' => Str::random(40),
        'user_id' => $user->id,
        'payload' => '',
        'last_activity' => $lastActivity->getTimestamp(),
    ]);
}

function userStatistics(): array
{
    return app(GetUserStatistics::class)();
}

it('counts all non-deleted users as the total', function () {
    User::factory()->count(3)->create();
    User::factory()->create()->delete();

    expect(userStatistics()['total'])->toBe(3);
});

it('counts verified and unverified users separately', function () {
    User::factory()->count(2)->create();
    User::factory()->count(3)->unverified()->create();

    $statistics = userStatistics();

    expect($statistics['verified'])->toBe(2)
        ->and($statistics['unverified'])->toBe(3);
});

it('counts soft deleted users', function () {
    User::factory()->count(2)->create();
    User::factory()->count(2)->create()->each->delete();

    $statistics = userStatistics();

    expect($statistics['deleted'])->toBe(2)
        ->and($statistics['total'])->toBe(2);
});

it('counts users active within the last 24 hours by latest session activity', function () {
    $this->freezeTime();

    $recent = User::factory()->create();
    createDashboardSession($recent, now()->subHours(2));

    $alsoRecent = User::factory()->create();
    createDashboardSession($alsoRecent, now()->subDays(3));
    createDashboardSession($alsoRecent, now()->subMinutes(5));

    $stale = User::factory()->create();
    createDashboardSession($stale, now()->subDays(2));

    User::factory()->create();

    expect(userStatistics()['active'])->toBe(2);
});

it('returns zero counts for an empty dataset', function () {
    expect(userStatistics())->toBe([
        'total' => 0,
        'verified' => 0,
        'unverified' => 0,
        'deleted' => 0,
        'active' => 0,
    ]);
});

it('exposes the deferred user statistics on the dashboard', function () {
    $this->freezeTime();

    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    User::factory()->count(2)->unverified()->create();
    $deleted = User::factory()->create();
    $deleted->delete();
    createDashboardSession($admin, now()->subHour());

    $response = $this->get(route('admin.dashboard'), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Admin/Dashboard/Index',
        'X-Inertia-Partial-Data' => 'userStatistics',
    ]);

    $response->assertSuccessful();
    $response->assertJsonPath('component', 'Admin/Dashboard/Index');
    $response->assertJsonPath('props.userStatistics', [
        'total' => 3,
        'verified' => 1,
        'unverified' => 2,
        'deleted' => 1,
        'active' => 1,
    ]);
});
