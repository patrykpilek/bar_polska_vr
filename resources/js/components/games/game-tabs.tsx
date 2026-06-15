import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import type {
    Game,
    GameGuide,
    GameMedia,
    GameMeeting,
    GameMember,
} from '@/types';
import { DescriptionTab } from './tabs/description-tab';
import { GalleryTab } from './tabs/gallery-tab';
import { GuidesTab } from './tabs/guides-tab';
import { MeetingsTab } from './tabs/meetings-tab';
import { MembersTab } from './tabs/members-tab';
import { VideosTab } from './tabs/videos-tab';

const TAB_VALUES = [
    'description',
    'meetings',
    'gallery',
    'videos',
    'members',
    'guides',
] as const;

type TabValue = (typeof TAB_VALUES)[number];

function isTabValue(value: string): value is TabValue {
    return (TAB_VALUES as readonly string[]).includes(value);
}

export function GameTabs({
    game,
    gallery,
    members,
    meetings,
    guides,
}: {
    game: Game;
    gallery: GameMedia[];
    members?: GameMember[];
    meetings?: GameMeeting[];
    guides?: GameGuide[];
}) {
    const page = usePage();
    const queryTab =
        new URLSearchParams(page.url.split('?')[1] ?? '').get('tab') ?? '';
    const [tab, setTab] = useState<TabValue>(
        isTabValue(queryTab) ? queryTab : 'description',
    );

    function handleChange(value: string) {
        if (!isTabValue(value)) {
            return;
        }

        setTab(value);

        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.replaceState({}, '', url);
    }

    return (
        <Tabs value={tab} onValueChange={handleChange} className="gap-6">
            <div className="overflow-x-auto">
                <TabsList variant="line">
                    <TabsTrigger value="description">Opis</TabsTrigger>
                    <TabsTrigger value="meetings">Spotkania</TabsTrigger>
                    <TabsTrigger value="gallery">Galeria</TabsTrigger>
                    <TabsTrigger value="videos">Filmy</TabsTrigger>
                    <TabsTrigger value="members">Członkowie</TabsTrigger>
                    <TabsTrigger value="guides">Poradniki</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="description">
                <DescriptionTab game={game} />
            </TabsContent>
            <TabsContent value="meetings">
                <MeetingsTab meetings={meetings} />
            </TabsContent>
            <TabsContent value="gallery">
                <GalleryTab gallery={gallery} />
            </TabsContent>
            <TabsContent value="videos">
                <VideosTab game={game} />
            </TabsContent>
            <TabsContent value="members">
                <MembersTab
                    members={members}
                    count={game.members_count ?? 0}
                />
            </TabsContent>
            <TabsContent value="guides">
                <GuidesTab guides={guides} />
            </TabsContent>
        </Tabs>
    );
}
