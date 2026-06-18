import { Deferred, Head, Link } from '@inertiajs/react';
import { Gamepad2 } from 'lucide-react';
import { ModeratedGameCard } from '@/components/games/dashboard/moderated-game-card';
import { MyGameCard } from '@/components/games/dashboard/my-game-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { index as gamesIndex } from '@/routes/games';
import type {
    BreadcrumbItem,
    DashboardGameCard,
    ModeratedGameCard as ModeratedGame,
} from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel', href: dashboard() },
    { title: 'Moje gry', href: dashboardGames() },
];

interface Props {
    memberGames?: DashboardGameCard[];
    pendingGames?: DashboardGameCard[];
    moderatedGames?: ModeratedGame[];
}

export default function DashboardGames({
    memberGames,
    pendingGames,
    moderatedGames,
}: Props) {
    useFlash();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Moje gry" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 p-4 md:p-6">
                <section className="flex flex-col gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Moje gry</h1>
                        <p className="text-sm text-muted-foreground">
                            Społeczności, do których należysz lub czekasz na
                            akceptację.
                        </p>
                    </div>

                    <Deferred
                        data={['memberGames', 'pendingGames']}
                        fallback={<CardsSkeleton />}
                    >
                        <MyGamesSection
                            memberGames={memberGames ?? []}
                            pendingGames={pendingGames ?? []}
                        />
                    </Deferred>
                </section>

                <Deferred
                    data="moderatedGames"
                    fallback={<CardsSkeleton count={2} />}
                >
                    <ModeratedSection games={moderatedGames ?? []} />
                </Deferred>
            </div>
        </AppLayout>
    );
}

function MyGamesSection({
    memberGames,
    pendingGames,
}: {
    memberGames: DashboardGameCard[];
    pendingGames: DashboardGameCard[];
}) {
    if (memberGames.length === 0 && pendingGames.length === 0) {
        return <EmptyState />;
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memberGames.map((game) => (
                <MyGameCard key={game.id} game={game} variant="member" />
            ))}
            {pendingGames.map((game) => (
                <MyGameCard key={game.id} game={game} variant="pending" />
            ))}
        </div>
    );
}

function ModeratedSection({ games }: { games: ModeratedGame[] }) {
    if (games.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-4">
            <div>
                <h2 className="text-2xl font-semibold">Gry, które moderuję</h2>
                <p className="text-sm text-muted-foreground">
                    Zarządzaj treścią i społecznością swoich gier.
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {games.map((game) => (
                    <ModeratedGameCard key={game.id} game={game} />
                ))}
            </div>
        </section>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
            <Gamepad2 className="size-10 text-muted-foreground" />
            <div>
                <p className="font-medium">
                    Nie należysz jeszcze do żadnej społeczności
                </p>
                <p className="text-sm text-muted-foreground">
                    Przeglądaj gry i dołącz do społeczności, która Cię
                    interesuje.
                </p>
            </div>
            <Button asChild>
                <Link href={gamesIndex()}>Przeglądaj gry</Link>
            </Button>
        </div>
    );
}

function CardsSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col overflow-hidden rounded-xl border"
                >
                    <Skeleton className="aspect-video w-full rounded-none" />
                    <div className="flex flex-col gap-2 p-4">
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="mt-1 h-8 w-32" />
                    </div>
                </div>
            ))}
        </div>
    );
}
