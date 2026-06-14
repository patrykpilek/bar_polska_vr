<?php

use App\Actions\Admin\ForceLogoutUser;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Session;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

beforeEach(function () {
    Http::preventStrayRequests();
    Http::fake([
        'ip-api.com/*' => Http::response(['status' => 'success', 'country' => 'Poland']),
    ]);

    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

function makeSession(User $user, array $attributes = []): Session
{
    return Session::forceCreate([
        'id' => $attributes['id'] ?? Str::random(40),
        'user_id' => $user->id,
        'ip_address' => $attributes['ip_address'] ?? '8.8.8.8',
        'user_agent' => $attributes['user_agent'] ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'payload' => $attributes['payload'] ?? '',
        'last_activity' => ($attributes['last_activity'] ?? now())->getTimestamp(),
    ]);
}

function loginPayload(CarbonInterface $loginAt): string
{
    return base64_encode(json_encode(['login_at' => $loginAt->getTimestamp()]));
}

function getSessions(User $user): array
{
    $response = test()->get(route('admin.users.edit', $user), [
        'X-Inertia' => true,
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Partial-Component' => 'Admin/Users/Edit',
        'X-Inertia-Partial-Data' => 'sessions',
    ]);

    $response->assertSuccessful();

    return $response->json('props.sessions');
}

it('lists sessions with device, browser, os, location and activity metadata', function () {
    $user = User::factory()->create();
    makeSession($user, [
        'ip_address' => '8.8.8.8',
        'user_agent' => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
        'last_activity' => now()->subMinutes(3),
    ]);

    $sessions = getSessions($user);

    expect($sessions)->toHaveCount(1)
        ->and($sessions[0]['device'])->toBe('Desktop')
        ->and($sessions[0]['browser'])->toBe('Safari')
        ->and($sessions[0]['os'])->toBe('macOS')
        ->and($sessions[0]['location'])->toBe('Poland')
        ->and($sessions[0]['ip_address'])->toBe('8.8.8.8')
        ->and($sessions[0]['last_activity'])->not->toBeNull();
});

it('exposes the original login date from the session payload', function () {
    $this->freezeTime();

    $user = User::factory()->create();
    $loginAt = now()->subHours(6);
    makeSession($user, ['payload' => loginPayload($loginAt)]);

    $sessions = getSessions($user);

    expect($sessions[0]['login_at'])
        ->toBe(Carbon::createFromTimestamp($loginAt->getTimestamp())->toJSON());
});

it('returns a null login date when the payload has no login timestamp', function () {
    $user = User::factory()->create();
    makeSession($user, ['payload' => '']);

    $sessions = getSessions($user);

    expect($sessions[0]['login_at'])->toBeNull();
});

it('resolves the country for a public ip address', function () {
    $user = User::factory()->create();
    makeSession($user, ['ip_address' => '8.8.8.8']);

    $sessions = getSessions($user);

    expect($sessions[0]['location'])->toBe('Poland');
    Http::assertSent(fn ($request) => str_contains($request->url(), '8.8.8.8'));
});

it('does not call the geolocation service for private ip addresses', function () {
    $user = User::factory()->create();
    makeSession($user, ['ip_address' => '192.168.1.10']);

    $sessions = getSessions($user);

    expect($sessions[0]['location'])->toBe('Unknown Location');
    Http::assertNothingSent();
});

it('returns an empty list when the user has no sessions', function () {
    $user = User::factory()->create();

    expect(getSessions($user))->toBe([]);
});

it('revokes a single session', function () {
    $user = User::factory()->create();
    $session = makeSession($user);

    $response = $this->delete(route('admin.users.sessions.destroy', [$user, $session->id]));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Session revoked.');
    $this->assertDatabaseMissing('sessions', ['id' => $session->id]);
});

it('prevents revoking the administrator current session', function () {
    $currentId = Str::random(40);
    $user = User::factory()->create();
    makeSession($user, ['id' => $currentId]);

    $store = $this->app['session']->driver();
    $store->setId($currentId);
    $store->start();

    $request = Request::create(
        route('admin.users.sessions.destroy', [$user, $currentId]),
        'DELETE',
    );
    $request->setLaravelSession($store);

    $response = app(AdminUserController::class)
        ->destroySession($request, $user, $currentId);

    expect($response->getSession()->get('error'))
        ->toBe('You cannot revoke your current session.');
    $this->assertDatabaseHas('sessions', ['id' => $currentId]);
});

it('revokes all other sessions for another user', function () {
    $user = User::factory()->create();
    makeSession($user);
    makeSession($user);

    $response = $this->delete(route('admin.users.sessions.destroy-others', $user));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Revoked 2 other session(s).');
    expect(Session::where('user_id', $user->id)->count())->toBe(0);
});

it('protects the administrator current session when revoking other sessions', function () {
    $user = User::factory()->create();

    $captured = null;
    $this->mock(ForceLogoutUser::class)
        ->shouldReceive('__invoke')
        ->once()
        ->andReturnUsing(function (User $target, string $except) use (&$captured) {
            $captured = $except;

            return 0;
        });

    $this->delete(route('admin.users.sessions.destroy-others', $user));

    expect($captured)->toBe(session()->getId());
});

it('force logs out a user from every session', function () {
    $user = User::factory()->create();
    makeSession($user);
    makeSession($user);
    makeSession($user);

    $response = $this->post(route('admin.users.force-logout', $user));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'Force logged out user from 3 session(s).');
    expect(Session::where('user_id', $user->id)->count())->toBe(0);
});

it('protects the administrator current session when force logging out', function () {
    $user = User::factory()->create();

    $captured = null;
    $this->mock(ForceLogoutUser::class)
        ->shouldReceive('__invoke')
        ->once()
        ->andReturnUsing(function (User $target, string $except) use (&$captured) {
            $captured = $except;

            return 0;
        });

    $this->post(route('admin.users.force-logout', $user));

    expect($captured)->toBe(session()->getId());
});

it('redirects guests to login', function (string $method, string $routeName) {
    auth()->logout();

    $user = User::factory()->create();
    $session = makeSession($user);

    $parameters = $routeName === 'admin.users.sessions.destroy'
        ? [$user, $session->id]
        : [$user];

    $this->{$method}(route($routeName, $parameters))
        ->assertRedirect(route('login'));
})->with([
    'revoke session' => ['delete', 'admin.users.sessions.destroy'],
    'revoke others' => ['delete', 'admin.users.sessions.destroy-others'],
    'force logout' => ['post', 'admin.users.force-logout'],
]);
