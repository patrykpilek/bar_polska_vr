import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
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

const TABS = [
    { value: 'description', label: 'Opis' },
    { value: 'meetings', label: 'Spotkania' },
    { value: 'gallery', label: 'Galeria' },
    { value: 'videos', label: 'Filmy' },
    { value: 'members', label: 'Członkowie' },
    { value: 'guides', label: 'Poradniki' },
] as const;

type TabValue = (typeof TABS)[number]['value'];

function isTabValue(value: string): value is TabValue {
    return TABS.some((tab) => tab.value === value);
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
    const isMobile = useIsMobile();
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
            {isMobile ? (
                <Select value={tab} onValueChange={handleChange}>
                    <SelectTrigger
                        className="w-full"
                        aria-label="Wybierz zakładkę"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {TABS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ) : (
                <div className="overflow-x-auto">
                    <TabsList variant="line">
                        {TABS.map((item) => (
                            <TabsTrigger key={item.value} value={item.value}>
                                {item.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </div>
            )}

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
