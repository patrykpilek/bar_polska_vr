import {
    IconActivity,
    IconAlertTriangle,
    IconTrash,
    IconUserCheck,
    IconUserExclamation,
    IconUsers,
} from '@tabler/icons-react';
import type { IconProps } from '@tabler/icons-react';
import type { ComponentType } from 'react';

import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export interface UserStatistics {
    total: number;
    verified: number;
    unverified: number;
    deleted: number;
    active: number;
}

interface MetricCard {
    label: string;
    value: number;
    description: string;
    icon: ComponentType<IconProps>;
    badge?: { text: string; variant: 'outline' | 'destructive' };
}

const numberFormatter = new Intl.NumberFormat();

function percentageOfTotal(value: number, total: number): string {
    if (total === 0) {
        return '0%';
    }

    return `${Math.round((value / total) * 100)}%`;
}

function buildCards(statistics: UserStatistics): MetricCard[] {
    const { total, verified, unverified, deleted, active } = statistics;

    return [
        {
            label: 'Total Users',
            value: total,
            description: 'All active accounts',
            icon: IconUsers,
        },
        {
            label: 'Verified',
            value: verified,
            description: 'Confirmed email addresses',
            icon: IconUserCheck,
            badge: {
                text: `${percentageOfTotal(verified, total)} of total`,
                variant: 'outline',
            },
        },
        {
            label: 'Unverified',
            value: unverified,
            description: 'Awaiting email confirmation',
            icon: IconUserExclamation,
            badge:
                unverified > 0
                    ? { text: 'Needs attention', variant: 'destructive' }
                    : undefined,
        },
        {
            label: 'Soft Deleted',
            value: deleted,
            description: 'Recoverable from trash',
            icon: IconTrash,
            badge:
                deleted > 0
                    ? { text: 'In trash', variant: 'destructive' }
                    : undefined,
        },
        {
            label: 'Active (24h)',
            value: active,
            description: 'Seen in the last 24 hours',
            icon: IconActivity,
            badge: {
                text: `${percentageOfTotal(active, total)} of total`,
                variant: 'outline',
            },
        },
    ];
}

export function UserOverviewCards({
    statistics,
}: {
    statistics: UserStatistics;
}) {
    const cards = buildCards(statistics);

    return (
        <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-5 dark:*:data-[slot=card]:bg-card">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <Card key={card.label} className="@container/card">
                        <CardHeader>
                            <CardDescription className="flex items-center gap-1.5">
                                <Icon className="size-4" />
                                {card.label}
                            </CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                                {numberFormatter.format(card.value)}
                            </CardTitle>
                            {card.badge && (
                                <CardAction>
                                    <Badge variant={card.badge.variant}>
                                        {card.badge.variant ===
                                            'destructive' && (
                                            <IconAlertTriangle />
                                        )}
                                        {card.badge.text}
                                    </Badge>
                                </CardAction>
                            )}
                        </CardHeader>
                        <CardFooter className="text-sm text-muted-foreground">
                            {card.description}
                        </CardFooter>
                    </Card>
                );
            })}
        </div>
    );
}

export function UserOverviewCardsSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
                <Card key={index} className="@container/card">
                    <CardHeader>
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="mt-2 h-8 w-16" />
                    </CardHeader>
                    <CardFooter>
                        <Skeleton className="h-4 w-32" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}
