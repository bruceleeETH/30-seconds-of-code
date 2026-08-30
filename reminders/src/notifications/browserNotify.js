/**
 * 浏览器通知封装。
 */

/**
 * 当前环境是否支持 Notification API。
 *
 * @returns {boolean}
 */
export function canNotify() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * 请求通知权限。
 *
 * @returns {Promise<NotificationPermission | 'unsupported'>}
 */
export async function requestNotifyPermission() {
  if (!canNotify()) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission;
  }
  return Notification.requestPermission();
}

/**
 * 发送一条浏览器通知。
 *
 * @param {{ title: string, body?: string }} payload
 * @returns {void}
 */
export function showNotification(payload) {
  if (!canNotify() || Notification.permission !== 'granted') {
    return;
  }
  try {
    new Notification(payload.title, {
      body: payload.body ?? '',
      tag: payload.title,
    });
  } catch {
    // 部分环境（如无用户手势的 iframe）可能抛错，静默忽略。
  }
}
