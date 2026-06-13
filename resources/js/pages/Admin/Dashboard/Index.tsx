import { Deferred, Head } from '@inertiajs/react';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AdminLayout from '@/layouts/admin-layout';
import {
    UserOverviewCards,
    UserOverviewCardsSkeleton,
} from '@/pages/Admin/Dashboard/user-overview-cards';
import type { UserStatistics } from '@/pages/Admin/Dashboard/user-overview-cards';
import { dashboard as dashboardIndex } from '@/routes/admin';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboardIndex(),
    },
];

interface Props {
    userStatistics?: UserStatistics;
}

export default function Index({ userStatistics }: Props) {
    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="@container/main flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold">Users Overview</h2>
                    <Deferred
                        data="userStatistics"
                        fallback={<UserOverviewCardsSkeleton />}
                    >
                        <UserOverviewCards statistics={userStatistics!} />
                    </Deferred>
                </section>
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
                    <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                </div>
            </div>
        </AdminLayout>
    );
}
