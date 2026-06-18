import { Link } from '@inertiajs/react';
import { CalendarClock } from 'lucide-react';
import { RsvpButtons } from '@/components/games/events/rsvp-buttons';
import { Card } from '@/components/ui/card';
import { formatPolishLongDateTime } from '@/lib/format-date';
import { show as gameShow } from '@/routes/games';
import type { OverviewUpcomingEvent } from '@/types';

export function OverviewEvents({ events }: { events: OverviewUpcomingEvent[] }) {
    if (events.length === 0) {
        return (
            <Card className="flex flex-col items-center gap-3 border-dashed py-12 text-center">
                <CalendarClock className="size-8 text-muted-foreground" />
                <div>
                    <p className="font-medium">Brak nadchodzących wydarzeń</p>
                    <p className="text-sm text-muted-foreground">
                        Gdy moderatorzy Twoich społeczności zaplanują
                        spotkania, pojawią się tutaj.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {events.map((event) => (
                <Card key={event.id} className="gap-3 p-4">
                    <div className="flex flex-col gap-1">
                        <h3 className="leading-tight font-semibold">
                            {event.title}
                        </h3>
                        <Link
                            href={gameShow({ slug: event.game_slug })}
                            className="text-sm text-muted-foreground hover:text-foreground hover:underline"
                        >
                            {event.game_name}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                            {formatPolishLongDateTime(event.starts_at)}
                        </p>
                    </div>
                    <RsvpButtons
                        token={event.token}
                        response={event.response}
                    />
                </Card>
            ))}
        </div>
    );
}
