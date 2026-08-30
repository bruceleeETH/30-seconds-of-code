import { FILTERS } from '../constants.js';

/**
 * 左侧导航：过滤条件与分类。
 *
 * @param {{
 *   open: boolean,
 *   filter: import('../types.js').FilterId,
 *   counts: Record<import('../types.js').FilterId, number>,
 *   categories: string[],
 *   category: string | null,
 *   onFilter: (id: import('../types.js').FilterId) => void,
 *   onCategory: (name: string | null) => void,
 * }} props
 */
export function Sidebar({ open, filter, counts, categories, category, onFilter, onCategory }) {
  return (
    <aside className="sidebar" data-open={open}>
      <div className="brand">
        <h1>事记</h1>
        <p>写在纸上的那种提醒</p>
      </div>
      <nav className="nav-group" aria-label="筛选">
        <div className="nav-label">视图</div>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="nav-item"
            data-active={filter === item.id && !category}
            onClick={() => {
              onCategory(null);
              onFilter(item.id);
            }}
          >
            <span>{item.label}</span>
            <span className="nav-count">{counts[item.id]}</span>
          </button>
        ))}
      </nav>
      <nav className="nav-group" aria-label="分类">
        <div className="nav-label">分类</div>
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            className="nav-item"
            data-active={category === name}
            onClick={() => onCategory(category === name ? null : name)}
          >
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
