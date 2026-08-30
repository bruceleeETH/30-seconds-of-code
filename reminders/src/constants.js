/**
 * 应用级常量和默认分类。
 */

/** localStorage 中提醒列表的键名 */
export const STORAGE_KEY = 'shiji.reminders.v1';

/** localStorage 中主题偏好的键名 */
export const THEME_KEY = 'shiji.theme.v1';

/** localStorage 中通知偏好的键名 */
export const NOTIFY_PREF_KEY = 'shiji.notify.v1';

/**
 * 默认分类列表。
 * @type {readonly string[]}
 */
export const DEFAULT_CATEGORIES = Object.freeze([
  '工作',
  '生活',
  '学习',
  '健康',
  '其他',
]);

/**
 * 优先级选项。
 * @type {readonly { id: import('./types.js').Priority, label: string }[]}
 */
export const PRIORITY_OPTIONS = Object.freeze([
  { id: 'high', label: '高' },
  { id: 'medium', label: '中' },
  { id: 'low', label: '低' },
]);

/**
 * 重复规则选项。
 * @type {readonly { id: import('./types.js').RepeatRule, label: string }[]}
 */
export const REPEAT_OPTIONS = Object.freeze([
  { id: 'none', label: '不重复' },
  { id: 'daily', label: '每天' },
  { id: 'weekly', label: '每周' },
  { id: 'monthly', label: '每月' },
]);

/**
 * 侧栏过滤项。
 * @type {readonly { id: import('./types.js').FilterId, label: string }[]}
 */
export const FILTERS = Object.freeze([
  { id: 'inbox', label: '待办' },
  { id: 'today', label: '今天' },
  { id: 'upcoming', label: '即将到来' },
  { id: 'overdue', label: '已过期' },
  { id: 'completed', label: '已完成' },
  { id: 'all', label: '全部' },
]);
