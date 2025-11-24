# 日常留声 · 静态日记/博客

一个仿照 https://cinya-ma-blog.vercel.app/ 的静态网站。包含侧边栏、标签过滤、全文搜索、按年份归档，以及独立的文章页面。纯前端实现，直接放在 GitHub Pages 上即可公开阅读，只有有仓库写权限的人能修改内容。

## 快速预览

1. 打开 `index.html` 即可本地预览。
2. 文章数据存放在 `data/posts.json`，入口页由 `app.js` 渲染，单篇文章页由 `post.js` 渲染。

## 添加或修改文章

编辑 `data/posts.json`，每一篇文章遵循以下字段：

```json
{
  "title": "文章标题",
  "slug": "URL slug，需唯一，例：2025-11-24-my-post",
  "tag": "标签名称",
  "date": "YYYY-MM-DD",
  "summary": "列表页摘要",
  "content": "<p>支持基础 HTML 段落与引用…</p>"
}
```

保存后直接刷新页面即可看到更新；GitHub Pages 上无需额外构建流程。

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
