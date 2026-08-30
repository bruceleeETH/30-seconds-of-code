import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadReminders, saveReminders } from '../storage/remindersStorage.js';
import {
  collectCategories,
  countByFilter,
  createReminder,
  filterReminders,
  findDueForNotification,
  markNotified,
  sortReminders,
  toggleReminder,
  updateReminder,
} from '../utils/reminder.js';

/**
 * 管理提醒列表的状态、持久化与筛选。
 *
 * @returns {{
 *   reminders: import('../types.js').Reminder[],
 *   visible: import('../types.js').Reminder[],
 *   counts: Record<import('../types.js').FilterId, number>,
 *   categories: string[],
 *   filter: import('../types.js').FilterId,
 *   setFilter: (id: import('../types.js').FilterId) => void,
 *   category: string | null,
 *   setCategory: (name: string | null) => void,
 *   query: string,
 *   setQuery: (value: string) => void,
 *   add: (draft: import('../types.js').ReminderDraft) => import('../types.js').Reminder,
 *   edit: (id: string, draft: import('../types.js').ReminderDraft) => void,
 *   remove: (id: string) => void,
 *   toggle: (id: string) => void,
 *   replaceAll: (next: import('../types.js').Reminder[]) => void,
 *   markDueNotified: (ids: string[]) => void,
 *   dueForNotify: import('../types.js').Reminder[],
 * }}
 */
export function useReminders() {
  const [reminders, setReminders] = useState(() => loadReminders());
  const [filter, setFilter] = useState(/** @type {import('../types.js').FilterId} */ ('inbox'));
  const [category, setCategory] = useState(/** @type {string | null} */ (null));
  const [query, setQuery] = useState('');
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    saveReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const now = useMemo(() => new Date(nowTick), [nowTick]);

  const visible = useMemo(
    () => sortReminders(filterReminders(reminders, { filter, category, query }, now)),
    [reminders, filter, category, query, now],
  );

  const counts = useMemo(() => countByFilter(reminders, now), [reminders, now]);
  const categories = useMemo(() => collectCategories(reminders), [reminders]);
  const dueForNotify = useMemo(() => findDueForNotification(reminders, now), [reminders, now]);

  const add = useCallback((/** @type {import('../types.js').ReminderDraft} */ draft) => {
    const created = createReminder(draft);
    setReminders((prev) => [created, ...prev]);
    return created;
  }, []);

  const edit = useCallback(
    (/** @type {string} */ id, /** @type {import('../types.js').ReminderDraft} */ draft) => {
      setReminders((prev) =>
        prev.map((item) => (item.id === id ? updateReminder(item, draft) : item)),
      );
    },
    [],
  );

  const remove = useCallback((/** @type {string} */ id) => {
    setReminders((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggle = useCallback((/** @type {string} */ id) => {
    setReminders((prev) => toggleReminder(prev, id));
  }, []);

  const replaceAll = useCallback((/** @type {import('../types.js').Reminder[]} */ next) => {
    setReminders(next);
  }, []);

  const markDueNotified = useCallback((/** @type {string[]} */ ids) => {
    setReminders((prev) => markNotified(prev, ids));
  }, []);

  return {
    reminders,
    visible,
    counts,
    categories,
    filter,
    setFilter,
    category,
    setCategory,
    query,
    setQuery,
    add,
    edit,
    remove,
    toggle,
    replaceAll,
    markDueNotified,
    dueForNotify,
  };
}
