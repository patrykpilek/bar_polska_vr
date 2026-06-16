import { Link } from '@inertiajs/react';
import { CalendarClock, Pencil, X } from 'lucide-react';
import { EventStatusBadge } from '@/components/games/events/event-status-badge';
import { RsvpSummary } from '@/components/games/events/rsvp-summary';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatPolishLongDateTime } from '@/lib/format-date';
import { edit, show } from '@/routes/dashboard/games/events';
import type { GameEventSummary } from '@/types';

export function EventCard({
    event,
    gameSlug,
    onCancel,
}: {
    event: GameEventSummary;
    gameSlug: string;
    onCancel: (event: GameEventSummary) => void;
}) {
    return (
        <Card>
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="leading-tight font-semibold">
                        {event.title}
                    </h3>
                    <EventStatusBadge status={event.status} />
                </div>

                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarClock className="size-4" />
                    {formatPolishLongDateTime(event.starts_at)}
                </div>

                {event.status !== 'cancelled' && (
                    <RsvpSummary
                        counts={event.rsvp_counts}
                        maxAttendees={event.max_attendees}
                    />
                )}

                <div className="mt-1 flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link href={show([gameSlug, event.id])}>
                            Lista odpowiedzi
                        </Link>
                    </Button>
                    {event.status !== 'cancelled' && (
                        <>
                            <Button asChild variant="outline" size="sm">
                                <Link href={edit([gameSlug, event.id])}>
                                    <Pencil className="mr-1 size-4" />
                                    Edytuj
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => onCancel(event)}
                            >
                                <X className="mr-1 size-4" />
                                Odwołaj
                            </Button>
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
