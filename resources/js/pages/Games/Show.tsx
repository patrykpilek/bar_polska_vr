import { GameHero } from '@/components/games/game-hero';
import { GameTabs } from '@/components/games/game-tabs';
import { useFlash } from '@/hooks/use-flash';
import PublicLayout from '@/layouts/public-layout';
import type {
    Game,
    GameEventFeedItem,
    GameGuide,
    GameMedia,
    GameMember,
    GameMembership,
} from '@/types';

interface Props {
    game: Game;
    gallery: GameMedia[];
    membership: GameMembership;
    members?: GameMember[];
    events?: GameEventFeedItem[];
    guides?: GameGuide[];
}

export default function Show({
    game,
    gallery,
    membership,
    members,
    events,
    guides,
}: Props) {
    useFlash();

    return (
        <PublicLayout title={game.name}>
            <div className="mx-auto max-w-5xl px-6 pt-24 pb-16 sm:pt-28 lg:px-8">
                <GameHero game={game} membership={membership} />
                <div className="mt-12">
                    <GameTabs
                        game={game}
                        gallery={gallery}
                        members={members}
                        events={events}
                        guides={guides}
                    />
                </div>
            </div>
        </PublicLayout>
    );
}
