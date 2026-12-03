#!/usr/bin/env node
// Refreshes the Substack counts shown on neiltaggart.me/dashboard.
//
// Substack's Cloudflare blocks GitHub Actions, so this runs daily on the VPS
// instead. It counts published Heuristix articles and public Notes, then
// commits src/data/substack-stats.json to the site repo through the GitHub
// API, but only when a count or date has changed. That commit triggers the
// normal deploy.
//
// Self-contained (no npm packages, Node 18+), so it can be copied on its own.
//
//   node substack-refresh.mjs --print          # fetch and print, change nothing
//   node substack-refresh.mjs --write <file>   # fetch and write a local file
//   node substack-refresh.mjs                  # fetch and commit if changed
//
// Committing needs a fine-grained GitHub token limited to Taggs/taggs.github.io
// with "Contents: Read and write", in SUBSTACK_REFRESH_TOKEN or in the file
// ~/.config/substack-refresh/token (chmod 600).

import { readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PUBLICATION = 'https://heuristix.substack.com';
// Notes are posted from both profiles: neiltaggart and heuristix1.
const NOTE_PROFILE_IDS = [119906254, 74583872];

const REPO = 'Taggs/taggs.github.io';
const BRANCH = 'master';
const PATH = 'src/data/substack-stats.json';

const UA = { 'User-Agent': 'Mozilla/5.0 (neiltaggart.me dashboard)' };

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

// Follows nextCursor until exhausted; maxPages guards against a runaway loop.
async function pageAll(baseUrl, maxPages = 100) {
  const items = [];
  let cursor = null;
  for (let page = 0; page < maxPages; page++) {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const j = await getJson(baseUrl + (cursor ? `${sep}cursor=${encodeURIComponent(cursor)}` : ''));
    items.push(...(j.posts ?? j.items ?? []));
    cursor = j.nextCursor;
    if (!cursor) return items;
  }
  throw new Error(`more than ${maxPages} pages at ${baseUrl}`);
}

async function fetchSubstack() {
  const posts = await pageAll(`${PUBLICATION}/api/v1/archive?sort=new&limit=20`);
  const articles = posts.filter((p) => p.type === 'newsletter');

  let notes = 0;
  let latestNote = null;
  for (const id of NOTE_PROFILE_IDS) {
    const items = await pageAll(`https://substack.com/api/v1/reader/feed/profile/${id}?types%5B%5D=note`);
    for (const it of items) {
      const c = it.comment;
      if (it.type !== 'comment' || c?.type !== 'feed' || c.user_id !== id) continue;
      notes++;
      if (!latestNote || c.date > latestNote) latestNote = c.date;
    }
  }

  return {
    url: PUBLICATION,
    articles: articles.length,
    latestArticle: articles[0]?.post_date ?? null,
    notes,
    latestNote,
    fetchedAt: new Date().toISOString(),
  };
}

// Compare everything except fetchedAt, so unchanged days make no commit.
const sameCounts = (a, b) => {
  const strip = ({ fetchedAt, ...rest } = {}) => JSON.stringify(rest);
  return strip(a) === strip(b);
};

async function readToken() {
  if (process.env.SUBSTACK_REFRESH_TOKEN) return process.env.SUBSTACK_REFRESH_TOKEN.trim();
  try {
    return (await readFile(join(homedir(), '.config/substack-refresh/token'), 'utf8')).trim();
  } catch {
    throw new Error('No token: set SUBSTACK_REFRESH_TOKEN or create ~/.config/substack-refresh/token');
  }
}

async function github(token, method, path, body) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'substack-refresh',
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 404 && method === 'GET') return null;
  if (!res.ok) throw new Error(`GitHub ${method} ${path}: HTTP ${res.status} ${await res.text()}`);
  return res.json();
}

async function commitIfChanged(stats) {
  const token = await readToken();
  const url = `/repos/${REPO}/contents/${PATH}`;
  const current = await github(token, 'GET', `${url}?ref=${BRANCH}`);
  if (current) {
    const existing = JSON.parse(Buffer.from(current.content, 'base64').toString('utf8'));
    if (sameCounts(existing, stats)) {
      console.log('No change; nothing to commit.');
      return;
    }
  }
  await github(token, 'PUT', url, {
    message: `Refresh Substack stats: ${stats.articles} articles, ${stats.notes} notes`,
    content: Buffer.from(JSON.stringify(stats, null, 2) + '\n').toString('base64'),
    branch: BRANCH,
    ...(current && { sha: current.sha }),
  });
  console.log('Committed updated stats.');
}

const args = process.argv.slice(2);
try {
  const stats = await fetchSubstack();
  console.log(`Substack: ${stats.articles} articles, ${stats.notes} notes`);
  if (args[0] === '--print') {
    console.log(JSON.stringify(stats, null, 2));
  } else if (args[0] === '--write') {
    await writeFile(args[1], JSON.stringify(stats, null, 2) + '\n');
    console.log(`Wrote ${args[1]}`);
  } else {
    await commitIfChanged(stats);
  }
} catch (err) {
  console.error(`substack-refresh failed: ${err.message}`);
  process.exit(1);
}
