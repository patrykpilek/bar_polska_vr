import { format, formatDistanceToNowStrict, isValid } from 'date-fns';

export const DATE_FALLBACK = '—';

function parseDate(value: string | null | undefined): Date | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    return isValid(date) ? date : null;
}

export function formatRelativeDate(value: string | null | undefined): string {
    const date = parseDate(value);

    return date
        ? formatDistanceToNowStrict(date, { addSuffix: true })
        : DATE_FALLBACK;
}

export function formatExactDateTime(value: string | null | undefined): string {
    const date = parseDate(value);

    return date ? format(date, 'dd.MM.yyyy HH:mm') : DATE_FALLBACK;
}
