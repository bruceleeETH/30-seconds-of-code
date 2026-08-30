import { useEffect, useState } from 'react';
import { PRIORITY_OPTIONS, REPEAT_OPTIONS } from '../constants.js';
import { emptyDraft, reminderToDraft, validateDraft } from '../utils/reminder.js';
import { quickDueOptions, toDatetimeLocal } from '../utils/date.js';

/**
 * 新建 / 编辑提醒的对话框。
 *
 * @param {{
 *   open: boolean,
 *   reminder: import('../types.js').Reminder | null,
 *   categories: string[],
 *   onClose: () => void,
 *   onSubmit: (draft: import('../types.js').ReminderDraft) => void,
 * }} props
 */
export function ReminderForm({ open, reminder, categories, onClose, onSubmit }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    setError('');
    setDraft(reminder ? reminderToDraft(reminder, toDatetimeLocal) : emptyDraft());
  }, [open, reminder]);

  if (!open) {
    return null;
  }

  /**
   * @param {React.FormEvent<HTMLFormElement>} event
   */
  function handleSubmit(event) {
    event.preventDefault();
    const message = validateDraft(draft);
    if (message) {
      setError(message);
      return;
    }
    onSubmit(draft);
  }

  /**
   * @param {string} key
   * @returns {(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void}
   */
  function bind(key) {
    return (event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }));
  }

  return (
    <div className="backdrop" role="presentation" onClick={onClose}>
      <form
        className="dialog"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
        aria-labelledby="reminder-form-title"
      >
        <h2 id="reminder-form-title">{reminder ? '编辑提醒' : '新建提醒'}</h2>
        <div className="form-grid">
          <label className="field">
            <span>标题</span>
            <input
              value={draft.title}
              onChange={bind('title')}
              placeholder="例如：周五前提交周报"
              maxLength={80}
              autoFocus
            />
          </label>
          <label className="field">
            <span>备注</span>
            <textarea
              value={draft.notes}
              onChange={bind('notes')}
              rows={3}
              placeholder="补充细节，可选"
              maxLength={500}
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>截止时间</span>
              <input type="datetime-local" value={draft.dueAt} onChange={bind('dueAt')} />
              <div className="quick-dues">
                {quickDueOptions().map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="chip-btn"
                    onClick={() => setDraft((prev) => ({ ...prev, dueAt: option.value }))}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </label>
            <label className="field">
              <span>优先级</span>
              <select value={draft.priority} onChange={bind('priority')}>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>分类</span>
              <input
                list="category-options"
                value={draft.category}
                onChange={bind('category')}
                placeholder="工作 / 生活 / 自定义"
              />
              <datalist id="category-options">
                {categories.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span>重复</span>
              <select value={draft.repeat} onChange={bind('repeat')}>
                {REPEAT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error ? <p className="error">{error}</p> : null}
        </div>
        <div className="dialog-actions">
          <button type="button" className="ghost-btn" onClick={onClose}>
            取消
          </button>
          <button type="submit" className="primary-btn">
            {reminder ? '保存' : '添加'}
          </button>
        </div>
      </form>
    </div>
  );
}
