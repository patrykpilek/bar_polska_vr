<?php

namespace App\Actions\Admin;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;

class CreateUser
{
    /**
     * Create a new user from validated admin input.
     *
     * @param  array{name: string, email: string, password: string, email_verified?: bool, send_password_reset?: bool}  $data
     */
    public function __invoke(array $data): User
    {
        return DB::transaction(function () use ($data): User {
            $user = new User;

            $user->forceFill([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'email_verified_at' => ($data['email_verified'] ?? false) ? now() : null,
            ])->save();

            if ($data['send_password_reset'] ?? false) {
                Password::sendResetLink(['email' => $user->email]);
            }

            return $user;
        });
    }
}
