import { Head, Link, router } from '@inertiajs/react';
import { CalendarPlus, CalendarX2 } from 'lucide-react';
import { useState } from 'react';
import { EventCard } from '@/components/games/events/event-card';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { manage } from '@/routes/dashboard/games';
import { create, destroy } from '@/routes/dashboard/games/events';
import type { BreadcrumbItem, GameEventSummary } from '@/types';

interface GameSummary {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    game: GameSummary;
    upcomingEvents: GameEventSummary[];
    pastEvents: GameEventSummary[];
}

export default function EventsIndex({
    game,
    upcomingEvents,
    pastEvents,
}: Props) {
    useFlash();

    const [cancelling, setCancelling] = useState<GameEventSummary | null>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
        { title: 'Wydarzenia', href: create(game.slug) },
    ];

    function confirmCancel() {
        if (!cancelling) {
            return;
        }

        router.delete(destroy([game.slug, cancelling.id]).url, {
            preserveScroll: true,
            onFinish: () => setCancelling(null),
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Wydarzenia – ${game.name}`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Wydarzenia</h1>
                        <p className="text-sm text-muted-foreground">
                            Twórz wydarzenia i zapraszaj społeczność mailowo.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={create(game.slug)}>
                            <CalendarPlus className="mr-1 size-4" />
                            Nowe wydarzenie
                        </Link>
                    </Button>
                </div>

                <Tabs defaultValue="upcoming" className="gap-6">
                    <TabsList variant="line">
                        <TabsTrigger value="upcoming">
                            Nadchodzące ({upcomingEvents.length})
                        </TabsTrigger>
                        <TabsTrigger value="past">
                            Minione ({pastEvents.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="upcoming">
                        {upcomingEvents.length === 0 ? (
                            <EmptyState />
                        ) : (
                            <div className="flex flex-col gap-4">
                                {upcomingEvents.map((event) => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        gameSlug={game.slug}
                                        onCancel={setCancelling}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="past">
                        {pastEvents.length === 0 ? (
                            <EmptyState />
                        ) : (
                            <div className="flex flex-col gap-4">
                                {pastEvents.map((event) => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        gameSlug={game.slug}
                                        onCancel={setCancelling}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            <AlertDialog
                open={cancelling !== null}
                onOpenChange={(open) => !open && setCancelling(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Odwołać wydarzenie?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Zaproszeni członkowie otrzymają e-mail z informacją
                            o odwołaniu. Tej operacji nie można cofnąć.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Wróć</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmCancel}>
                            Odwołaj wydarzenie
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
            <CalendarX2 className="size-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
                Brak wydarzeń w tej kategorii.
            </p>
        </div>
    );
}
