import { Deferred } from '@inertiajs/react';
import { CalendarClock } from 'lucide-react';
import { MeetingCard } from '@/components/games/meeting-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { GameMeeting } from '@/types';

export function MeetingsTab({ meetings }: { meetings?: GameMeeting[] }) {
    return (
        <Deferred data="meetings" fallback={<MeetingsSkeleton />}>
            <MeetingsList meetings={meetings ?? []} />
        </Deferred>
    );
}

function MeetingsList({ meetings }: { meetings: GameMeeting[] }) {
    if (meetings.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 py-16 text-center">
                <CalendarClock className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                    Brak nadchodzących spotkań.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {meetings.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
        </div>
    );
}

function MeetingsSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-32 w-full rounded-xl" />
            ))}
        </div>
    );
}
