const state = {
  posts: [],
  activeTag: '全部',
  searchTerm: '',
};

document.addEventListener('DOMContentLoaded', async () => {
  setupMenuToggle();
  initSearchFromUrl();
  await loadPosts();
  setupSearch();
  renderAll();
});

async function loadPosts() {
  try {
    const res = await fetch('data/posts.json');
    const data = await res.json();
    state.posts = data.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (err) {
    console.error('加载文章失败', err);
  }
}

function setupSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  if (state.searchTerm) {
    input.value = state.searchTerm;
  }
  input.addEventListener('input', (e) => {
    state.searchTerm = e.target.value.trim().toLowerCase();
    renderAll();
  });
}

function initSearchFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace('#', ''));
  const query = params.get('q') || hashParams.get('q');
  if (query) {
    state.searchTerm = query.toLowerCase();
  }
}

function renderAll() {
  renderTags();
  renderStats();
  renderPosts();
  updateLatest();
}

function renderTags() {
  const tagList = document.getElementById('tagList');
  if (!tagList) return;
  const counts = state.posts.reduce((acc, post) => {
    acc[post.tag] = (acc[post.tag] || 0) + 1;
    return acc;
  }, {});
  const tags = ['全部', ...Object.keys(counts).sort()];
  tagList.innerHTML = '';

  tags.forEach((tag) => {
    const btn = document.createElement('button');
    btn.className = `tag-chip${state.activeTag === tag ? ' active' : ''}`;
    btn.textContent = tag;
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = tag === '全部' ? state.posts.length : counts[tag] || 0;
    btn.appendChild(count);
    btn.addEventListener('click', () => {
      state.activeTag = tag;
      renderAll();
    });
    tagList.appendChild(btn);
  });
}

function renderStats() {
  const stats = document.getElementById('stats');
  if (!stats || !state.posts.length) return;
  const total = state.posts.length;
  const tags = new Set(state.posts.map((p) => p.tag));
  const latest = state.posts[0];
  const oldest = state.posts[state.posts.length - 1];
  stats.innerHTML = `
    <div>共 ${total} 篇文章 · ${tags.size} 个标签</div>
    <div>最新：${formatFullDate(latest.date)}</div>
    <div>最早：${formatFullDate(oldest.date)}</div>
  `;
}

function renderPosts() {
  const list = document.getElementById('postList');
  if (!list) return;
  const filtered = state.posts.filter((post) => {
    const matchesTag = state.activeTag === '全部' || post.tag === state.activeTag;
    const haystack = `${post.title} ${post.summary} ${post.tag} ${post.content || ''}`.toLowerCase();
    const matchesSearch = haystack.includes(state.searchTerm);
    return matchesTag && matchesSearch;
  });

  if (!filtered.length) {
    list.innerHTML = '<div class="empty-state">没有找到匹配的文章，换个关键词试试。</div>';
    return;
  }

  const grouped = filtered.reduce((acc, post) => {
    const year = new Date(post.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});

  const years = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => b - a);

  list.innerHTML = '';

  years.forEach((year) => {
    const block = document.createElement('section');
    block.className = 'year-block';
    const header = document.createElement('h2');
    header.innerHTML = `${year} <span class="count">(${grouped[year].length})</span>`;
    block.appendChild(header);

    grouped[year]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .forEach((post) => block.appendChild(renderPostCard(post)));

    list.appendChild(block);
  });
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

function updateLatest() {
  const latest = document.getElementById('latestDate');
  if (latest && state.posts.length) {
    latest.textContent = formatFullDate(state.posts[0].date);
  }
}

function formatFullDate(dateStr) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatShortDate(dateStr) {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function setupMenuToggle() {
  const page = document.querySelector('.page');
  const toggle = document.querySelector('.menu-toggle');
  const overlay = document.querySelector('.overlay');
  const closeMenu = () => page.classList.remove('sidebar-open');
  if (toggle) toggle.addEventListener('click', () => page.classList.toggle('sidebar-open'));
  if (overlay) overlay.addEventListener('click', closeMenu);
}
