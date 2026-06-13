<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminUserController;

Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        Route::get('/', function () {
            return redirect()->route('admin.dashboard');
        });

        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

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

    });
