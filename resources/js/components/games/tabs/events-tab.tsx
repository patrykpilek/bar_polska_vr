import { Deferred } from '@inertiajs/react';
import { CalendarClock, CalendarDays, Clapperboard } from 'lucide-react';
import { RelativeDate } from '@/components/relative-date';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useInitials } from '@/hooks/use-initials';
import { formatPolishLongDateTime } from '@/lib/format-date';
import type { GameEventFeedItem } from '@/types';

export function EventsTab({ events }: { events?: GameEventFeedItem[] }) {
    return (
        <Deferred data="events" fallback={<EventsSkeleton />}>
            <EventsList events={events ?? []} />
        </Deferred>
    );
}

function EventsList({ events }: { events: GameEventFeedItem[] }) {
    const getInitials = useInitials();

    if (events.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 py-16 text-center dark:border-gray-700">
                <CalendarClock className="size-8 text-gray-600 dark:text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Brak nadchodzących wydarzeń.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto flow-root max-w-xl">
            <ul role="list" className="-mb-8">
                {events.map((event, index) => (
                    <li key={event.id}>
                        <div className="relative pb-8">
                            {index !== events.length - 1 && (
                                <span
                                    aria-hidden="true"
                                    className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                                />
                            )}

                            <div className="relative flex items-start space-x-3">
                                <div className="relative">
                                    <Avatar
                                        size="lg"
                                        className="ring-8 ring-white dark:ring-gray-900"
                                    >
                                        <AvatarFallback>
                                            {getInitials(event.author.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="absolute -right-1 -bottom-0.5 rounded-tl bg-white px-0.5 py-px dark:bg-gray-900">
                                        <Clapperboard className="size-5 text-indigo-600 dark:text-indigo-400" />
                                    </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="text-sm">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {event.author.name}
                                        </span>{' '}
                                        <span className="text-gray-600 dark:text-gray-400">
                                            utworzył(a){' '}
                                            <RelativeDate
                                                value={event.created_at}
                                            />
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                                        {event.title}
                                    </p>

                                    {event.description && (
                                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                            {event.description}
                                        </p>
                                    )}

                                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400">
                                        <CalendarDays className="size-4" />
                                        {formatPolishLongDateTime(
                                            event.starts_at,
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function EventsSkeleton() {
    return (
        <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-start space-x-3">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </div>
            ))}
        </div>
    );
}
