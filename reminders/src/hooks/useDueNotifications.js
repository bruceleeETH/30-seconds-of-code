import { useEffect, useRef } from 'react';
import { NOTIFY_PREF_KEY } from '../constants.js';
import { canNotify, showNotification } from '../notifications/browserNotify.js';
import { formatDueLabel } from '../utils/date.js';

/**
 * 在用户已开启通知偏好且浏览器授权后，对到期提醒弹出系统通知。
 *
 * @param {import('../types.js').Reminder[]} dueItems
 * @param {(ids: string[]) => void} onNotified
 * @returns {void}
 */
export function useDueNotifications(dueItems, onNotified) {
  const seen = useRef(new Set());

  useEffect(() => {
    if (!dueItems.length) {
      return;
    }
    if (!canNotify() || Notification.permission !== 'granted') {
      return;
    }
    if (localStorage.getItem(NOTIFY_PREF_KEY) !== 'on') {
      return;
    }

    const fresh = dueItems.filter((item) => !seen.current.has(item.id));
    if (!fresh.length) {
      return;
    }

    fresh.forEach((item) => {
      seen.current.add(item.id);
      showNotification({
        title: `提醒：${item.title}`,
        body: `${item.category} · ${formatDueLabel(item.dueAt)}`,
      });
    });
    onNotified(fresh.map((item) => item.id));
  }, [dueItems, onNotified]);
}
