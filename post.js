const pageState = {
  posts: [],
  current: null,
};

document.addEventListener('DOMContentLoaded', async () => {
  setupMenuToggle();
  await loadPosts();
  renderSidebar();
  renderPost();
  renderRelated();
  setupSearchRedirect();
});

async function loadPosts() {
  const res = await fetch('data/posts.json');
  pageState.posts = (await res.json()).sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderPost() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const article = document.getElementById('article');
  const tagEl = document.getElementById('postTag');
  const titleEl = document.getElementById('postTitle');
  const metaEl = document.getElementById('postMeta');
  const bodyEl = document.getElementById('postBody');

  if (!slug) {
    article.innerHTML = '<p>未找到这篇文章。</p>';
    return;
  }

  const found = pageState.posts.find((p) => p.slug === slug);
  if (!found) {
    article.innerHTML = '<p>文章不存在或已被移除。</p>';
    return;
  }

  pageState.current = found;
  document.title = `${found.title} | 日常留声`;
  tagEl.textContent = found.tag;
  titleEl.textContent = found.title;
  metaEl.textContent = `${formatFullDate(found.date)} · 约 ${estimateMinutes(found.content)} 分钟`;
  bodyEl.innerHTML = toHtml(found.content || '');
}

function renderSidebar() {
  renderSidebarTags();
  renderSidebarStats();
}

function renderSidebarTags() {
  const tagList = document.getElementById('tagList');
  if (!tagList) return;
  const counts = pageState.posts.reduce((acc, post) => {
    acc[post.tag] = (acc[post.tag] || 0) + 1;
    return acc;
  }, {});
  const tags = ['全部', ...Object.keys(counts).sort()];
  tagList.innerHTML = '';

  tags.forEach((tag) => {
    const btn = document.createElement('button');
    btn.className = 'tag-chip';
    btn.textContent = tag;
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = tag === '全部' ? pageState.posts.length : counts[tag] || 0;
    btn.appendChild(count);
    btn.addEventListener('click', () => {
      const query = tag === '全部' ? '' : `?q=${encodeURIComponent(tag)}`;
      window.location.href = `index.html${query}`;
    });
    tagList.appendChild(btn);
  });
}

function renderSidebarStats() {
  const stats = document.getElementById('stats');
  if (!stats || !pageState.posts.length) return;
  const total = pageState.posts.length;
  const tags = new Set(pageState.posts.map((p) => p.tag));
  const latest = pageState.posts[0];
  const oldest = pageState.posts[pageState.posts.length - 1];
  stats.innerHTML = `
    <div>共 ${total} 篇文章 · ${tags.size} 个标签</div>
    <div>最新：${formatFullDate(latest.date)}</div>
    <div>最早：${formatFullDate(oldest.date)}</div>
  `;
}

function renderRelated() {
  const section = document.getElementById('relatedSection');
  const list = document.getElementById('relatedList');
  if (!section || !list || !pageState.current) return;

  const related = pageState.posts
    .filter((p) => p.tag === pageState.current.tag && p.slug !== pageState.current.slug)
    .slice(0, 3);

  if (!related.length) {
    section.style.display = 'none';
    return;
  }

  list.innerHTML = '';
  related.forEach((post) => list.appendChild(renderPostCard(post)));
}

function renderPostCard(post) {
  const card = document.createElement('article');
  card.className = 'post-card';
  card.innerHTML = `
    <div>
      <div class="title"><a href="post.html?slug=${encodeURIComponent(post.slug)}">${post.title}</a></div>
      <div class="meta">
        <span class="badge">${post.tag}</span>
        <span>${formatFullDate(post.date)}</span>
      </div>
      <p class="summary">${post.summary}</p>
    </div>
    <div class="date">${formatShortDate(post.date)}</div>
  `;
  return card;
}

function setupSearchRedirect() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const term = input.value.trim();
      const query = term ? `?q=${encodeURIComponent(term)}` : '';
      window.location.href = `index.html${query}`;
    }
  });
}

function formatFullDate(dateStr) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatShortDate(dateStr) {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function estimateMinutes(html) {
  const text = toHtml(html || '').replace(/<[^>]+>/g, ' ');
  const minutes = Math.max(1, Math.round(text.length / 350));
  return minutes;
}

function setupMenuToggle() {
  const page = document.querySelector('.page');
  const toggle = document.querySelector('.menu-toggle');
  const overlay = document.querySelector('.overlay');
  const closeMenu = () => page.classList.remove('sidebar-open');
  if (toggle) toggle.addEventListener('click', () => page.classList.toggle('sidebar-open'));
  if (overlay) overlay.addEventListener('click', closeMenu);
}

function toHtml(md) {
  if (window.marked) {
    return window.marked.parse(md);
  }
  return md;
}
