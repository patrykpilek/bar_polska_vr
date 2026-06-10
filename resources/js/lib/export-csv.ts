export function escapeCsvValue(value: unknown): string {
    const str = value === null || value === undefined ? '' : String(value);

    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
    return [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(','))
        .join('\r\n');
}

export function downloadCsv(filename: string, csv: string): void {
    const blob = new Blob(['\ufeff' + csv], {
        type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function formatDateStamp(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}
