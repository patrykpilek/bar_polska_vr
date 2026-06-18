import { Deferred, Head } from '@inertiajs/react';
import { ActivityList } from '@/components/games/dashboard/activity-list';
import { GamesShortcutCard } from '@/components/games/dashboard/games-shortcut-card';
import { OverviewEvents } from '@/components/games/dashboard/overview-events';
import { PendingSummaryCard } from '@/components/games/dashboard/pending-summary-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type {
    ActivityItem,
    BreadcrumbItem,
    OverviewUpcomingEvent,
    PendingRequestsSummary,
} from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Panel', href: dashboard() }];

interface Props {
    moderatesGames: boolean;
    upcomingEvents?: OverviewUpcomingEvent[];
    recentActivity?: ActivityItem[];
    pendingSummary?: PendingRequestsSummary;
}

export default function Dashboard({
    moderatesGames,
    upcomingEvents,
    recentActivity,
    pendingSummary,
}: Props) {
    useFlash();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Panel" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 p-4 md:p-6">
                <section className="flex flex-col gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Nadchodzące wydarzenia
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Spotkania w społecznościach, do których należysz.
                        </p>
                    </div>

                    <Deferred
                        data="upcomingEvents"
                        fallback={<EventsSkeleton />}
                    >
                        <OverviewEvents events={upcomingEvents ?? []} />
                    </Deferred>
                </section>

                {moderatesGames && (
                    <section className="flex flex-col gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold">
                                Szybki dostęp
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Prośby oczekujące w grach, które moderujesz.
                            </p>
                        </div>

                        <Deferred
                            data="pendingSummary"
                            fallback={<RowSkeleton />}
                        >
                            <PendingSummaryCard
                                pendingCount={
                                    pendingSummary?.pending_count ?? 0
                                }
                            />
                        </Deferred>
                    </section>
                )}

                <section className="flex flex-col gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold">
                            Ostatnia aktywność
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Twoja historia w społecznościach.
                        </p>
                    </div>

                    <Deferred
                        data="recentActivity"
                        fallback={<ActivitySkeleton />}
                    >
                        <ActivityList items={recentActivity ?? []} />
                    </Deferred>
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-2xl font-semibold">Moje gry</h2>
                    <GamesShortcutCard />
                </section>
            </div>
        </AppLayout>
    );
}

function EventsSkeleton() {
    return (
        <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-3 rounded-xl border p-4"
                >
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-9 w-full" />
                </div>
            ))}
        </div>
    );
}

function ActivitySkeleton() {
    return (
        <div className="flex flex-col divide-y rounded-xl border">
            {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 p-4">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <div className="flex flex-1 flex-col gap-2">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/4" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function RowSkeleton() {
    return (
        <div className="flex items-center gap-4 rounded-xl border p-4">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-9 w-28" />
        </div>
    );
}
