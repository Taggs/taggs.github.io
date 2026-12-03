// Fetches issue counts for each project board listed in
// src/data/dashboardProjects.mjs and writes src/data/dashboard-stats.json.
//
// Needs a token that can read the boards: GH_PROJECTS_TOKEN (classic PAT with
// `read:project` and `repo` scopes). Locally:  GH_PROJECTS_TOKEN=$(gh auth token) node scripts/fetch-dashboard.mjs
//
// Fails soft: with no token, or if a board can't be read, the last saved
// stats are kept so the site still builds. (Substack counts are refreshed
// separately, from the VPS: see scripts/substack-refresh.mjs.)

import { readFile, writeFile } from 'node:fs/promises';
import { dashboardProjects, boardUrl } from '../src/data/dashboardProjects.mjs';

const OUT = new URL('../src/data/dashboard-stats.json', import.meta.url);
const token = process.env.GH_PROJECTS_TOKEN;

const QUERY = `
query($login: String!, $number: Int!, $cursor: String) {
  owner: OWNER_TYPE(login: $login) {
    projectV2(number: $number) {
      url
      updatedAt
      statusUpdates(last: 1) { nodes { createdAt status } }
      items(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          type
          isArchived
          status: fieldValueByName(name: "Status") {
            ... on ProjectV2ItemFieldSingleSelectValue { name }
          }
          content {
            ... on Issue { issueType { name } labels(first: 20) { nodes { name } } }
          }
        }
      }
    }
  }
}`;

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(json.errors?.map((e) => e.message).join('; ') || `HTTP ${res.status}`);
  }
  return json.data;
}

function isBug(content) {
  if (content?.issueType?.name?.toLowerCase() === 'bug') return true;
  return (content?.labels?.nodes ?? []).some((l) => l.name.toLowerCase() === 'bug');
}

async function fetchProject(p) {
  const query = QUERY.replace('OWNER_TYPE', p.ownerType === 'org' ? 'organization' : 'user');
  // bugs / bugsDone let % complete exclude bugs (issue type "Bug" or a "bug" label).
  const counts = { total: 0, ready: 0, inProgress: 0, inReview: 0, done: 0, bugs: 0, bugsDone: 0 };
  let cursor = null;
  let project;
  let unreadable = 0;

  do {
    const data = await gql(query, { login: p.owner, number: p.number, cursor });
    project = data.owner?.projectV2;
    if (!project) throw new Error('board not found');

    for (const item of project.items.nodes) {
      // Count issues only (including draft issues); skip pull requests.
      if (item.isArchived || !['ISSUE', 'DRAFT_ISSUE'].includes(item.type)) continue;
      counts.total++;
      if (item.type === 'ISSUE' && !item.content) unreadable++;
      const status = item.status?.name?.trim().toLowerCase();
      if (status === 'ready') counts.ready++;
      else if (status === 'in progress') counts.inProgress++;
      else if (status === 'in review') counts.inReview++;
      else if (status === 'done') counts.done++;
      if (isBug(item.content)) {
        counts.bugs++;
        if (status === 'done') counts.bugsDone++;
      }
    }
    cursor = project.items.pageInfo.hasNextPage ? project.items.pageInfo.endCursor : null;
  } while (cursor);

  if (unreadable) {
    console.warn(
      `[dashboard] ${p.title}: token can't read ${unreadable} issue(s), so bugs can't be excluded. ` +
        'Check the token has the full `repo` scope.'
    );
  }

  const update = project.statusUpdates.nodes[0];
  return {
    url: project.url || boardUrl(p),
    ...counts,
    // Prefer the latest posted status update; otherwise the board's last activity.
    statusDate: update?.createdAt ?? project.updatedAt,
    statusSource: update ? 'update' : 'activity',
    status: update?.status ?? null,
  };
}

let previous = { projects: {} };
try {
  previous = JSON.parse(await readFile(OUT, 'utf8'));
} catch {}

const projects = {};
let fetched = 0;
if (!token) console.warn('[dashboard] GH_PROJECTS_TOKEN not set; keeping existing board stats.');
for (const p of dashboardProjects) {
  if (!token) {
    if (previous.projects?.[p.id]) projects[p.id] = previous.projects[p.id];
    continue;
  }
  try {
    projects[p.id] = { ...(await fetchProject(p)), fetchedAt: new Date().toISOString() };
    fetched++;
    console.log(`[dashboard] ${p.title}: ${projects[p.id].done}/${projects[p.id].total} done`);
  } catch (err) {
    console.warn(`[dashboard] ${p.title}: ${err.message}; keeping previous stats.`);
    if (previous.projects?.[p.id]) projects[p.id] = previous.projects[p.id];
  }
}

if (fetched > 0) {
  const out = { generatedAt: new Date().toISOString(), projects };
  await writeFile(OUT, JSON.stringify(out, null, 2) + '\n');
}
