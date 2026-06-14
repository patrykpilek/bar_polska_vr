import { Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { FeaturedGames } from '@/components/games/featured-games';
import { GameCard } from '@/components/games/game-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PublicLayout from '@/layouts/public-layout';
import { index as gamesIndex, suggest } from '@/routes/games';
import type { Game, PaginatedData } from '@/types';

interface Props {
    games: PaginatedData<Game>;
    filters: {
        search: string | null;
    };
}

export default function Index({ games, filters }: Props) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search ?? '');

    const showFeatured =
        !filters.search && games.current_page === 1 && games.data.length > 0;
    const featured = showFeatured ? games.data.slice(0, 2) : [];
    const gridGames = showFeatured ? games.data.slice(2) : games.data;

    function handleSearch(value: string) {
        setSearch(value);
        router.get(
            gamesIndex(),
            { search: value || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function visitPage(page: number) {
        router.get(
            gamesIndex(),
            { page, search: search || undefined },
            { preserveScroll: true },
        );
    }

    return (
        <PublicLayout title="Gry">
            <div className="relative isolate -z-10 overflow-hidden bg-linear-to-b from-indigo-950/10 pt-14">
                <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-1/2 -z-10 -mr-96 w-[200%] origin-top-right skew-x-[-30deg] bg-gray-800/30 shadow-xl ring-1 shadow-indigo-400/10 ring-white/5 sm:-mr-80 lg:-mr-96"
                />
                <div className="mx-auto max-w-7xl px-6 py-32 sm:py-40 lg:px-8">
                    <div className="mx-auto max-w-2xl lg:max-w-4xl">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h2 className="text-4xl font-semibold tracking-tight text-pretty text-white sm:text-5xl">
                                    Gry VR
                                </h2>
                                <p className="mt-2 text-lg/8 text-gray-400">
                                    Odkrywaj gry VR, zaznaczaj zainteresowanie i
                                    znajdź ludzi do wspólnej gry.
                                </p>
                            </div>
                            {auth.user && (
                                <Link
                                    href={suggest()}
                                    className="inline-flex items-center rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                                >
                                    <Plus className="mr-2 size-4" />
                                    Zaproponuj grę
                                </Link>
                            )}
                        </div>

                        <div className="mt-10">
                            <Input
                                placeholder="Szukaj gier..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="max-w-sm"
                            />
                        </div>

                        {featured.length > 0 && (
                            <FeaturedGames games={featured} />
                        )}

                        {gridGames.length > 0 ? (
                            <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:mt-20">
                                {gridGames.map((game) => (
                                    <GameCard key={game.id} game={game} />
                                ))}
                            </div>
                        ) : (
                            featured.length === 0 && (
                                <div className="mt-16 rounded-2xl border border-white/10 py-16 text-center">
                                    <p className="text-gray-400">
                                        Nie znaleziono gier.
                                    </p>
                                    {auth.user && (
                                        <Link
                                            href={suggest()}
                                            className="mt-4 inline-flex items-center rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
                                        >
                                            <Plus className="mr-2 size-4" />
                                            Zaproponuj grę
                                        </Link>
                                    )}
                                </div>
                            )
                        )}

                        {games.last_page > 1 && (
                            <div className="mt-16 flex items-center justify-center gap-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        visitPage(games.current_page - 1)
                                    }
                                    disabled={games.current_page === 1}
                                >
                                    Poprzednia
                                </Button>
                                <span className="text-sm text-gray-400">
                                    Strona {games.current_page} z{' '}
                                    {games.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        visitPage(games.current_page + 1)
                                    }
                                    disabled={
                                        games.current_page === games.last_page
                                    }
                                >
                                    Następna
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-gray-900 sm:h-32" />
            </div>
        </PublicLayout>
    );
}
