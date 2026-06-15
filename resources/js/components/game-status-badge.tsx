import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { GameStatus } from '@/types';

const STATUS_LABELS: Record<GameStatus, string> = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
};

const STATUS_CLASSES: Record<GameStatus, string> = {
    pending:
        'border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
    approved:
        'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400',
    rejected: '',
};

export function GameStatusBadge({
    status,
    className,
}: {
    status: GameStatus;
    className?: string;
}) {
    if (status === 'rejected') {
        return (
            <Badge variant="destructive" className={className}>
                {STATUS_LABELS.rejected}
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
