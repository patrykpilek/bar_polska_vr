import { Head } from '@inertiajs/react';
import { EventForm } from '@/components/games/events/event-form';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { manage } from '@/routes/dashboard/games';
import { index } from '@/routes/dashboard/games/events';
import type { BreadcrumbItem } from '@/types';

interface GameSummary {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    game: GameSummary;
}

export default function CreateEvent({ game }: Props) {
    useFlash();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
        { title: 'Wydarzenia', href: index(game.slug) },
        { title: 'Nowe', href: index(game.slug) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Nowe wydarzenie – ${game.name}`} />

            <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Nowe wydarzenie</CardTitle>
                        <CardDescription>
                            Po opublikowaniu wszyscy członkowie społeczności
                            otrzymają zaproszenie e-mailem.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EventForm gameSlug={game.slug} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
