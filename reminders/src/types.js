/**
 * 共享 JSDoc 类型定义。此文件仅作类型文档，无运行时导出。
 *
 * @typedef {'low' | 'medium' | 'high'} Priority
 * @typedef {'none' | 'daily' | 'weekly' | 'monthly'} RepeatRule
 * @typedef {'inbox' | 'today' | 'upcoming' | 'overdue' | 'completed' | 'all'} FilterId
 *
 * @typedef {Object} Reminder
 * @property {string} id
 * @property {string} title
 * @property {string} notes
 * @property {string | null} dueAt ISO 日期时间，无截止则为 null
 * @property {Priority} priority
 * @property {string} category
 * @property {boolean} completed
 * @property {string | null} completedAt
 * @property {RepeatRule} repeat
 * @property {boolean} notified 是否已对当前截止时间发出过通知
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {Object} ReminderDraft
 * @property {string} title
 * @property {string} notes
 * @property {string} dueAt 本地 datetime-local 字符串，可为空
 * @property {Priority} priority
 * @property {string} category
 * @property {RepeatRule} repeat
 */

export {};
