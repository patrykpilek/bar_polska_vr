import { Link } from '@inertiajs/react';
import { ImageOff, Users } from 'lucide-react';
import { show } from '@/routes/games';
import type { Game } from '@/types';

export function FeaturedGames({ games }: { games: Game[] }) {
    if (games.length === 0) {
        return null;
    }

    return (
        <div className="mt-16 space-y-20 lg:mt-20">
            {games.map((game) => {
                const cover = game.cover_url ?? game.cover_thumb_url;

                return (
                    <article
                        key={game.id}
                        className="relative isolate flex flex-col gap-8 lg:flex-row"
                    >
                        <div className="relative aspect-video sm:aspect-2/1 lg:aspect-square lg:w-64 lg:shrink-0">
                            {cover ? (
                                <img
                                    alt={game.name}
                                    src={cover}
                                    loading="lazy"
                                    className="absolute inset-0 size-full rounded-2xl bg-gray-800 object-cover"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gray-800 text-gray-500">
                                    <ImageOff className="size-8" />
                                </div>
                            )}
                            <div className="absolute inset-0 rounded-2xl inset-ring inset-ring-white/10" />
                        </div>
                        <div>
                            <div className="flex items-center gap-x-4 text-xs">
                                <span className="flex items-center gap-1.5 text-gray-400">
                                    <Users className="size-4" />
                                    {game.interested_users_count ?? 0}{' '}
                                    zainteresowanych
                                </span>
                                <span className="rounded-full bg-gray-800/60 px-3 py-1.5 font-medium text-gray-300">
                                    Polecane
                                </span>
                            </div>
                            <div className="group relative max-w-xl">
                                <h3 className="mt-3 text-lg/6 font-semibold text-white group-hover:text-gray-300">
                                    <Link href={show(game.slug)}>
                                        <span className="absolute inset-0" />
                                        {game.name}
                                    </Link>
                                </h3>
                                {game.short_description && (
                                    <p className="mt-5 text-sm/6 text-gray-400">
                                        {game.short_description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}
