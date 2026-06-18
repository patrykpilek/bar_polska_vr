<?php

use App\Http\Controllers\Pages\DashboardController;
use App\Http\Controllers\Pages\GameController;
use App\Http\Controllers\Pages\GameEventController;
use App\Http\Controllers\Pages\GameManagementController;
use App\Http\Controllers\Pages\GameMembershipController;
use App\Http\Controllers\Pages\GameMembershipManagementController;
use App\Http\Controllers\Pages\HomeController;
use App\Http\Controllers\Public\RsvpController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

if (app()->environment('local')) {
    foreach ([401, 403, 404, 500, 503] as $previewErrorCode) {
        Route::get("/error/{$previewErrorCode}", fn () => Inertia::render("errors/{$previewErrorCode}")
            ->toResponse(request())
            ->setStatusCode($previewErrorCode));
    }
}

Route::get('/', HomeController::class)->name('home');

Route::get('games', [GameController::class, 'index'])->name('games.index');

Route::middleware(['auth', 'verified'])->group(function () {
    // Literal routes before the {game:slug} wildcard
    Route::get('games/suggest', [GameController::class, 'suggest'])->name('games.suggest');
    Route::post('games', [GameController::class, 'store'])->name('games.store');
    Route::get('games/{game:slug}/edit', [GameController::class, 'edit'])->name('games.edit');
    Route::put('games/{game:slug}', [GameController::class, 'update'])->name('games.update');
    Route::delete('games/{game:slug}', [GameController::class, 'destroy'])->name('games.destroy');
    Route::post('games/{game:slug}/interest', [GameController::class, 'toggleInterest'])->name('games.interest');
    Route::post('games/{game:slug}/membership', [GameMembershipController::class, 'store'])->name('games.membership.store');
    Route::delete('games/{game:slug}/membership', [GameMembershipController::class, 'destroy'])->name('games.membership.destroy');
});

Route::get('games/{game:slug}', [GameController::class, 'show'])->name('games.show');

// Public, token-based RSVP from email invitations (no auth)
Route::get('events/rsvp/{token}', [RsvpController::class, 'show'])->name('events.rsvp');
Route::post('events/rsvp/{token}', [RsvpController::class, 'update'])->name('events.rsvp.update');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Literal index route before the {game:slug} wildcard group
    Route::get('dashboard/games', [DashboardController::class, 'games'])->name('dashboard.games');

    Route::prefix('dashboard/games/{game:slug}')->name('dashboard.games.')->group(function () {
        Route::get('manage', [GameManagementController::class, 'edit'])->name('manage');
        Route::put('manage', [GameManagementController::class, 'update'])->name('manage.update');
        Route::delete('media/{media}', [GameManagementController::class, 'destroyMedia'])->name('media.destroy');

        Route::get('members', [GameMembershipManagementController::class, 'index'])->name('members');
        Route::post('memberships/{membership}/approve', [GameMembershipManagementController::class, 'approve'])->name('memberships.approve');
        Route::post('memberships/{membership}/reject', [GameMembershipManagementController::class, 'reject'])->name('memberships.reject');
        Route::delete('memberships/{membership}', [GameMembershipManagementController::class, 'remove'])->name('memberships.remove');

        // Literal routes before the {event} wildcard
        Route::get('events', [GameEventController::class, 'index'])->name('events.index');
        Route::get('events/create', [GameEventController::class, 'create'])->name('events.create');
        Route::post('events', [GameEventController::class, 'store'])->name('events.store');
        Route::get('events/{event}', [GameEventController::class, 'show'])->name('events.show');
        Route::get('events/{event}/edit', [GameEventController::class, 'edit'])->name('events.edit');
        Route::put('events/{event}', [GameEventController::class, 'update'])->name('events.update');
        Route::delete('events/{event}', [GameEventController::class, 'destroy'])->name('events.destroy');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
