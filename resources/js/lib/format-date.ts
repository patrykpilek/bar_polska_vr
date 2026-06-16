import { format, formatDistanceToNowStrict, isValid } from 'date-fns';
import { pl } from 'date-fns/locale';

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

export function formatPolishLongDateTime(
    value: string | null | undefined,
): string {
    const date = parseDate(value);

    if (!date) {
        return DATE_FALLBACK;
    }

    const formatted = format(date, "EEEE, d MMMM yyyy, 'godz.' HH:mm", {
        locale: pl,
    });

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
