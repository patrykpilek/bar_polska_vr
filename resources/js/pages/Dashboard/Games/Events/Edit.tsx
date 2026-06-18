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
import type { BreadcrumbItem, GameEventStatus } from '@/types';

interface GameSummary {
    id: number;
    name: string;
    slug: string;
}

interface EditableEvent {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    ends_at: string | null;
    max_attendees: number | null;
    status: GameEventStatus;
}

interface Props {
    game: GameSummary;
    event: EditableEvent;
}

export default function EditEvent({ game, event }: Props) {
    useFlash();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
        { title: 'Wydarzenia', href: index(game.slug) },
        { title: event.title, href: index(game.slug) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edytuj wydarzenie – ${game.name}`} />

            <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Edytuj wydarzenie</CardTitle>
                        <CardDescription>
                            Zmiany w opublikowanym wydarzeniu wyślą
                            powiadomienie do zaproszonych członków.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EventForm gameSlug={game.slug} event={event} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
