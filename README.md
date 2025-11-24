# 日常留声 · 静态日记/博客

一个仿照 https://cinya-ma-blog.vercel.app/ 的静态网站。包含侧边栏、标签过滤、全文搜索、按年份归档，以及独立的文章页面。纯前端实现，直接放在 GitHub Pages 上即可公开阅读，只有有仓库写权限的人能修改内容。

## 快速预览

1. 打开 `index.html` 即可本地预览。
2. 文章数据存放在 `data/posts.json`，入口页由 `app.js` 渲染，单篇文章页由 `post.js` 渲染。

## 在网页上编辑/发布（推荐迁移到 Netlify）

已经内置了 Decap CMS（原 Netlify CMS），访问 `/admin/` 可在网页里增删文章。要让“只有你能编辑、其他人只读”，建议将站点托管到 Netlify 并开启身份验证：

1. 在 Netlify 创建站点，选择 GitHub 仓库 `JustinFlex/diary-notes-pages`，构建命令留空，发布目录 `/`。
2. 启用 **Netlify Identity**（Settings → Identity → Enable Identity），添加你的邮箱为成员，并在 Registration 里选择 “Invite only”。
3. 在 Identity 的 **Git Gateway** 里点击 “Enable Git Gateway”。
4. 打开 `admin/config.yml`，把 `backend.name` 改成 `git-gateway`，并推送更新。
5. 之后访问 `https://你的Netlify域名/admin/` 登录即可在网页里编辑，提交后自动写回 GitHub 仓库并触发部署。

若坚持用 GitHub Pages，也可以用 GitHub OAuth + 轻量代理（netlify-cms-github-oauth-provider 等）。配置大致为：
- 保持 `backend.name: github`，在 `admin/config.yml` 填上 `base_url`/`auth_endpoint` 指向你的 OAuth 代理。再创建一个 GitHub OAuth App，回调地址指向该代理。
- 代理可以部署在 Render/Fly/Cloudflare Workers，开源实现参考 https://github.com/joemasilotti/netlify-cms-github-oauth-provider 。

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
