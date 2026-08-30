/**
 * 提醒事项的领域逻辑：创建、更新、筛选与统计。
 */

import { DEFAULT_CATEGORIES } from '../constants.js';
import { fromDatetimeLocal, isDueToday, isOverdue, isUpcoming, nextDueAt } from './date.js';

/**
 * 生成足够唯一的客户端 ID。
 *
 * @returns {string}
 */
export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 规范化分类名称。
 *
 * @param {string} category
 * @returns {string}
 */
export function normalizeCategory(category) {
  const trimmed = category.trim();
  return trimmed || '其他';
}

/**
 * 根据草稿创建一条新提醒。
 *
 * @param {import('../types.js').ReminderDraft} draft
 * @param {Date} [now]
 * @returns {import('../types.js').Reminder}
 */
export function createReminder(draft, now = new Date()) {
  const isoNow = now.toISOString();
  return {
    id: createId(),
    title: draft.title.trim(),
    notes: draft.notes.trim(),
    dueAt: fromDatetimeLocal(draft.dueAt),
    priority: draft.priority,
    category: normalizeCategory(draft.category),
    completed: false,
    completedAt: null,
    repeat: draft.repeat,
    notified: false,
    createdAt: isoNow,
    updatedAt: isoNow,
  };
}

/**
 * 用草稿覆盖已有提醒的可编辑字段。
 *
 * @param {import('../types.js').Reminder} reminder
 * @param {import('../types.js').ReminderDraft} draft
 * @param {Date} [now]
 * @returns {import('../types.js').Reminder}
 */
export function updateReminder(reminder, draft, now = new Date()) {
  const nextDue = fromDatetimeLocal(draft.dueAt);
  const dueChanged = reminder.dueAt !== nextDue;
  return {
    ...reminder,
    title: draft.title.trim(),
    notes: draft.notes.trim(),
    dueAt: nextDue,
    priority: draft.priority,
    category: normalizeCategory(draft.category),
    repeat: draft.repeat,
    notified: dueChanged ? false : reminder.notified,
    updatedAt: now.toISOString(),
  };
}

/**
 * 切换完成状态；若完成且设置了重复，则追加下一次提醒。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {string} id
 * @param {Date} [now]
 * @returns {import('../types.js').Reminder[]}
 */
export function toggleReminder(reminders, id, now = new Date()) {
  const current = reminders.find((item) => item.id === id);
  if (!current) {
    return reminders;
  }

  const isoNow = now.toISOString();
  const completed = !current.completed;
  const updated = reminders.map((item) =>
    item.id === id
      ? {
          ...item,
          completed,
          completedAt: completed ? isoNow : null,
          updatedAt: isoNow,
        }
      : item,
  );

  if (completed && current.repeat !== 'none' && current.dueAt) {
    const followingDue = nextDueAt(current.dueAt, current.repeat);
    if (followingDue) {
      updated.unshift({
        ...current,
        id: createId(),
        completed: false,
        completedAt: null,
        dueAt: followingDue,
        notified: false,
        createdAt: isoNow,
        updatedAt: isoNow,
      });
    }
  }

  return updated;
}

/**
 * 按过滤、分类与搜索条件筛选提醒。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {{ filter: import('../types.js').FilterId, category: string | null, query: string }} criteria
 * @param {Date} [now]
 * @returns {import('../types.js').Reminder[]}
 */
export function filterReminders(reminders, criteria, now = new Date()) {
  const query = criteria.query.trim().toLowerCase();

  return reminders.filter((item) => {
    if (criteria.category && item.category !== criteria.category) {
      return false;
    }
    if (query) {
      const haystack = `${item.title} ${item.notes} ${item.category}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    switch (criteria.filter) {
      case 'inbox':
        return !item.completed;
      case 'today':
        return !item.completed && isDueToday(item.dueAt, now);
      case 'upcoming':
        return !item.completed && isUpcoming(item.dueAt, now);
      case 'overdue':
        return !item.completed && isOverdue(item.dueAt, now);
      case 'completed':
        return item.completed;
      case 'all':
      default:
        return true;
    }
  });
}

/**
 * 排序：未完成优先，其后按截止时间、优先级、创建时间。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @returns {import('../types.js').Reminder[]}
 */
export function sortReminders(reminders) {
  const priorityWeight = { high: 0, medium: 1, low: 2 };
  return [...reminders].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const aDue = a.dueAt ? new Date(a.dueAt).getTime() : Number.POSITIVE_INFINITY;
    const bDue = b.dueAt ? new Date(b.dueAt).getTime() : Number.POSITIVE_INFINITY;
    if (aDue !== bDue) {
      return aDue - bDue;
    }
    if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
      return priorityWeight[a.priority] - priorityWeight[b.priority];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

/**
 * 汇总各过滤维度的数量。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {Date} [now]
 * @returns {Record<import('../types.js').FilterId, number>}
 */
export function countByFilter(reminders, now = new Date()) {
  return {
    inbox: reminders.filter((item) => !item.completed).length,
    today: reminders.filter((item) => !item.completed && isDueToday(item.dueAt, now)).length,
    upcoming: reminders.filter((item) => !item.completed && isUpcoming(item.dueAt, now)).length,
    overdue: reminders.filter((item) => !item.completed && isOverdue(item.dueAt, now)).length,
    completed: reminders.filter((item) => item.completed).length,
    all: reminders.length,
  };
}

/**
 * 从提醒列表中收集出现过的分类，并与默认分类合并。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @returns {string[]}
 */
export function collectCategories(reminders) {
  const seen = new Set(DEFAULT_CATEGORIES);
  reminders.forEach((item) => {
    if (item.category) {
      seen.add(item.category);
    }
  });
  return [...seen];
}

/**
 * 找出应当立即通知的提醒：未完成、有截止时间、已到期、尚未通知。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {Date} [now]
 * @returns {import('../types.js').Reminder[]}
 */
export function findDueForNotification(reminders, now = new Date()) {
  return reminders.filter(
    (item) => !item.completed && item.dueAt && !item.notified && isOverdue(item.dueAt, now),
  );
}

/**
 * 将指定提醒标记为已通知。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {string[]} ids
 * @returns {import('../types.js').Reminder[]}
 */
export function markNotified(reminders, ids) {
  const set = new Set(ids);
  return reminders.map((item) => (set.has(item.id) ? { ...item, notified: true } : item));
}

/**
 * 校验草稿，返回错误信息；通过则返回空字符串。
 *
 * @param {import('../types.js').ReminderDraft} draft
 * @returns {string}
 */
export function validateDraft(draft) {
  if (!draft.title.trim()) {
    return '请填写标题';
  }
  if (draft.title.trim().length > 80) {
    return '标题请控制在 80 字以内';
  }
  if (draft.notes.length > 500) {
    return '备注请控制在 500 字以内';
  }
  return '';
}

/**
 * 空表单草稿。
 *
 * @returns {import('../types.js').ReminderDraft}
 */
export function emptyDraft() {
  return {
    title: '',
    notes: '',
    dueAt: '',
    priority: 'medium',
    category: '生活',
    repeat: 'none',
  };
}

/**
 * 将已有提醒转为可编辑草稿。
 *
 * @param {import('../types.js').Reminder} reminder
 * @param {(date: Date) => string} toLocal
 * @returns {import('../types.js').ReminderDraft}
 */
export function reminderToDraft(reminder, toLocal) {
  return {
    title: reminder.title,
    notes: reminder.notes,
    dueAt: reminder.dueAt ? toLocal(new Date(reminder.dueAt)) : '',
    priority: reminder.priority,
    category: reminder.category,
    repeat: reminder.repeat,
  };
}
