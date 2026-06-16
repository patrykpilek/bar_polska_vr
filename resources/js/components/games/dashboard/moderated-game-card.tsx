import { Link } from '@inertiajs/react';
import { CalendarDays, Settings, UserPlus, Users } from 'lucide-react';
import { GameCover } from '@/components/games/dashboard/game-cover';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { manage, members } from '@/routes/dashboard/games';
import { index as events } from '@/routes/dashboard/games/events';
import type { ModeratedGameCard as ModeratedGame } from '@/types';

export function ModeratedGameCard({ game }: { game: ModeratedGame }) {
    return (
        <Card className="gap-0 overflow-hidden py-0">
            <GameCover url={game.cover_thumb_url} alt={game.name} />
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="leading-tight font-semibold">{game.name}</h3>
                    {game.pending_count > 0 && (
                        <Badge
                            variant="outline"
                            className="shrink-0 border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        >
                            {game.pending_count} oczekujących
                        </Badge>
                    )}
                </div>

                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Users className="size-4" />
                    {game.members_count} członków
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-1">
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
                </div>
            </div>
        </Card>
    );
}
