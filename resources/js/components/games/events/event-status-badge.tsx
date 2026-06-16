import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { GameEventStatus } from '@/types';

const STATUS_LABELS: Record<GameEventStatus, string> = {
    draft: 'Szkic',
    published: 'Opublikowane',
    cancelled: 'Odwołane',
};

const STATUS_CLASSES: Record<GameEventStatus, string> = {
    draft: 'border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
    published:
        'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400',
    cancelled: '',
};

export function EventStatusBadge({
    status,
    className,
}: {
    status: GameEventStatus;
    className?: string;
}) {
    if (status === 'cancelled') {
        return (
            <Badge variant="destructive" className={className}>
                {STATUS_LABELS.cancelled}
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className={cn(STATUS_CLASSES[status], className)}
        >
            {STATUS_LABELS[status]}
        </Badge>
    );
}
