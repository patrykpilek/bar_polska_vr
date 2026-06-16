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
                    className="aspect-[21/9] w-full rounded-2xl bg-gray-50 object-cover inset-ring inset-ring-gray-900/10 dark:bg-gray-800 dark:inset-ring-white/10"
                />
            ) : (
                <div className="flex aspect-[21/9] w-full items-center justify-center rounded-2xl bg-gray-50 text-gray-600 inset-ring inset-ring-gray-900/10 dark:bg-gray-800 dark:text-gray-400 dark:inset-ring-white/10">
                    <ImageOff className="size-10" />
                </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight text-pretty text-gray-900 sm:text-4xl dark:text-white">
                        {game.name}
                    </h1>
                    {game.short_description && (
                        <p className="max-w-2xl text-lg/8 text-gray-600 dark:text-gray-400">
                            {game.short_description}
                        </p>
                    )}
                    <div className="flex items-center gap-1.5 pt-1 text-sm text-gray-600 dark:text-gray-400">
                        <Users className="size-4" />
                        {memberCount} członków
                    </div>
                </div>

                <JoinCommunityButton game={game} membership={membership} />
            </div>
        </div>
    );
}
