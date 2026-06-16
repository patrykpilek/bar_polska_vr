import { usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    FileText,
    Film,
    Images,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import type {
    Game,
    GameEventFeedItem,
    GameGuide,
    GameMedia,
    GameMember,
} from '@/types';
import { DescriptionTab } from './tabs/description-tab';
import { EventsTab } from './tabs/events-tab';
import { GalleryTab } from './tabs/gallery-tab';
import { GuidesTab } from './tabs/guides-tab';
import { MembersTab } from './tabs/members-tab';
import { VideosTab } from './tabs/videos-tab';

const TABS = [
    { value: 'description', label: 'Opis', icon: FileText },
    { value: 'meetings', label: 'Spotkania', icon: CalendarDays },
    { value: 'gallery', label: 'Galeria', icon: Images },
    { value: 'videos', label: 'Filmy', icon: Film },
    { value: 'members', label: 'Członkowie', icon: Users },
    { value: 'guides', label: 'Poradniki', icon: BookOpen },
] as const satisfies ReadonlyArray<{
    value: string;
    label: string;
    icon: LucideIcon;
}>;

type TabValue = (typeof TABS)[number]['value'];

function isTabValue(value: string): value is TabValue {
    return TABS.some((tab) => tab.value === value);
}

export function GameTabs({
    game,
    gallery,
    members,
    events,
    guides,
}: {
    game: Game;
    gallery: GameMedia[];
    members?: GameMember[];
    events?: GameEventFeedItem[];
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
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav
                        aria-label="Zakładki"
                        className="-mb-px flex space-x-6"
                    >
                        {TABS.map((item) => {
                            const current = item.value === tab;

                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => handleChange(item.value)}
                                    aria-current={current ? 'page' : undefined}
                                    className={cn(
                                        'group inline-flex shrink-0 items-center border-b-2 px-1 py-4 text-sm font-medium whitespace-nowrap',
                                        current
                                            ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                            : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-white',
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            'mr-2 -ml-0.5 size-5',
                                            current
                                                ? 'text-indigo-600 dark:text-indigo-400'
                                                : 'text-gray-600 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white',
                                        )}
                                    />
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            )}

            <TabsContent value="description">
                <DescriptionTab game={game} />
            </TabsContent>
            <TabsContent value="meetings">
                <EventsTab events={events} />
            </TabsContent>
            <TabsContent value="gallery">
                <GalleryTab gallery={gallery} />
            </TabsContent>
            <TabsContent value="videos">
                <VideosTab game={game} />
            </TabsContent>
            <TabsContent value="members">
                <MembersTab members={members} count={game.members_count ?? 0} />
            </TabsContent>
            <TabsContent value="guides">
                <GuidesTab guides={guides} />
            </TabsContent>
        </Tabs>
    );
}
