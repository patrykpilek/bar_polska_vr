import { Link } from '@inertiajs/react';
import {
    Check,
    History,
    LogOut,
    Send,
    UserMinus,
    X,
    type LucideIcon,
} from 'lucide-react';
import { RelativeDate } from '@/components/relative-date';
import { Card } from '@/components/ui/card';
import { show as gameShow } from '@/routes/games';
import type { ActivityItem, MembershipEventType } from '@/types';

const ACTIVITY_ICONS: Record<MembershipEventType, LucideIcon> = {
    requested: Send,
    approved: Check,
    rejected: X,
    left: LogOut,
    removed: UserMinus,
};

export function ActivityList({ items }: { items: ActivityItem[] }) {
    if (items.length === 0) {
        return (
            <Card className="flex flex-col items-center gap-3 border-dashed py-12 text-center">
                <History className="size-8 text-muted-foreground" />
                <div>
                    <p className="font-medium">Brak aktywności</p>
                    <p className="text-sm text-muted-foreground">
                        Twoja historia dołączania do społeczności pojawi się
                        tutaj.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <Card className="divide-y p-0">
            {items.map((item) => {
                const Icon = ACTIVITY_ICONS[item.type];

                return (
                    <div
                        key={item.id}
                        className="flex items-center gap-3 p-4"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <Icon className="size-4" />
                        </span>
                        <div className="flex flex-1 flex-col">
                            <p className="text-sm">
                                <span className="font-medium">
                                    {item.type_label}
                                </span>{' '}
                                <span className="text-muted-foreground">
                                    —
                                </span>{' '}
                                <Link
                                    href={gameShow({ slug: item.game_slug })}
                                    className="font-medium hover:underline"
                                >
                                    {item.game_name}
                                </Link>
                            </p>
                            <span className="text-xs text-muted-foreground">
                                <RelativeDate value={item.created_at} />
                            </span>
                        </div>
                    </div>
                );
            })}
        </Card>
    );
}
