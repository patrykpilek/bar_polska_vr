import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sub } from 'date-fns';
import {
    DATE_FALLBACK,
    formatExactDateTime,
    formatRelativeDate,
} from './format-date.ts';

test('formats dates from minutes ago', () => {
    const value = sub(new Date(), { minutes: 5 }).toISOString();

    assert.equal(formatRelativeDate(value), '5 minutes ago');
});

test('formats dates from hours ago', () => {
    const value = sub(new Date(), { hours: 2 }).toISOString();

    assert.equal(formatRelativeDate(value), '2 hours ago');
});

test('formats dates from days ago', () => {
    const value = sub(new Date(), { days: 3 }).toISOString();

    assert.equal(formatRelativeDate(value), '3 days ago');
});

test('formats dates from months ago', () => {
    const value = sub(new Date(), { months: 5 }).toISOString();

    assert.equal(formatRelativeDate(value), '5 months ago');
});

test('formats dates from years ago', () => {
    const value = sub(new Date(), { years: 2 }).toISOString();

    assert.equal(formatRelativeDate(value), '2 years ago');
});

test('falls back for missing dates', () => {
    assert.equal(formatRelativeDate(null), DATE_FALLBACK);
    assert.equal(formatRelativeDate(undefined), DATE_FALLBACK);
    assert.equal(formatRelativeDate(''), DATE_FALLBACK);
});

test('falls back for invalid dates', () => {
    assert.equal(formatRelativeDate('not-a-date'), DATE_FALLBACK);
});

test('formats the exact timestamp shown in the tooltip', () => {
    assert.equal(
        formatExactDateTime('2026-06-12T10:30:00'),
        '12.06.2026 10:30',
    );
});

test('falls back for missing or invalid tooltip timestamps', () => {
    assert.equal(formatExactDateTime(null), DATE_FALLBACK);
    assert.equal(formatExactDateTime('not-a-date'), DATE_FALLBACK);
});
