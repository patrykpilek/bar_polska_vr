import { CalendarClock, ExternalLink, MapPin, Users } from 'lucide-react';
import { RelativeDate } from '@/components/relative-date';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { GameMeeting } from '@/types';

export function MeetingCard({ meeting }: { meeting: GameMeeting }) {
    return (
        <Card className="gap-4">
            <CardHeader>
                <CardTitle className="text-base text-foreground">
                    {meeting.title}
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5">
                    <CalendarClock className="size-4" />
                    <RelativeDate value={meeting.starts_at} />
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
                {meeting.description && (
                    <p className="text-foreground/80">{meeting.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    {meeting.location && (
                        <span className="flex items-center gap-1.5">
                            <MapPin className="size-4" />
                            {meeting.location}
                        </span>
                    )}
                    {meeting.capacity !== null && (
                        <span className="flex items-center gap-1.5">
                            <Users className="size-4" />
                            {meeting.capacity} miejsc
                        </span>
                    )}
                    {meeting.url && (
                        <a
                            href={meeting.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Dołącz do spotkania: ${meeting.title}`}
                            className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                            <ExternalLink className="size-4" />
                            Dołącz
                        </a>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
