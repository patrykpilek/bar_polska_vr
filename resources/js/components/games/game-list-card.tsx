import { Link } from '@inertiajs/react';
import { ImageOff, Users } from 'lucide-react';
import { GameCreatorByline } from '@/components/games/game-creator-byline';
import { GAME_CATEGORY_LABELS } from '@/lib/game-categories';
import { show } from '@/routes/games';
import type { PublicGameCard } from '@/types/games';

export function GameListCard({ game }: { game: PublicGameCard }) {
    const cover = game.cover_url ?? game.cover_thumb_url;

    return (
        <article className="relative isolate flex flex-col gap-8 lg:flex-row">
            <div className="relative aspect-video sm:aspect-2/1 lg:aspect-square lg:w-64 lg:shrink-0">
                {cover ? (
                    <img
                        alt={game.name}
                        src={cover}
                        loading="lazy"
                        className="absolute inset-0 size-full rounded-2xl bg-gray-50 object-cover dark:bg-gray-800"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        <ImageOff className="size-8" />
                    </div>
                )}
                <div className="absolute inset-0 rounded-2xl inset-ring inset-ring-gray-900/10 dark:inset-ring-white/10" />
            </div>
            <div className="flex flex-col">
                <div className="flex items-center gap-x-4 text-xs">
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
                <div className="group relative max-w-xl">
                    <h3 className="mt-3 text-lg/6 font-semibold text-gray-900 group-hover:text-gray-600 dark:text-white dark:group-hover:text-gray-400">
                        <Link href={show(game.slug)}>
                            <span className="absolute inset-0" />
                            {game.name}
                        </Link>
                    </h3>
                    {game.short_description && (
                        <p className="mt-5 text-sm/6 text-gray-600 dark:text-gray-400">
                            {game.short_description}
                        </p>
                    )}
                </div>
                <div className="mt-6 flex border-t border-gray-200 pt-6 dark:border-gray-700">
                    <GameCreatorByline creator={game.creator} />
                </div>
            </div>
        </article>
    );
}
