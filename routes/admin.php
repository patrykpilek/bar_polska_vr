<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminGameController;
use App\Http\Controllers\Admin\AdminGameMembershipController;
use App\Http\Controllers\Admin\AdminUserController;

Route::middleware(['auth', 'verified', 'role:admin|moderator'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        Route::get('/', function () {
            return redirect()->route('admin.dashboard');
        });

        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::middleware('permission:users.view')->group(function () {

            // Bulk routes PRZED resource
            Route::delete('users/bulk', [AdminUserController::class, 'bulkDestroy'])->name('users.bulk-destroy');
            Route::post('users/bulk-restore', [AdminUserController::class, 'bulkRestore'])->name('users.bulk-restore');
            Route::delete('users/bulk-force', [AdminUserController::class, 'bulkForceDestroy'])->name('users.bulk-force-destroy');
            Route::post('users/bulk-verify', [AdminUserController::class, 'bulkVerify'])->name('users.bulk-verify');
            Route::patch('users/{user}/inline', [AdminUserController::class, 'inlineUpdate'])->name('users.inline-update');

            Route::resource('users', AdminUserController::class)
                ->except(['show', 'create'])
                ->withTrashed(['edit', 'update']);

            // Restore i forceDestroy dla pojedynczego usera
            Route::post('users/{id}/restore', [AdminUserController::class, 'restore'])->name('users.restore');
            Route::delete('users/{id}/force', [AdminUserController::class, 'forceDestroy'])->name('users.force-destroy');

            // Akcje na pojedynczym userze (strona edycji)
            Route::post('users/{user}/verify-email', [AdminUserController::class, 'verifyEmail'])->name('users.verify-email');
            Route::delete('users/{user}/verify-email', [AdminUserController::class, 'unverifyEmail'])->name('users.unverify-email');
            Route::delete('users/{user}/two-factor', [AdminUserController::class, 'resetTwoFactor'])->name('users.reset-two-factor');

            // Zarządzanie sesjami użytkownika (strona edycji)
            Route::delete('users/{user}/sessions/{session}', [AdminUserController::class, 'destroySession'])->name('users.sessions.destroy');
            Route::delete('users/{user}/sessions', [AdminUserController::class, 'destroyOtherSessions'])->name('users.sessions.destroy-others');
            Route::post('users/{user}/force-logout', [AdminUserController::class, 'forceLogout'])->name('users.force-logout');

        });

        Route::middleware('permission:games.view')->group(function () {

            // Bulk routes PRZED resource
            Route::patch('games/bulk-approve', [AdminGameController::class, 'bulkApprove'])->name('games.bulk-approve');
            Route::patch('games/bulk-reject', [AdminGameController::class, 'bulkReject'])->name('games.bulk-reject');
            Route::delete('games/bulk', [AdminGameController::class, 'bulkDestroy'])->name('games.bulk-destroy');
            Route::post('games/bulk-restore', [AdminGameController::class, 'bulkRestore'])->name('games.bulk-restore');
            Route::delete('games/bulk-force', [AdminGameController::class, 'bulkForceDestroy'])->name('games.bulk-force-destroy');
            Route::patch('games/{game}/inline', [AdminGameController::class, 'inlineUpdate'])->name('games.inline-update');
            Route::post('games/{game}/approve', [AdminGameController::class, 'approve'])->name('games.approve');
            Route::post('games/{game}/reject', [AdminGameController::class, 'reject'])->name('games.reject');
            Route::post('games/{game}/memberships/{membership}/approve', [AdminGameMembershipController::class, 'approve'])->name('games.memberships.approve');
            Route::post('games/{game}/memberships/{membership}/reject', [AdminGameMembershipController::class, 'reject'])->name('games.memberships.reject');
            Route::delete('games/{game}/memberships/{membership}', [AdminGameMembershipController::class, 'remove'])->name('games.memberships.remove');

            Route::resource('games', AdminGameController::class)
                ->except(['show', 'create'])
                ->withTrashed(['edit', 'update']);

            // Restore i forceDestroy dla pojedynczej gry
            Route::post('games/{id}/restore', [AdminGameController::class, 'restore'])->name('games.restore');
            Route::delete('games/{id}/force', [AdminGameController::class, 'forceDestroy'])->name('games.force-destroy');

        });

    });
