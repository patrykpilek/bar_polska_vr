<?php

use App\Http\Controllers\Pages\GameController;
use App\Http\Controllers\Pages\GameMembershipController;
use App\Http\Controllers\Pages\HomeController;
use App\Http\Controllers\Pages\TournamentController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/tournament', [TournamentController::class, 'index'])->name('tournament');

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

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
