import { ImageOff, Users } from 'lucide-react';
import { JoinCommunityButton } from '@/components/games/join-community-button';
import type { Game, GameMembership } from '@/types';

export function GameHero({
    game,
    membership,
}: {
    game: Game;
    membership: GameMembership;
}) {
    const memberCount = game.members_count ?? 0;

    return (
        <div className="flex flex-col gap-8">
            {game.cover_url ? (
                <img
                    alt={game.name}
                    src={game.cover_url}
                    className="aspect-[21/9] w-full rounded-2xl bg-muted object-cover inset-ring inset-ring-border"
                />
            ) : (
                <div className="flex aspect-[21/9] w-full items-center justify-center rounded-2xl bg-muted text-muted-foreground inset-ring inset-ring-border">
                    <ImageOff className="size-10" />
                </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight text-pretty text-foreground sm:text-4xl">
                        {game.name}
                    </h1>
                    {game.short_description && (
                        <p className="max-w-2xl text-lg/8 text-muted-foreground">
                            {game.short_description}
                        </p>
                    )}
                    <div className="flex items-center gap-1.5 pt-1 text-sm text-muted-foreground">
                        <Users className="size-4" />
                        {memberCount} członków
                    </div>
                </div>

                <JoinCommunityButton game={game} membership={membership} />
            </div>
        </div>
    );
}
