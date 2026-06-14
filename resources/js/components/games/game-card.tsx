import { Link } from '@inertiajs/react';
import { ImageOff, Users } from 'lucide-react';
import { show } from '@/routes/games';
import type { Game } from '@/types';

export function GameCard({ game }: { game: Game }) {
    const cover = game.cover_thumb_url ?? game.cover_url;

    return (
        <Link
            href={show(game.slug)}
            className="group relative isolate flex flex-col gap-4"
        >
            <div className="relative aspect-video">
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
                <h3 className="text-lg/6 font-semibold text-white group-hover:text-gray-300">
                    {game.name}
                </h3>
                {game.short_description && (
                    <p className="mt-2 line-clamp-2 text-sm/6 text-gray-400">
                        {game.short_description}
                    </p>
                )}
                <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
                    <Users className="size-4" />
                    {game.interested_users_count ?? 0} zainteresowanych
                </div>
            </div>
        </Link>
    );
}
