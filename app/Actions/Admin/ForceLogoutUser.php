<?php

namespace App\Actions\Admin;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class ForceLogoutUser
{
    /**
     * Terminate all of the user's sessions except the given session id.
     *
     * Returns the number of sessions that were revoked.
     */
    public function __invoke(User $user, string $exceptSessionId): int
    {
        return DB::transaction(
            fn (): int => $user->sessions()
                ->whereKeyNot($exceptSessionId)
                ->delete()
        );
    }
}
