<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\CreateUser;
use App\Actions\Admin\ForceLogoutUser;
use App\Actions\Admin\GetUserSessions;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BulkDestroyUsersRequest;
use App\Http\Requests\Admin\BulkRestoreUsersRequest;
use App\Http\Requests\Admin\BulkVerifyUsersRequest;
use App\Http\Requests\Admin\IndexUsersRequest;
use App\Http\Requests\Admin\InlineUpdateUserRequest;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Actions\DisableTwoFactorAuthentication;

class AdminUserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexUsersRequest $request): Response
    {
        $search = $request->string('search');
        $perPage = $request->integer('per_page', 10);
        $sort = $request->string('sort', 'id');
        $direction = $request->string('direction', 'desc');
        $trashed = $request->boolean('trashed', false);  // <-- dodaj
        $createdFrom = $request->validated('created_from');
        $createdTo = $request->validated('created_to');

        $allowedSorts = [
            'id',
            'name',
            'email',
            'role',
            'created_at',
            'updated_at',
            'deleted_at',  // <-- dodaj
            'two_factor_confirmed_at',  // <-- dodaj
            'email_verified_at',  // <-- dodaj
            'last_login_at',
            'last_activity_at',
        ];

        if (! in_array($sort, $allowedSorts)) {
            $sort = 'id';
        }

        $users = ($trashed ? User::onlyTrashed() : User::query())  // <-- zmień
            ->with('roles:id,name')
            ->withMax('sessions as last_activity_at', 'last_activity')
            ->when(
                $search,
                fn ($query) => $query->where(function ($query) use ($search) {
                    $query
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })
            )
            ->when(
                $createdFrom,
                fn ($query) => $query->where('created_at', '>=', Carbon::parse($createdFrom)->startOfDay())
            )
            ->when(
                $createdTo,
                fn ($query) => $query->where('created_at', '<=', Carbon::parse($createdTo)->endOfDay())
            )
            ->when(
                $sort === 'role',
                fn ($query) => $query
                    ->leftJoin('model_has_roles', function ($join) {
                        $join->on('users.id', '=', 'model_has_roles.model_id')
                            ->where('model_has_roles.model_type', '=', User::class);
                    })
                    ->leftJoin('roles', 'roles.id', '=', 'model_has_roles.role_id')
                    ->orderBy('roles.name', $direction)
                    ->select('users.*'),
                fn ($query) => $query->orderBy($sort, $direction)
            )
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
                'sort' => $sort,
                'direction' => $direction,
                'trashed' => $trashed,  // <-- dodaj
                'created_from' => $createdFrom,
                'created_to' => $createdTo,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request, CreateUser $createUser): RedirectResponse
    {
        $createUser($request->validated());

        return back()->with('success', 'User created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, User $user, GetUserSessions $getUserSessions): Response
    {
        $user->load('roles:id,name');
        $user->loadMax('sessions as last_activity_at', 'last_activity');

        $currentSessionId = $request->session()->getId();

        return Inertia::render('Admin/Users/Edit', [
            'user' => $user,
            'sessions' => Inertia::defer(fn (): array => $getUserSessions($user, $currentSessionId)),
        ]);
    }

    /**
     * Revoke a single session belonging to the user.
     */
    public function destroySession(Request $request, User $user, string $session): RedirectResponse
    {
        if ($session === $request->session()->getId()) {
            return back()->with('error', 'You cannot revoke your current session.');
        }

        $user->sessions()->whereKey($session)->delete();

        return back()->with('success', 'Session revoked.');
    }

    /**
     * Revoke every session belonging to the user except the administrator's current one.
     */
    public function destroyOtherSessions(Request $request, User $user, ForceLogoutUser $forceLogoutUser): RedirectResponse
    {
        $count = $forceLogoutUser($user, $request->session()->getId());

        return back()->with('success', "Revoked {$count} other session(s).");
    }

    /**
     * Force the user out of every session except the administrator's current one.
     */
    public function forceLogout(Request $request, User $user, ForceLogoutUser $forceLogoutUser): RedirectResponse
    {
        $count = $forceLogoutUser($user, $request->session()->getId());

        return back()->with('success', "Force logged out user from {$count} session(s).");
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();

        $role = $validated['role'];
        unset($validated['role']);

        if ($user->id === auth()->id() && ! $user->hasRole($role)) {
            return back()->with('error', 'You cannot change your own role.');
        }

        $user->update($validated);
        $user->syncRoles([$role]);

        return back()->with('success', 'User updated.');
    }

    /**
     * Mark the specified user's email as verified.
     */
    public function verifyEmail(User $user): RedirectResponse
    {
        if ($user->hasVerifiedEmail()) {
            return back();
        }

        $user->forceFill(['email_verified_at' => now()])->save();

        return back()->with('success', 'Email verified.');
    }

    /**
     * Remove the specified user's email verification.
     */
    public function unverifyEmail(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot unverify your own email.');
        }

        $user->forceFill(['email_verified_at' => null])->save();

        return back()->with('success', 'Email verification removed.');
    }

    /**
     * Reset the specified user's two-factor authentication.
     */
    public function resetTwoFactor(User $user, DisableTwoFactorAuthentication $disableTwoFactorAuthentication): RedirectResponse
    {
        $disableTwoFactorAuthentication($user);

        return back()->with('success', 'Two-factor authentication reset.');
    }

    // Edycja inline — pojedyncze pole (name lub email)
    public function inlineUpdate(InlineUpdateUserRequest $request, User $user): RedirectResponse
    {
        $user->update($request->validated());

        return back()->with('success', 'User updated.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return back();
    }

    // Soft delete — bulk
    public function bulkDestroy(BulkDestroyUsersRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $ids = collect($validated['ids'])->reject(fn ($id) => $id === auth()->id());

        DB::transaction(fn (): int => User::whereIn('id', $ids)->delete());

        return back();
    }

    // Weryfikacja e-mail — bulk
    public function bulkVerify(BulkVerifyUsersRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $count = DB::transaction(
            fn (): int => User::whereIn('id', $validated['ids'])
                ->whereNull('email_verified_at')
                ->update(['email_verified_at' => now()])
        );

        return back()->with('success', "Verified {$count} users.");
    }

    // Przywróć — pojedynczy
    public function restore(int $id): RedirectResponse
    {
        $user = User::onlyTrashed()->findOrFail($id);
        $user->restore();

        return back()->with('success', 'User restored.');
    }

    // Przywróć — bulk
    public function bulkRestore(BulkRestoreUsersRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $count = DB::transaction(
            fn (): int => User::onlyTrashed()
                ->whereIn('id', $validated['ids'])
                ->restore()
        );

        return back()->with(
            'success',
            $count === 1 ? 'User restored.' : "Restored {$count} users."
        );
    }

    // Trwałe usunięcie — pojedynczy
    public function forceDestroy(int $id): RedirectResponse
    {
        $user = User::onlyTrashed()->findOrFail($id);
        $user->forceDelete();

        return back()->with('success', 'User permanently deleted.');
    }

    // Trwałe usunięcie — bulk
    public function bulkForceDestroy(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer',
        ]);

        User::onlyTrashed()->whereIn('id', $validated['ids'])->forceDelete();

        $count = count($validated['ids']);

        return back()->with('success', "Permanently deleted {$count} users.");
    }
}
