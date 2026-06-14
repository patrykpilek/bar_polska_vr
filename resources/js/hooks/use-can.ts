import { usePage } from '@inertiajs/react';

export function useCan() {
    const { auth } = usePage().props;

    function can(permission: string): boolean {
        return auth.permissions?.includes(permission) ?? false;
    }

    function hasRole(role: string): boolean {
        return auth.roles?.includes(role) ?? false;
    }

    return { can, hasRole };
}
