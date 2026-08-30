import { describe, expect, it } from 'vitest';
import {
  formatDueLabel,
  fromDatetimeLocal,
  isDueToday,
  isOverdue,
  isSameDay,
  isUpcoming,
  nextDueAt,
  quickDueOptions,
  toDatetimeLocal,
} from './date.js';

describe('date helpers', () => {
  it('round-trips datetime-local values', () => {
    const date = new Date(2026, 7, 30, 14, 5);
    const local = toDatetimeLocal(date);
    expect(local).toBe('2026-08-30T14:05');
    expect(fromDatetimeLocal(local)).toBe(date.toISOString());
    expect(fromDatetimeLocal('')).toBeNull();
  });

  it('detects same day / today / overdue / upcoming', () => {
    const now = new Date('2026-08-30T10:00:00');
    const today = new Date('2026-08-30T18:00:00').toISOString();
    const yesterday = new Date('2026-08-29T18:00:00').toISOString();
    const later = new Date('2026-09-02T09:00:00').toISOString();

    expect(isSameDay(now, new Date(today))).toBe(true);
    expect(isDueToday(today, now)).toBe(true);
    expect(isOverdue(yesterday, now)).toBe(true);
    expect(isOverdue(today, now)).toBe(false);
    expect(isUpcoming(later, now)).toBe(true);
    expect(isUpcoming(today, now)).toBe(false);
  });

  it('computes next due dates for repeat rules', () => {
    const iso = new Date(2026, 0, 15, 9, 0).toISOString();
    expect(nextDueAt(iso, 'none')).toBeNull();
    expect(new Date(nextDueAt(iso, 'daily')).getDate()).toBe(16);
    expect(new Date(nextDueAt(iso, 'weekly')).getDate()).toBe(22);
    expect(new Date(nextDueAt(iso, 'monthly')).getMonth()).toBe(1);
  });

  it('formats due labels in Chinese relative terms', () => {
    const now = new Date('2026-08-30T10:00:00');
    expect(formatDueLabel(null)).toBe('无截止时间');
    expect(formatDueLabel(new Date('2026-08-30T15:30:00').toISOString(), now)).toMatch(/^今天/);
    expect(formatDueLabel(new Date('2026-08-31T08:00:00').toISOString(), now)).toMatch(/^明天/);
    expect(formatDueLabel(new Date('2026-08-29T08:00:00').toISOString(), now)).toMatch(/^昨天/);
  });

  it('builds quick due options from the current time', () => {
    const now = new Date('2026-08-30T10:00:00');
    const options = quickDueOptions(now);
    expect(options.map((item) => item.id)).toEqual(['tonight', 'tomorrow', 'week', 'clear']);
    expect(options[0].value).toBe('2026-08-30T20:00');
    expect(options[1].value).toBe('2026-08-31T09:00');
    expect(options[3].value).toBe('');
  });
});
