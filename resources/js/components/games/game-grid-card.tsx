import { Link } from '@inertiajs/react';
import { ImageOff, Users } from 'lucide-react';
import { GameCreatorByline } from '@/components/games/game-creator-byline';
import { GAME_CATEGORY_LABELS } from '@/lib/game-categories';
import { show } from '@/routes/games';
import type { PublicGameCard } from '@/types/games';

export function GameGridCard({ game }: { game: PublicGameCard }) {
    const cover = game.cover_url ?? game.cover_thumb_url;

    return (
        <article className="flex flex-col items-start justify-between">
            <div className="relative w-full">
                {cover ? (
                    <img
                        alt={game.name}
                        src={cover}
                        loading="lazy"
                        className="aspect-video w-full rounded-2xl bg-gray-50 object-cover sm:aspect-2/1 lg:aspect-3/2 dark:bg-gray-800"
                    />
                ) : (
                    <div className="flex aspect-video w-full items-center justify-center rounded-2xl bg-gray-50 text-gray-600 sm:aspect-2/1 lg:aspect-3/2 dark:bg-gray-800 dark:text-gray-400">
                        <ImageOff className="size-8" />
                    </div>
                )}
                <div className="absolute inset-0 rounded-2xl inset-ring inset-ring-gray-900/10 dark:inset-ring-white/10" />
            </div>
            <div className="flex max-w-xl grow flex-col">
                <div className="mt-8 flex items-center gap-x-4 text-xs">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                        <Users className="size-4" />
                        {game.members_count} członków
                    </span>
                    {game.category && (
                        <span className="rounded-full bg-gray-100 px-3 py-1.5 font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {GAME_CATEGORY_LABELS[game.category]}
                        </span>
                    )}
                </div>
                <div className="group relative grow">
                    <h3 className="mt-3 text-lg/6 font-semibold text-gray-900 group-hover:text-gray-600 dark:text-white dark:group-hover:text-gray-400">
                        <Link href={show(game.slug)}>
                            <span className="absolute inset-0" />
                            {game.name}
                        </Link>
                    </h3>
                    {game.short_description && (
                        <p className="mt-5 line-clamp-3 text-sm/6 text-gray-600 dark:text-gray-400">
                            {game.short_description}
                        </p>
                    )}
                </div>
                <div className="relative mt-8 justify-self-end">
                    <GameCreatorByline creator={game.creator} />
                </div>
            </div>
        </article>
    );
}
