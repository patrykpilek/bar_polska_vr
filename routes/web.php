<?php

use App\Http\Controllers\Pages\GameController;
use App\Http\Controllers\Pages\HomeController;
use App\Http\Controllers\Pages\TournamentController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/tournament', [TournamentController::class, 'index'])->name('tournament');
Route::get('/game', [GameController::class, 'index'])->name('game');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
