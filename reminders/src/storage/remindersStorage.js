/**
 * 提醒事项的本地持久化。
 */

import { STORAGE_KEY } from '../constants.js';

/**
 * 判断值是否为合法提醒对象。
 *
 * @param {unknown} value
 * @returns {value is import('../types.js').Reminder}
 */
function isReminder(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = /** @type {Record<string, unknown>} */ (value);
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.notes === 'string' &&
    (item.dueAt === null || typeof item.dueAt === 'string') &&
    (item.priority === 'low' || item.priority === 'medium' || item.priority === 'high') &&
    typeof item.category === 'string' &&
    typeof item.completed === 'boolean' &&
    (item.completedAt === null || typeof item.completedAt === 'string') &&
    (item.repeat === 'none' || item.repeat === 'daily' || item.repeat === 'weekly' || item.repeat === 'monthly') &&
    typeof item.notified === 'boolean' &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string'
  );
}

/**
 * 从 localStorage 读取提醒列表；损坏数据会被忽略。
 *
 * @param {Pick<Storage, 'getItem'>} [storage]
 * @returns {import('../types.js').Reminder[]}
 */
export function loadReminders(storage = localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isReminder);
  } catch {
    return [];
  }
}

/**
 * 将提醒列表写入 localStorage。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @param {Pick<Storage, 'setItem'>} [storage]
 * @returns {void}
 */
export function saveReminders(reminders, storage = localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

/**
 * 导出为可下载的 JSON 文本。
 *
 * @param {import('../types.js').Reminder[]} reminders
 * @returns {string}
 */
export function exportRemindersJson(reminders) {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), reminders }, null, 2);
}

/**
 * 从导入的 JSON 文本解析提醒列表。
 *
 * @param {string} text
 * @returns {import('../types.js').Reminder[]}
 */
export function importRemindersJson(text) {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : parsed?.reminders;
  if (!Array.isArray(list)) {
    throw new Error('导入文件格式不正确');
  }
  const valid = list.filter(isReminder);
  if (!valid.length && list.length) {
    throw new Error('导入文件中没有有效的提醒事项');
  }
  return valid;
}
