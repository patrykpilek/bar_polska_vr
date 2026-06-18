import { Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    CalendarDays,
    Settings,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/Pages/GameMembershipController';
import { GameCover } from '@/components/games/dashboard/game-cover';
import { RsvpButtons } from '@/components/games/events/rsvp-buttons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatPolishLongDateTime } from '@/lib/format-date';
import { manage, members } from '@/routes/dashboard/games';
import { index as events } from '@/routes/dashboard/games/events';
import { show } from '@/routes/games';
import type { DashboardUpcomingEvent, UserGameCard as UserGame } from '@/types';

export function UserGameCard({ game }: { game: UserGame }) {
    const [cancelling, setCancelling] = useState(false);

    function cancelRequest() {
        router.delete(destroy(game.slug), {
            preserveScroll: true,
            onStart: () => setCancelling(true),
            onFinish: () => setCancelling(false),
        });
    }

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <GameCover url={game.cover_thumb_url} alt={game.name} />
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="leading-tight font-semibold">{game.name}</h3>
                    <RoleBadge game={game} />
                </div>

                {game.role === 'pending' ? (
                    game.short_description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                            {game.short_description}
                        </p>
                    )
                ) : (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="size-4" />
                        {game.members_count} członków
                    </div>
                )}

                <UpcomingEvents events={game.upcoming_events} />

                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    <CardActions
                        game={game}
                        cancelling={cancelling}
                        onCancel={cancelRequest}
                    />
                </div>
            </div>
        </Card>
    );
}

function RoleBadge({ game }: { game: UserGame }) {
    if (game.role === 'moderator') {
        return (
            <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                <Badge
                    variant="outline"
                    className="border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400"
                >
                    Moderator
                </Badge>
                {game.pending_count > 0 && (
                    <Badge
                        variant="outline"
                        className="border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                    >
                        {game.pending_count} oczekujących
                    </Badge>
                )}
            </div>
        );
    }

    if (game.role === 'member') {
        return (
            <Badge
                variant="outline"
                className="shrink-0 border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
            >
                Członek
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className="shrink-0 border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
        >
            Oczekuje na akceptację
        </Badge>
    );
}

function UpcomingEvents({ events }: { events?: DashboardUpcomingEvent[] }) {
    if (!events || events.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 border-t pt-3">
            {events.map((event) => (
                <div key={event.id} className="flex flex-col gap-2">
                    <div className="flex items-start gap-1.5 text-sm">
                        <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div>
                            <p className="leading-tight font-medium">
                                {event.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {formatPolishLongDateTime(event.starts_at)}
                            </p>
                        </div>
                    </div>
                    <RsvpButtons
                        token={event.token}
                        response={event.response}
                    />
                </div>
            ))}
        </div>
    );
}

function CardActions({
    game,
    cancelling,
    onCancel,
}: {
    game: UserGame;
    cancelling: boolean;
    onCancel: () => void;
}) {
    if (game.role === 'moderator') {
        return (
            <>
                <Button asChild size="sm">
                    <Link href={manage(game.slug)}>
                        <Settings className="mr-1 size-4" />
                        Zarządzaj grą
                    </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                    <Link href={members(game.slug)}>
                        <UserPlus className="mr-1 size-4" />
                        Prośby o dołączenie
                    </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                    <Link href={events(game.slug)}>
                        <CalendarDays className="mr-1 size-4" />
                        Wydarzenia
                    </Link>
                </Button>
            </>
        );
    }

    if (game.role === 'member') {
        return (
            <Button asChild variant="outline" size="sm">
                <Link href={show(game.slug)}>Zobacz społeczność</Link>
            </Button>
        );
    }

    return (
        <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={onCancel}
            disabled={cancelling}
        >
            <X className="mr-1 size-4" />
            Anuluj prośbę
        </Button>
    );
}
