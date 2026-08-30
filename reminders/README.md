# 事记 · 提醒事项

本地优先的提醒事项 Web 应用，数据保存在浏览器 `localStorage`，无需后端。

## 功能

- 新建、编辑、完成、删除提醒
- 标题、备注、截止时间、优先级、分类、重复规则
- 待办 / 今天 / 即将到来 / 已过期 / 已完成筛选，以及按分类查看
- 搜索、浅色/深色主题
- 到期浏览器通知（需授权）
- JSON 导入导出备份

快捷键：`N` 新建，`/` 聚焦搜索，`Esc` 关闭弹层。

## 本地运行

```bash
cd reminders
npm install
npm run dev
```

浏览器打开提示的本地地址（默认 `http://localhost:5173`）。

```bash
npm test
npm run build
```
