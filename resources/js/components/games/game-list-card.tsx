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
                        className="absolute inset-0 size-full rounded-2xl bg-muted object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                        <ImageOff className="size-8" />
                    </div>
                )}
                <div className="absolute inset-0 rounded-2xl inset-ring inset-ring-border" />
            </div>
            <div className="flex flex-col">
                <div className="flex items-center gap-x-4 text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Users className="size-4" />
                        {game.members_count} członków
                    </span>
                    {game.category && (
                        <span className="rounded-full bg-muted px-3 py-1.5 font-medium text-muted-foreground">
                            {GAME_CATEGORY_LABELS[game.category]}
                        </span>
                    )}
                </div>
                <div className="group relative max-w-xl">
                    <h3 className="mt-3 text-lg/6 font-semibold text-foreground group-hover:text-muted-foreground">
                        <Link href={show(game.slug)}>
                            <span className="absolute inset-0" />
                            {game.name}
                        </Link>
                    </h3>
                    {game.short_description && (
                        <p className="mt-5 text-sm/6 text-muted-foreground">
                            {game.short_description}
                        </p>
                    )}
                </div>
                <div className="mt-6 flex border-t border-border pt-6">
                    <GameCreatorByline creator={game.creator} />
                </div>
            </div>
        </article>
    );
}
