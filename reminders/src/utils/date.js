/**
 * 日期时间工具。
 */

/**
 * 将 Date 格式化为本地 `YYYY-MM-DDTHH:mm`，供 datetime-local 输入使用。
 *
 * @param {Date} date
 * @returns {string}
 */
export function toDatetimeLocal(date) {
  const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * 将本地 datetime-local 字符串解析为 ISO 字符串；空值返回 null。
 *
 * @param {string} value
 * @returns {string | null}
 */
export function fromDatetimeLocal(value) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}

/**
 * 判断两个日期是否为同一自然日。
 *
 * @param {Date} a
 * @param {Date} b
 * @returns {boolean}
 */
export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * 判断给定 ISO 时间是否落在今天。
 *
 * @param {string | null} iso
 * @param {Date} [now]
 * @returns {boolean}
 */
export function isDueToday(iso, now = new Date()) {
  if (!iso) {
    return false;
  }
  return isSameDay(new Date(iso), now);
}

/**
 * 判断给定 ISO 时间是否已过期（早于当前时刻且不是今天未到点也可过期）。
 *
 * @param {string | null} iso
 * @param {Date} [now]
 * @returns {boolean}
 */
export function isOverdue(iso, now = new Date()) {
  if (!iso) {
    return false;
  }
  return new Date(iso).getTime() < now.getTime();
}

/**
 * 判断给定 ISO 时间是否在未来（不含今天已过时刻的“即将”语义由调用方组合）。
 *
 * @param {string | null} iso
 * @param {Date} [now]
 * @returns {boolean}
 */
export function isUpcoming(iso, now = new Date()) {
  if (!iso) {
    return false;
  }
  const due = new Date(iso);
  return due.getTime() >= now.getTime() && !isSameDay(due, now);
}

/**
 * 按重复规则计算下一次截止时间。
 *
 * @param {string} iso
 * @param {import('../types.js').RepeatRule} rule
 * @returns {string | null}
 */
export function nextDueAt(iso, rule) {
  if (rule === 'none') {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  if (rule === 'daily') {
    date.setDate(date.getDate() + 1);
  } else if (rule === 'weekly') {
    date.setDate(date.getDate() + 7);
  } else if (rule === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString();
}

/**
 * 以中文习惯格式化截止时间。
 *
 * @param {string | null} iso
 * @param {Date} [now]
 * @returns {string}
 */
export function formatDueLabel(iso, now = new Date()) {
  if (!iso) {
    return '无截止时间';
  }
  const due = new Date(iso);
  if (Number.isNaN(due.getTime())) {
    return '时间无效';
  }

  const time = due.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSameDay(due, now)) {
    return `今天 ${time}`;
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(due, tomorrow)) {
    return `明天 ${time}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(due, yesterday)) {
    return `昨天 ${time}`;
  }

  return due.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * 生成表单里的快捷截止时间。
 *
 * @param {Date} [now]
 * @returns {{ id: string, label: string, value: string }[]}
 */
export function quickDueOptions(now = new Date()) {
  const tonight = new Date(now);
  tonight.setHours(20, 0, 0, 0);
  if (tonight.getTime() <= now.getTime()) {
    tonight.setDate(tonight.getDate() + 1);
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);
  nextWeek.setHours(9, 0, 0, 0);

  return [
    { id: 'tonight', label: '今晚', value: toDatetimeLocal(tonight) },
    { id: 'tomorrow', label: '明天上午', value: toDatetimeLocal(tomorrow) },
    { id: 'week', label: '下周', value: toDatetimeLocal(nextWeek) },
    { id: 'clear', label: '清除', value: '' },
  ];
}

/**
 * 返回相对截止时间的简短状态文案。
 *
 * @param {string | null} iso
 * @param {boolean} completed
 * @param {Date} [now]
 * @returns {string}
 */
export function formatRelativeStatus(iso, completed, now = new Date()) {
  if (completed) {
    return '已完成';
  }
  if (!iso) {
    return '随时';
  }
  const due = new Date(iso);
  const diff = due.getTime() - now.getTime();
  if (diff < 0) {
    const minutes = Math.round(-diff / 60000);
    if (minutes < 60) {
      return `已过期 ${minutes} 分钟`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 24) {
      return `已过期 ${hours} 小时`;
    }
    return `已过期 ${Math.round(hours / 24)} 天`;
  }
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) {
    return `${minutes} 分钟后`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} 小时后`;
  }
  return `${Math.round(hours / 24)} 天后`;
}
