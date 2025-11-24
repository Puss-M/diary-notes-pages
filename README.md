# 日常留声 · 静态日记/博客

一个仿照 https://cinya-ma-blog.vercel.app/ 的静态网站。包含侧边栏、标签过滤、全文搜索、按年份归档，以及独立的文章页面。纯前端实现，直接放在 GitHub Pages 上即可公开阅读，只有有仓库写权限的人能修改内容。

## 快速预览

1. 打开 `index.html` 即可本地预览。
2. 文章数据存放在 `data/posts.json`，入口页由 `app.js` 渲染，单篇文章页由 `post.js` 渲染。

## 在网页上编辑/发布（Vercel + 自定义口令，推荐）

我们用一个 Vercel Serverless API 写回 GitHub 仓库，编辑时只需输入你设定的口令（存放在 Vercel 环境变量，不会写入仓库），访客仍然只读：

1. 在 Vercel 导入仓库 `JustinFlex/diary-notes-pages`，Framework 选 “Other”，Build Command 留空，Output `/`。
2. 在 Vercel 项目里设置环境变量（Production/Preview 同步）：
   - `ADMIN_TOKEN`：你自定义的后台口令（强密码，别写进仓库）。
   - `GITHUB_TOKEN`：GitHub Personal Access Token（repo 权限），用于 API 提交 `data/posts.json`。
   - 可选：`REPO_OWNER`、`REPO_NAME`、`REPO_BRANCH`（默认分别为 JustinFlex、diary-notes-pages、main）。
3. 部署完成后，访问 `https://你的-vercel-域名/admin/`：
   - 输入 `ADMIN_TOKEN`，点“保存口令”。
   - 点“拉取文章”，选择一篇或点“新建文章”，编辑后“保存”。
   - 会通过 `/api/posts` 提交到仓库并触发 Vercel 重新部署，几分钟后前台自动更新。

安全说明：
- 口令和 GitHub Token 只放在 Vercel 环境变量里，仓库和前端代码不会包含密钥。
- 前端调用 API 时用 `Authorization: Bearer <ADMIN_TOKEN>`，请勿泄露口令；如有泄露，旋即在 Vercel 换一个新的 `ADMIN_TOKEN`。

## 继续用命令行添加文章（备用）

```bash
node tools/addPost.js
```

按提示输入标题/标签/摘要/正文，正文支持 Markdown，空行分段；输入单独的 `.` 结束。脚本会写入 `data/posts.json` 并按日期排序，然后你再 `git add/commit/push` 即可。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个公开仓库（只有你有写权限即可保证别人只能阅读）。
2. 在本地初始化并推送代码：
   ```bash
   git init
   git add .
   git commit -m "chore: init diary site"
   git branch -M main
   git remote add origin git@github.com:<your-username>/<repo>.git
   git push -u origin main
   ```
3. 打开仓库 Settings → Pages，将部署来源设置为 `main` 分支的 `/` 根目录。
4. 几分钟后即可通过 `https://<your-username>.github.io/<repo>/` 访问；他人只能浏览，只有有推送权限的人能修改。
5. 如需绑定自定义域名，可在 Pages 里添加域名并在仓库根目录创建 `CNAME` 文件。
6. 建议为 `main` 分支开启保护（Protect Branch），避免误修改；需要协作时使用 Pull Request 审核。

## 自定义样式

- 颜色、圆角、阴影均集中在 `styles.css` 的 `:root` 变量中。
- 字体使用了 Space Grotesk + Spectral，可在头部自行替换为其他字体。
- 若需调整布局或添加动画，同样在 `styles.css` 中修改。

## 目录结构

- `index.html`：主页，包含标签过滤和搜索。
- `post.html`：文章模板，通过 `?slug=` 渲染对应内容。
- `styles.css`：配色与布局样式。
- `app.js`：主页逻辑（加载文章、渲染列表、搜索、标签）。
- `post.js`：文章页逻辑（渲染正文、阅读时长、相关推荐）。
- `data/posts.json`：文章数据源。

部署完成后，分享 GitHub Pages 地址即可公开阅读；只有你（或被你授予写权限的人）能在仓库中编辑内容。
