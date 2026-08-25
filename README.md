# Memory Book

一个模拟真实手帐体验的数字日记产品。

Memory Book 不是把日记做成表单，而是把照片、文字和生活片段整理成一本可以持续书写、翻阅和回看的数字回忆书。

## Project Background

很多数字日记产品强调效率、分类和结构化输入，体验更接近表单或知识库。它们可以很好地保存信息，但常常缺少真实手帐里的材质、翻页、空白、照片和时间痕迹。

Memory Book 尝试通过实体书架、一天一页、左右翻页、拍立得照片、多种纸张和月历回顾，让数字记录更接近一本真实存在的旅行手帐或人生回忆录。

## Core Features

- 创建多本回忆书
- 修改书名、小标题和封面照片
- 每日记录，一天对应一张物理纸页
- 左右点击翻页
- 空白页保留，保持书本的物理连续性
- 上传图片并生成拍立得样式
- 多种纸张样式选择
- 月历查看历史日记
- 首页展示最近回忆
- 使用 `localStorage` 本地保存，刷新后内容仍然存在

## Product Design

Memory Book 的核心设计规则是：

```text
一张物理纸页 = 一天
向右翻一页 = 下一天
向左翻一页 = 前一天
```

即使某一天没有写日记，这一页也会作为空白页保留下来。这个规则让数字产品拥有真实书本的连续性：用户不是在打开一个数据列表，而是在翻阅一本按时间自然生长的书。

## Iteration Process

这个 Demo 从静态视觉原型开始，逐步完成了可用的 MVP 闭环：

1. 静态 UI Demo：建立书架、书本、纸张、拍立得和手帐材质方向。
2. 编辑与保存：用 `localStorage` 保存书本、页面和图片。
3. 多书本系统：支持创建多本回忆书。
4. 图片上传：将本地图片转为 Base64 并以拍立得样式展示。
5. 月历目录：通过日历查看某本书的历史记录。
6. 真实翻页：点击纸张左右边缘在日记页之间移动。
7. 空白物理页模型：没有内容的日期也有稳定页码。
8. 封面个性化：支持编辑书名、小标题和封面照片。

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- lucide-react
- react-pageflip
- localStorage

## Local Development

```bash
npm install
npm run dev
```

打开：

```text
http://localhost:3000/books
```

常用检查：

```bash
npm run build
npm run lint
```

当前本地数据保存在：

```text
localStorage key: memory-book-mvp-v1
```

如需重新体验首次打开效果，可以在浏览器 DevTools 中删除这个 localStorage key。

## Screenshots

截图文件夹已预留在 `public/screenshots/`。添加真实截图后，以下链接会自动显示。

### Bookshelf

![Bookshelf](./public/screenshots/bookshelf.png)

### Diary Editor

![Diary Editor](./public/screenshots/editor.png)

### Calendar

![Calendar](./public/screenshots/calendar.png)

## Project Structure

```text
app/                         Next.js App Router pages
components/                  Shared UI and feature components
components/memory/           Memory Book product screens
components/memory/calendar/  Book calendar components
src/components/              Feature-specific reusable components
src/lib/                     Local storage and state helpers
src/types/                   Product data types
data/                        Initial seed data and paper style presets
public/screenshots/          Portfolio screenshots
```

## Deployment

推荐部署到 Vercel。

原因：

- 项目使用 Next.js App Router，Vercel 对 Next.js 支持最好。
- 不需要后端和数据库，当前 MVP 可以直接以前端应用部署。
- `localStorage` 数据保存在用户浏览器中，适合 Demo 和作品集演示。

## Roadmap

- AI 文学润色
- 云端同步
- 多设备支持
- 更真实的翻页动画
- 更多纸张和贴纸系统
- 导出实体回忆册

## Notes

当前版本是作品集 MVP。它聚焦于产品体验、交互闭环和视觉方向，没有接入登录、后端、数据库、支付或社区功能。
