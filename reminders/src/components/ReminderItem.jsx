import { formatDueLabel, formatRelativeStatus, isOverdue } from '../utils/date.js';

const PRIORITY_LABEL = { high: '高优先级', medium: '中优先级', low: '低优先级' };
const REPEAT_LABEL = { none: '', daily: '每天', weekly: '每周', monthly: '每月' };

/**
 * 单条提醒卡片。
 *
 * @param {{
 *   reminder: import('../types.js').Reminder,
 *   onToggle: (id: string) => void,
 *   onEdit: (reminder: import('../types.js').Reminder) => void,
 *   onDelete: (id: string) => void,
 * }} props
 */
export function ReminderItem({ reminder, onToggle, onEdit, onDelete }) {
  const overdue = !reminder.completed && isOverdue(reminder.dueAt);

  return (
    <article
      className="reminder-card"
      data-priority={reminder.priority}
      data-completed={reminder.completed}
    >
      <button
        className="check"
        type="button"
        aria-label={reminder.completed ? '标记为未完成' : '标记为已完成'}
        onClick={() => onToggle(reminder.id)}
      >
        {reminder.completed ? '✓' : ''}
      </button>
      <div>
        <h3 className="reminder-title">{reminder.title}</h3>
        {reminder.notes ? <p className="reminder-notes">{reminder.notes}</p> : null}
        <p className="reminder-meta">
          {formatDueLabel(reminder.dueAt)} · {formatRelativeStatus(reminder.dueAt, reminder.completed)}
        </p>
        <div className="chips">
          <span className="chip">{reminder.category}</span>
          <span className="chip">{PRIORITY_LABEL[reminder.priority]}</span>
          {REPEAT_LABEL[reminder.repeat] ? <span className="chip">{REPEAT_LABEL[reminder.repeat]}</span> : null}
          {overdue ? (
            <span className="chip" data-tone="overdue">
              已过期
            </span>
          ) : null}
        </div>
      </div>
      <div className="card-actions">
        <button type="button" className="ghost-btn" onClick={() => onEdit(reminder)}>
          编辑
        </button>
        <button type="button" className="ghost-btn danger-btn" onClick={() => onDelete(reminder.id)}>
          删除
        </button>
      </div>
    </article>
  );
}
