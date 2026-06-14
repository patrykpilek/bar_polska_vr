<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Seed the application's roles and permissions.
     */
    public function run(): void
    {
        app()->make(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'users.view',
            'users.create',
            'users.update',
            'users.delete',
            'games.view',
            'games.create',
            'games.update',
            'games.delete',
            'groups.view',
            'groups.moderate',
            'meetups.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->syncPermissions(Permission::all());

        $moderator = Role::firstOrCreate(['name' => 'moderator']);
        $moderator->syncPermissions(
            Permission::query()
                ->where('name', 'like', 'games.%')
                ->orWhere('name', 'like', 'groups.%')
                ->get()
        );

        Role::firstOrCreate(['name' => 'user']);
    }
}
