#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const dataPath = path.join(__dirname, '..', 'data', 'posts.json');

function ask(question, defaultsTo = '') {
  return new Promise((resolve) => {
    rl.question(`${question}${defaultsTo ? ` (${defaultsTo})` : ''}: `, (answer) => {
      resolve(answer.trim() || defaultsTo);
    });
  });
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function textToHtml(body) {
  const lines = body.split('\n');
  const blocks = [];
  let buf = [];
  lines.forEach((line) => {
    if (line.trim() === '') {
      if (buf.length) {
        blocks.push(buf.join(' '));
        buf = [];
      }
    } else {
      buf.push(line.trim());
    }
  });
  if (buf.length) blocks.push(buf.join(' '));

  return blocks
    .map((para) => {
      if (para.startsWith('>')) {
        return `<blockquote>${escapeHtml(para.replace(/^>\s*/, ''))}</blockquote>`;
      }
      return `<p>${escapeHtml(para)}</p>`;
    })
    .join('');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function save(posts) {
  const sorted = posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  fs.writeFileSync(dataPath, JSON.stringify(sorted, null, 2), 'utf8');
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

async function main() {
  console.log('=== 新增一篇文章 ===');
  const today = new Date();
  const defaultDate = today.toISOString().slice(0, 10);

  const title = await ask('标题');
  const tag = await ask('标签(如 生活/日常/阅读)', '日常');
  const date = await ask('日期(YYYY-MM-DD)', defaultDate);

  let slug = await ask('URL 标识(slug，不要有空格，可留空自动生成)', '');
  if (!slug) {
    slug = `${date}-${slugify(title) || 'post'}`;
  }

  const summary = await ask('列表摘要(一句话)');

  console.log('\n请粘贴正文，支持多行，空行分段，引用行可以 "> " 开头。输入单独一行 "." 结束。');
  const bodyLines = [];
  rl.setPrompt('> ');
  rl.prompt();
  for await (const line of rl) {
    if (line.trim() === '.') break;
    bodyLines.push(line);
    rl.prompt();
  }

  const content = textToHtml(bodyLines.join('\n'));

  const newPost = { title, slug, tag, date, summary, content };

  const posts = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  if (posts.some((p) => p.slug === slug)) {
    console.error(`slug 重复：${slug} 已存在`);
    process.exit(1);
  }

  posts.push(newPost);
  save(posts);
  console.log(`\n已保存 ✅ \n- 标题: ${title}\n- 日期: ${date}\n- 链接: post.html?slug=${slug}`);
  rl.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
