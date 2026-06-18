import { Deferred, Head } from '@inertiajs/react';
import { CalendarClock } from 'lucide-react';
import { EventStatusBadge } from '@/components/games/events/event-status-badge';
import { RsvpSummary } from '@/components/games/events/rsvp-summary';
import { RelativeDate } from '@/components/relative-date';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFlash } from '@/hooks/use-flash';
import { useInitials } from '@/hooks/use-initials';
import AppLayout from '@/layouts/app-layout';
import { formatPolishLongDateTime } from '@/lib/format-date';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { manage } from '@/routes/dashboard/games';
import { index } from '@/routes/dashboard/games/events';
import type {
    BreadcrumbItem,
    GameEventRsvpDetail,
    GameEventSummary,
    RsvpResponse,
} from '@/types';

interface GameSummary {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    game: GameSummary;
    event: GameEventSummary;
    rsvps?: GameEventRsvpDetail[];
}

const RESPONSE_LABELS: Record<RsvpResponse, string> = {
    yes: 'Będę',
    no: 'Nie będę',
    pending: 'Oczekuje',
};

const RESPONSE_CLASSES: Record<RsvpResponse, string> = {
    yes: 'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400',
    no: 'border-destructive text-destructive',
    pending: 'text-muted-foreground',
};

export default function ShowEvent({ game, event, rsvps }: Props) {
    useFlash();
    const getInitials = useInitials();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
        { title: 'Wydarzenia', href: index(game.slug) },
        { title: event.title, href: index(game.slug) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${event.title} – ${game.name}`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-2xl">
                                {event.title}
                            </CardTitle>
                            <EventStatusBadge status={event.status} />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <CalendarClock className="size-4" />
                            {formatPolishLongDateTime(event.starts_at)}
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        {event.description && (
                            <p className="text-sm whitespace-pre-line text-muted-foreground">
                                {event.description}
                            </p>
                        )}
                        <RsvpSummary
                            counts={event.rsvp_counts}
                            maxAttendees={event.max_attendees}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Odpowiedzi</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Deferred data="rsvps" fallback={<RsvpsSkeleton />}>
                            <RsvpList
                                rsvps={rsvps ?? []}
                                getInitials={getInitials}
                            />
                        </Deferred>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

function RsvpList({
    rsvps,
    getInitials,
}: {
    rsvps: GameEventRsvpDetail[];
    getInitials: (name: string) => string;
}) {
    if (rsvps.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Nikt nie został jeszcze zaproszony.
            </p>
        );
    }

    return (
        <ul className="flex flex-col divide-y">
            {rsvps.map((rsvp) => (
                <li
                    key={rsvp.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                        {getInitials(rsvp.user.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{rsvp.user.name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                            {rsvp.user.email}
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                        <Badge
                            variant="outline"
                            className={cn(RESPONSE_CLASSES[rsvp.response])}
                        >
                            {RESPONSE_LABELS[rsvp.response]}
                        </Badge>
                        {rsvp.responded_at && (
                            <span className="text-xs text-muted-foreground">
                                <RelativeDate value={rsvp.responded_at} />
                            </span>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}

function RsvpsSkeleton() {
    return (
        <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                    <Skeleton className="size-9 rounded-full" />
                    <div className="flex flex-1 flex-col gap-1">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                </div>
            ))}
        </div>
    );
}
