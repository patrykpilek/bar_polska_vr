import { Link, router, usePage } from '@inertiajs/react';
import { Check, Heart, ImageOff, Users } from 'lucide-react';
import { toggleInterest } from '@/actions/App/Http/Controllers/Pages/GameController';
import { login } from '@/routes';
import type { Game } from '@/types';

export function GameHero({
    game,
    isInterested,
}: {
    game: Game;
    isInterested: boolean;
}) {
    const { auth } = usePage().props;
    const memberCount = game.interested_users_count ?? 0;

    function handleToggle() {
        router.post(toggleInterest(game.slug), {}, { preserveScroll: true });
    }

    return (
        <div className="flex flex-col gap-8">
            {game.cover_url ? (
                <img
                    alt={game.name}
                    src={game.cover_url}
                    className="aspect-[21/9] w-full rounded-2xl bg-gray-800 object-cover inset-ring inset-ring-white/10"
                />
            ) : (
                <div className="flex aspect-[21/9] w-full items-center justify-center rounded-2xl bg-gray-800 text-gray-500 inset-ring inset-ring-white/10">
                    <ImageOff className="size-10" />
                </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight text-pretty text-white sm:text-4xl">
                        {game.name}
                    </h1>
                    {game.short_description && (
                        <p className="max-w-2xl text-lg/8 text-gray-400">
                            {game.short_description}
                        </p>
                    )}
                    <div className="flex items-center gap-1.5 pt-1 text-sm text-gray-400">
                        <Users className="size-4" />
                        {memberCount} członków
                    </div>
                </div>

                {auth.user ? (
                    isInterested ? (
                        <button
                            type="button"
                            onClick={handleToggle}
                            className="inline-flex shrink-0 items-center rounded-md bg-gray-800 px-3.5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-gray-700"
                        >
                            <Check className="mr-2 size-4" />
                            Jesteś członkiem
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleToggle}
                            className="inline-flex shrink-0 items-center rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                            <Heart className="mr-2 size-4" />
                            Dołącz do społeczności
                        </button>
                    )
                ) : (
                    <Link
                        href={login()}
                        className="inline-flex shrink-0 items-center rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                        Zaloguj się, aby dołączyć
                    </Link>
                )}
            </div>
        </div>
    );
}
