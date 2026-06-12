import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    DATE_FALLBACK,
    formatExactDateTime,
    formatRelativeDate,
} from '@/lib/format-date';

export function RelativeDate({ value }: { value: string | null | undefined }) {
    const relative = formatRelativeDate(value);

    if (relative === DATE_FALLBACK) {
        return relative;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span className="whitespace-nowrap">{relative}</span>
            </TooltipTrigger>
            <TooltipContent>{formatExactDateTime(value)}</TooltipContent>
        </Tooltip>
    );
}
