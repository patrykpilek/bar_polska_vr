<?php

namespace App\Listeners;

use App\Models\User;
use Illuminate\Auth\Events\Login;

class RecordSuccessfulLogin
{
    /**
     * Handle the event.
     */
    public function handle(Login $event): void
    {
        User::withoutTimestamps(
            fn () => $event->user
                ->forceFill(['last_login_at' => now()])
                ->saveQuietly()
        );

        session()->put('login_at', now()->getTimestamp());
    }
}
