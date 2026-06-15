import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy,
    store,
} from '@/actions/App/Http/Controllers/Pages/GameMembershipController';
import type { GameMembership } from '@/types';

export type MembershipUiState = 'guest' | 'none' | 'pending' | 'member';

interface UseMembership {
    state: MembershipUiState;
    processing: boolean;
    join: () => void;
    leave: () => void;
}

export function useMembership(
    slug: string,
    membership: GameMembership,
): UseMembership {
    const { auth } = usePage().props;
    const [processing, setProcessing] = useState(false);

    const state: MembershipUiState = auth.user ? membership.status : 'guest';

    function join(): void {
        router.post(
            store(slug),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
            },
        );
    }

    function leave(): void {
        router.delete(destroy(slug), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    }

    return { state, processing, join, leave };
}
