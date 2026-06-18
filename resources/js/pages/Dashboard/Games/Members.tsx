import { Deferred, Head, router } from '@inertiajs/react';
import {
    approve,
    reject,
    remove,
} from '@/actions/App/Http/Controllers/Pages/GameMembershipManagementController';
import { CommunitySkeleton } from '@/components/games/community/community-skeleton';
import { Members as MembersList } from '@/components/games/community/members';
import { PendingRequests } from '@/components/games/community/pending-requests';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { manage, members as membersRoute } from '@/routes/dashboard/games';
import type {
    BreadcrumbItem,
    GameMemberDetail,
    PendingMembership,
} from '@/types';

interface ManagedGame {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    game: ManagedGame;
    pendingMemberships?: PendingMembership[];
    members?: GameMemberDetail[];
}

export default function Members({ game, pendingMemberships, members }: Props) {
    useFlash();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
        { title: 'Społeczność', href: membersRoute(game.slug) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Społeczność – ${game.name}`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold">{game.name}</h1>
                    <p className="text-sm text-muted-foreground">
                        Zarządzaj członkami społeczności i prośbami o
                        dołączenie.
                    </p>
                </div>

                <Deferred
                    data="pendingMemberships"
                    fallback={<CommunitySkeleton />}
                >
                    <PendingRequests
                        pendingMemberships={pendingMemberships ?? []}
                        onApprove={(membership) =>
                            router.post(
                                approve([game.slug, membership.id]),
                                {},
                                { preserveScroll: true },
                            )
                        }
                        onReject={(membership) =>
                            router.post(
                                reject([game.slug, membership.id]),
                                {},
                                { preserveScroll: true },
                            )
                        }
                    />
                </Deferred>

                <Deferred data="members" fallback={<CommunitySkeleton />}>
                    <MembersList
                        members={members ?? []}
                        onRemove={(member) =>
                            router.delete(remove([game.slug, member.id]).url, {
                                preserveScroll: true,
                            })
                        }
                    />
                </Deferred>
            </div>
        </AppLayout>
    );
}
