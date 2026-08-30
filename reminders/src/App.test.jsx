import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';
import { STORAGE_KEY, THEME_KEY } from './constants.js';

describe('App', () => {
  it('creates, completes, edits and deletes a reminder', async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(THEME_KEY);
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('这一页还是空白')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /新建/ }));
    await user.type(screen.getByPlaceholderText(/周五前/), '写周报');
    await user.type(screen.getByPlaceholderText(/补充细节/), '附上数据表');
    await user.click(screen.getByRole('button', { name: '添加' }));

    expect(screen.getByText('写周报')).toBeInTheDocument();
    expect(screen.getByText('附上数据表')).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: '标记为已完成' }));
    await user.click(screen.getByRole('button', { name: /已完成/ }));
    expect(screen.getByText('写周报')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '编辑' }));
    const title = screen.getByPlaceholderText(/周五前/);
    await user.clear(title);
    await user.type(title, '改周报');
    await user.click(screen.getByRole('button', { name: '保存' }));
    expect(screen.getByText('改周报')).toBeInTheDocument();

    window.confirm = () => true;
    await user.click(screen.getByRole('button', { name: '删除' }));
    expect(screen.queryByText('改周报')).not.toBeInTheDocument();
  });
});
