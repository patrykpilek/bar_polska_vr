import { Check, Clock, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RsvpCounts } from '@/types';

export function RsvpSummary({
    counts,
    maxAttendees,
    className,
}: {
    counts: RsvpCounts;
    maxAttendees?: number | null;
    className?: string;
}) {
    const overCapacity =
        maxAttendees !== null &&
        maxAttendees !== undefined &&
        counts.yes > maxAttendees;

    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-3 text-sm',
                className,
            )}
        >
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 font-medium',
                    overCapacity ? 'text-destructive' : 'text-green-600',
                )}
            >
                <Check className="size-4" />
                {counts.yes}
                {maxAttendees ? ` / ${maxAttendees}` : ''} będzie
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <X className="size-4" />
                {counts.no} nie będzie
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Clock className="size-4" />
                {counts.pending} bez odpowiedzi
            </span>
        </div>
    );
}
