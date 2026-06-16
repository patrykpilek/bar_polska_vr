import { Link, router } from '@inertiajs/react';
import { CalendarClock, Users, X } from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/Pages/GameMembershipController';
import { GameCover } from '@/components/games/dashboard/game-cover';
import { RsvpButtons } from '@/components/games/events/rsvp-buttons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatPolishLongDateTime } from '@/lib/format-date';
import { show } from '@/routes/games';
import type { DashboardGameCard } from '@/types';

export function MyGameCard({
    game,
    variant,
}: {
    game: DashboardGameCard;
    variant: 'member' | 'pending';
}) {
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
                    {variant === 'member' ? (
                        <Badge
                            variant="outline"
                            className="shrink-0 border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                        >
                            Członek
                        </Badge>
                    ) : (
                        <Badge
                            variant="outline"
                            className="shrink-0 border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        >
                            Oczekuje na akceptację
                        </Badge>
                    )}
                </div>

                {variant === 'member' ? (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="size-4" />
                        {game.members_count} członków
                    </div>
                ) : (
                    game.short_description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                            {game.short_description}
                        </p>
                    )
                )}

                {variant === 'member' &&
                    game.upcoming_events &&
                    game.upcoming_events.length > 0 && (
                        <div className="flex flex-col gap-3 border-t pt-3">
                            {game.upcoming_events.map((event) => (
                                <div
                                    key={event.id}
                                    className="flex flex-col gap-2"
                                >
                                    <div className="flex items-start gap-1.5 text-sm">
                                        <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                        <div>
                                            <p className="leading-tight font-medium">
                                                {event.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatPolishLongDateTime(
                                                    event.starts_at,
                                                )}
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
                    )}

                <div className="mt-auto pt-1">
                    {variant === 'member' ? (
                        <Button asChild variant="outline" size="sm">
                            <Link href={show(game.slug)}>
                                Zobacz społeczność
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={cancelRequest}
                            disabled={cancelling}
                        >
                            <X className="mr-1 size-4" />
                            Anuluj prośbę
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
}
