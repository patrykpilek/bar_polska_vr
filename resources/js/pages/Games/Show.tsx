import { GameHero } from '@/components/games/game-hero';
import { GameTabs } from '@/components/games/game-tabs';
import { useFlash } from '@/hooks/use-flash';
import PublicLayout from '@/layouts/public-layout';
import type { Game, GameMedia, GameUserSummary } from '@/types';

interface Props {
    game: Game;
    gallery: GameMedia[];
    interestedUsers: GameUserSummary[];
    isInterested: boolean;
}

export default function Show({
    game,
    gallery,
    interestedUsers,
    isInterested,
}: Props) {
    useFlash();

    return (
        <PublicLayout title={game.name}>
            <div className="mx-auto max-w-5xl px-6 pt-24 pb-16 sm:pt-28 lg:px-8">
                <GameHero game={game} isInterested={isInterested} />
                <div className="mt-12">
                    <GameTabs
                        game={game}
                        gallery={gallery}
                        members={interestedUsers}
                    />
                </div>
            </div>
        </PublicLayout>
    );
}
