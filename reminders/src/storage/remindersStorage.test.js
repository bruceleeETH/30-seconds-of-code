import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../constants.js';
import { createReminder, emptyDraft } from '../utils/reminder.js';
import { exportRemindersJson, importRemindersJson, loadReminders, saveReminders } from './remindersStorage.js';

/**
 * 简易内存 Storage。
 *
 * @returns {Pick<Storage, 'getItem' | 'setItem'> & { store: Record<string, string> }}
 */
function memoryStorage() {
  /** @type {Record<string, string>} */
  const store = {};
  return {
    store,
    getItem(key) {
      return store[key] ?? null;
    },
    setItem(key, value) {
      store[key] = value;
    },
  };
}

describe('reminders storage', () => {
  it('saves and loads valid reminders', () => {
    const storage = memoryStorage();
    const reminder = createReminder({ ...emptyDraft(), title: '读书' });
    saveReminders([reminder], storage);
    expect(storage.store[STORAGE_KEY]).toContain('读书');
    expect(loadReminders(storage)).toEqual([reminder]);
  });

  it('ignores corrupted payloads', () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{not-json');
    expect(loadReminders(storage)).toEqual([]);
    storage.setItem(STORAGE_KEY, JSON.stringify([{ title: '残缺' }]));
    expect(loadReminders(storage)).toEqual([]);
  });

  it('exports and imports JSON payloads', () => {
    const reminder = createReminder({ ...emptyDraft(), title: '散步' });
    const text = exportRemindersJson([reminder]);
    expect(importRemindersJson(text)).toEqual([reminder]);
    expect(importRemindersJson(JSON.stringify([reminder]))).toEqual([reminder]);
    expect(() => importRemindersJson('{"hello":1}')).toThrow('导入文件格式不正确');
  });
});
