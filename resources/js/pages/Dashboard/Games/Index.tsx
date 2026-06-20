import { Deferred, Head, Link } from '@inertiajs/react';
import { Gamepad2, Plus } from 'lucide-react';
import { suggest } from '@/actions/App/Http/Controllers/Pages/GameController';
import { UserGameCard } from '@/components/games/dashboard/user-game-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { index as gamesIndex } from '@/routes/games';
import type { BreadcrumbItem, UserGameCard as UserGame } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel', href: dashboard() },
    { title: 'Moje gry', href: dashboardGames() },
];

interface Props {
    games?: UserGame[];
}

export default function DashboardGames({ games }: Props) {
    useFlash();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Moje gry" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Moje gry</h1>
                        <p className="text-sm text-muted-foreground">
                            Społeczności, do których należysz, czekasz na
                            akceptację lub które moderujesz.
                        </p>
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full sm:w-auto"
                    >
                        <Link href={suggest()}>
                            <Plus className="size-4" />
                            Zaproponuj grę
                        </Link>
                    </Button>
                </div>

                <Deferred data="games" fallback={<CardsSkeleton />}>
                    <GamesGrid games={games ?? []} />
                </Deferred>
            </div>
        </AppLayout>
    );
}

function GamesGrid({ games }: { games: UserGame[] }) {
    if (games.length === 0) {
        return <EmptyState />;
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => (
                <UserGameCard key={game.id} game={game} />
            ))}
        </div>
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
