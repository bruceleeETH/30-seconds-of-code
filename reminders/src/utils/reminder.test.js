import { describe, expect, it } from 'vitest';
import {
  collectCategories,
  countByFilter,
  createReminder,
  emptyDraft,
  filterReminders,
  findDueForNotification,
  markNotified,
  sortReminders,
  toggleReminder,
  updateReminder,
  validateDraft,
} from './reminder.js';

/**
 * 用固定时间构造一条提醒。
 *
 * @param {Partial<import('../types.js').ReminderDraft> & { title: string }} patch
 * @param {Date} [now]
 */
function makeDraft(patch, now) {
  return createReminder({ ...emptyDraft(), ...patch }, now);
}

describe('reminder domain', () => {
  const now = new Date('2026-08-30T12:00:00');

  it('validates drafts', () => {
    expect(validateDraft(emptyDraft())).toBe('请填写标题');
    expect(validateDraft({ ...emptyDraft(), title: '买菜' })).toBe('');
    expect(validateDraft({ ...emptyDraft(), title: 'x'.repeat(81) })).toBe('标题请控制在 80 字以内');
  });

  it('creates and updates a reminder', () => {
    const created = makeDraft({ title: ' 买菜 ', notes: ' 牛奶 ', category: '生活' }, now);
    expect(created.title).toBe('买菜');
    expect(created.completed).toBe(false);
    expect(created.dueAt).toBeNull();

    const updated = updateReminder(
      created,
      { ...emptyDraft(), title: '买水果', notes: '', dueAt: '2026-08-30T18:00', priority: 'high', category: '健康', repeat: 'weekly' },
      now,
    );
    expect(updated.title).toBe('买水果');
    expect(updated.priority).toBe('high');
    expect(updated.repeat).toBe('weekly');
    expect(updated.notified).toBe(false);
  });

  it('toggles completion and clones a repeating reminder', () => {
    const item = makeDraft(
      { title: '晨跑', dueAt: '2026-08-30T07:00', repeat: 'daily', category: '健康' },
      now,
    );
    const next = toggleReminder([item], item.id, now);
    expect(next).toHaveLength(2);
    expect(next.find((row) => row.id === item.id)?.completed).toBe(true);
    const clone = next.find((row) => row.id !== item.id);
    expect(clone?.completed).toBe(false);
    expect(clone?.dueAt).toBe(new Date('2026-08-31T07:00').toISOString());
  });

  it('filters, sorts and counts reminders', () => {
    const overdue = makeDraft({ title: '过期报告', dueAt: '2026-08-29T09:00', priority: 'high' }, now);
    const today = makeDraft({ title: '今日会议', dueAt: '2026-08-30T16:00', priority: 'low' }, now);
    const later = makeDraft({ title: '下周旅行', dueAt: '2026-09-04T08:00', notes: '订票' }, now);
    const done = { ...makeDraft({ title: '已完成', dueAt: '2026-08-30T08:00' }, now), completed: true };
    const list = [later, done, overdue, today];

    expect(filterReminders(list, { filter: 'overdue', category: null, query: '' }, now).map((i) => i.title)).toEqual([
      '过期报告',
    ]);
    expect(filterReminders(list, { filter: 'today', category: null, query: '' }, now).map((i) => i.title)).toEqual([
      '今日会议',
    ]);
    expect(filterReminders(list, { filter: 'all', category: null, query: '票' }, now).map((i) => i.title)).toEqual([
      '下周旅行',
    ]);

    const sorted = sortReminders(list);
    expect(sorted.map((i) => i.title)).toEqual(['过期报告', '今日会议', '下周旅行', '已完成']);

    const counts = countByFilter(list, now);
    expect(counts.inbox).toBe(3);
    expect(counts.overdue).toBe(1);
    expect(counts.completed).toBe(1);
  });

  it('collects categories and marks notifications', () => {
    const item = makeDraft({ title: '开会', dueAt: '2026-08-30T09:00', category: '工作' }, now);
    expect(collectCategories([item])).toContain('工作');
    expect(findDueForNotification([item], now)).toHaveLength(1);
    expect(markNotified([item], [item.id])[0].notified).toBe(true);
  });
});
