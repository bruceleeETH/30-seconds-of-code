import { useEffect, useRef, useState } from 'react';
import { FILTERS, NOTIFY_PREF_KEY } from './constants.js';
import { ReminderForm } from './components/ReminderForm.jsx';
import { ReminderItem } from './components/ReminderItem.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { useDueNotifications } from './hooks/useDueNotifications.js';
import { useReminders } from './hooks/useReminders.js';
import { useTheme } from './hooks/useTheme.js';
import { canNotify, requestNotifyPermission } from './notifications/browserNotify.js';
import { exportRemindersJson, importRemindersJson } from './storage/remindersStorage.js';

/**
 * 应用根组件：布局、快捷键、导入导出与通知开关。
 *
 * @returns {JSX.Element}
 */
export default function App() {
  const store = useReminders();
  const { theme, toggleTheme } = useTheme();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(/** @type {import('./types.js').Reminder | null} */ (null));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [notifyOn, setNotifyOn] = useState(() => localStorage.getItem(NOTIFY_PREF_KEY) === 'on');
  const searchRef = useRef(/** @type {HTMLInputElement | null} */ (null));
  const importRef = useRef(/** @type {HTMLInputElement | null} */ (null));

  useDueNotifications(store.dueForNotify, store.markDueNotified);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    /**
     * @param {KeyboardEvent} event
     */
    function onKey(event) {
      const target = /** @type {HTMLElement} */ (event.target);
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((event.key === 'n' || event.key === 'N') && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        openCreate();
      }
      if (event.key === '/' && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setFormOpen(false);
        setSidebarOpen(false);
        setMoreOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filterLabel = FILTERS.find((item) => item.id === store.filter)?.label ?? '全部';
  const heading = store.category ? store.category : filterLabel;

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setSidebarOpen(false);
  }

  /**
   * @param {import('./types.js').Reminder} reminder
   */
  function openEdit(reminder) {
    setEditing(reminder);
    setFormOpen(true);
  }

  /**
   * @param {import('./types.js').ReminderDraft} draft
   */
  function handleSubmit(draft) {
    if (editing) {
      store.edit(editing.id, draft);
      setToast('已保存修改');
    } else {
      store.add(draft);
      setToast('已添加提醒');
    }
    setFormOpen(false);
    setEditing(null);
  }

  /**
   * @param {string} id
   */
  function handleDelete(id) {
    if (window.confirm('确定删除这条提醒？')) {
      store.remove(id);
      setToast('已删除');
    }
  }

  function handleExport() {
    const blob = new Blob([exportRemindersJson(store.reminders)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shiji-reminders-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast('已导出 JSON');
  }

  /**
   * @param {React.ChangeEvent<HTMLInputElement>} event
   */
  async function handleImport(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const imported = importRemindersJson(text);
      store.replaceAll(imported);
      setToast(`已导入 ${imported.length} 条提醒`);
    } catch (error) {
      setToast(error instanceof Error ? error.message : '导入失败');
    }
  }

  async function handleNotifyToggle() {
    if (notifyOn) {
      localStorage.setItem(NOTIFY_PREF_KEY, 'off');
      setNotifyOn(false);
      setToast('已关闭到期通知');
      return;
    }
    if (!canNotify()) {
      setToast('当前浏览器不支持通知');
      return;
    }
    const permission = await requestNotifyPermission();
    if (permission !== 'granted') {
      setToast('未获得通知权限');
      return;
    }
    localStorage.setItem(NOTIFY_PREF_KEY, 'on');
    setNotifyOn(true);
    setToast('到期时将弹出系统通知');
  }

  return (
    <div className="app">
      {sidebarOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="关闭菜单"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <Sidebar
        open={sidebarOpen}
        filter={store.filter}
        counts={store.counts}
        categories={store.categories}
        category={store.category}
        onFilter={(id) => {
          store.setFilter(id);
          setSidebarOpen(false);
        }}
        onCategory={(name) => {
          store.setCategory(name);
          setSidebarOpen(false);
        }}
      />
      <main className="main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label="打开菜单"
            onClick={() => setSidebarOpen((open) => !open)}
          >
            ☰
          </button>
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              ref={searchRef}
              value={store.query}
              onChange={(event) => store.setQuery(event.target.value)}
              placeholder="搜索标题、备注或分类（/）"
            />
          </label>
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="切换主题">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <div className="toolbar-extra desktop-only">
            <button type="button" className="ghost-btn" onClick={handleNotifyToggle}>
              {notifyOn ? '通知开' : '通知关'}
            </button>
            <button type="button" className="ghost-btn" onClick={handleExport}>
              导出
            </button>
            <button type="button" className="ghost-btn" onClick={() => importRef.current?.click()}>
              导入
            </button>
          </div>
          <div className="more-wrap mobile-only">
            <button
              type="button"
              className="ghost-btn"
              aria-expanded={moreOpen}
              aria-label="更多操作"
              onClick={() => setMoreOpen((open) => !open)}
            >
              更多
            </button>
            {moreOpen ? (
              <div className="more-menu">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    handleNotifyToggle();
                  }}
                >
                  {notifyOn ? '关闭通知' : '开启通知'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    handleExport();
                  }}
                >
                  导出 JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    importRef.current?.click();
                  }}
                >
                  导入 JSON
                </button>
              </div>
            ) : null}
          </div>
          <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImport} />
          <button type="button" className="primary-btn" onClick={openCreate}>
            新建
          </button>
        </header>
        <section className="content">
          <div className="stats">
            <article className="stat-card">
              <span>待办</span>
              <strong>{store.counts.inbox}</strong>
            </article>
            <article className="stat-card">
              <span>今天</span>
              <strong>{store.counts.today}</strong>
            </article>
            <article className="stat-card">
              <span>已过期</span>
              <strong>{store.counts.overdue}</strong>
            </article>
          </div>
          <h2 className="section-title">{heading}</h2>
          {store.visible.length === 0 ? (
            <div className="empty">
              <h2>这一页还是空白</h2>
              <p>按 N 或点击「新建」写下一件要做的事。</p>
            </div>
          ) : (
            <div className="list">
              {store.visible.map((item) => (
                <ReminderItem
                  key={item.id}
                  reminder={item}
                  onToggle={store.toggle}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <ReminderForm
        open={formOpen}
        reminder={editing}
        categories={store.categories}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  );
}
