import { router } from '@inertiajs/react';
import { useState } from 'react';
import { GameGridCard } from '@/components/games/game-grid-card';
import { GameListCard } from '@/components/games/game-list-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PublicLayout from '@/layouts/public-layout';
import { index as gamesIndex } from '@/routes/games';
import type { PaginatedData } from '@/types';
import type { PublicGameCard } from '@/types/games';

interface Props {
    games: PaginatedData<PublicGameCard>;
    filters: {
        search: string | null;
    };
}

export default function Index({ games, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const isHero = games.current_page === 1 && !filters.search;
    const heroGames = isHero ? games.data.slice(0, 3) : [];
    const gridGames = isHero ? games.data.slice(3) : games.data;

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
                    className="absolute inset-y-0 right-1/2 -z-10 -mr-96 w-[200%] origin-top-right skew-x-[-30deg] bg-muted/40 shadow-xl ring-1 shadow-indigo-400/10 ring-border sm:-mr-80 lg:-mr-96"
                />
                <div className="mx-auto max-w-7xl px-6 py-32 sm:py-40 lg:px-8">
                    <div className="mx-auto max-w-2xl lg:max-w-4xl">
                        <h2 className="text-4xl font-semibold tracking-tight text-pretty text-foreground sm:text-5xl">
                            Gry VR
                        </h2>
                        <p className="mt-2 text-lg/8 text-muted-foreground">
                            Odkrywaj gry VR, zaznaczaj zainteresowanie i znajdź
                            ludzi do wspólnej gry.
                        </p>

                        <div className="mt-10">
                            <Input
                                placeholder="Szukaj gier..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full"
                            />
                        </div>

                        {games.data.length === 0 && (
                            <div className="mt-16 rounded-2xl border border-border py-16 text-center">
                                <p className="text-muted-foreground">
                                    Nie znaleziono gier.
                                </p>
                            </div>
                        )}

                        {heroGames.length > 0 && (
                            <div className="mt-16 space-y-20 lg:mt-20">
                                {heroGames.map((game) => (
                                    <GameListCard key={game.id} game={game} />
                                ))}
                            </div>
                        )}

                        {gridGames.length > 0 && (
                            <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-16 lg:mt-20 lg:grid-cols-2">
                                {gridGames.map((game) => (
                                    <GameGridCard key={game.id} game={game} />
                                ))}
                            </div>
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
                                <span className="text-sm text-muted-foreground">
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
                <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-background sm:h-32" />
            </div>
        </PublicLayout>
    );
}
