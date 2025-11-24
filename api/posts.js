const https = require('https');

const {
  ADMIN_TOKEN,
  GITHUB_TOKEN,
  REPO_OWNER = 'JustinFlex',
  REPO_NAME = 'diary-notes-pages',
  REPO_BRANCH = 'main',
} = process.env;

module.exports = async function handler(req, res) {
  setCors(res, req.headers.origin);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  if (!ADMIN_TOKEN || !GITHUB_TOKEN) {
    return send(res, 500, { error: 'Server missing ADMIN_TOKEN or GITHUB_TOKEN' });
  }

  const authHeader = req.headers['authorization'] || '';
  if (authHeader !== `Bearer ${ADMIN_TOKEN}`) {
    return send(res, 401, { error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const file = await fetchFile();
      return send(res, 200, { posts: file.posts, sha: file.sha });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        return send(res, 400, { error: 'Invalid JSON' });
      }

      const posts = parsed.posts;
      const message = parsed.message || 'chore: update posts';
      if (!Array.isArray(posts)) {
        return send(res, 400, { error: '"posts" must be an array' });
      }

      const normalized = normalizePosts(posts);
      const json = JSON.stringify(normalized, null, 2);
      const content = Buffer.from(json, 'utf8').toString('base64');

      const file = await fetchFile();
      await updateFile({ content, sha: file.sha, message });
      return send(res, 200, { ok: true });
    }

    res.setHeader('Allow', 'GET,POST,OPTIONS');
    return send(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: 'Server error', detail: err.message });
  }
};

function setCors(res, origin) {
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function normalizePosts(posts) {
  const seen = new Set();
  const cleaned = posts.map((p) => ({ ...p }));

  cleaned.forEach((p) => {
    if (!p.slug) {
      throw new Error('每篇文章必须有 slug');
    }
    const key = (p.slug || '').trim();
    if (!key) {
      throw new Error('slug 不能为空');
    }
    if (seen.has(key)) {
      throw new Error(`slug 重复: ${key}`);
    }
    seen.add(key);
  });

  cleaned.sort((a, b) => new Date(b.date) - new Date(a.date));
  return cleaned;
}

async function fetchFile() {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/data/posts.json?ref=${REPO_BRANCH}`;
  const res = await ghRequest(url);
  if (res.statusCode !== 200) {
    throw new Error(`GitHub GET failed: ${res.statusCode} ${res.body}`);
  }
  const payload = JSON.parse(res.body);
  const content = Buffer.from(payload.content, 'base64').toString('utf8');
  const posts = JSON.parse(content);
  return { posts, sha: payload.sha };
}

async function updateFile({ content, sha, message }) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/data/posts.json`;
  const body = JSON.stringify({
    message,
    content,
    sha,
    branch: REPO_BRANCH,
  });
  const res = await ghRequest(url, {
    method: 'PUT',
    body,
    headers: { 'Content-Type': 'application/json' },
  });
  if (res.statusCode >= 300) {
    throw new Error(`GitHub PUT failed: ${res.statusCode} ${res.body}`);
  }
}

function ghRequest(url, opts = {}) {
  const headers = {
    'User-Agent': 'diary-admin',
    Accept: 'application/vnd.github+json',
    Authorization: `token ${GITHUB_TOKEN}`,
    ...(opts.headers || {}),
  };

  return new Promise((resolve, reject) => {
    const req = https.request(url, { method: opts.method || 'GET', headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (opts.body) req.write(opts.body);
    req.end();
  });
}
