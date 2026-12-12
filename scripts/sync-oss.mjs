#!/usr/bin/env node
// Pulls every public pull request and issue opened by GITHUB_USER on
// repositories they don't own, and writes them to content/oss/contributions.json.
// The /oss page and the home page read only that file, so nothing on the site
// is typed by hand: run `npm run oss:sync` to refresh it, then commit the file.
//
// Auth is optional (public data); a token raises the rate limit. It comes from
// GITHUB_TOKEN, or from `gh auth token` when the GitHub CLI is signed in.

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const USER = process.env.GITHUB_USER || "stevenstank";

// Repos left out of the OSS data entirely (matched case-insensitively, as
// "owner/repo"). Their PRs and issues are not listed or counted anywhere.
const EXCLUDED_REPOS = ["ChaitanyaBabuta/vibepromt"];
const OUT = path.join(process.cwd(), "content", "oss", "contributions.json");

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

/** merged / open / closed for PRs; open / resolved / closed for issues. */
function statusOf(item) {
  if (item.pull_request) {
    if (item.pull_request.merged_at) return "merged";
    return item.state === "open" ? "open" : "closed";
  }
  if (item.state === "open") return "open";
  return item.state_reason === "completed" ? "resolved" : "closed";
}

async function search() {
  const auth = token();
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-oss-sync",
    ...(auth && { Authorization: `Bearer ${auth}` }),
  };
  const q = encodeURIComponent(`author:${USER} -user:${USER}`);
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(
      `https://api.github.com/search/issues?q=${q}&per_page=100&page=${page}&sort=created&order=desc`,
      { headers }
    );
    if (!res.ok) throw new Error(`GitHub search failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    if (body.incomplete_results) console.warn("warning: GitHub reported incomplete search results");
    items.push(...body.items);
    if (body.items.length < 100 || items.length >= body.total_count) break;
  }
  return items;
}

const excluded = new Set(EXCLUDED_REPOS.map((repo) => repo.toLowerCase()));
const repoOf = (item) => item.repository_url.replace("https://api.github.com/repos/", "");

const items = await search();
const kept = items.filter((item) => !excluded.has(repoOf(item).toLowerCase()));
const contributions = kept.map((item) => ({
  repo: repoOf(item),
  number: item.number,
  title: item.title,
  kind: item.pull_request ? "pr" : "issue",
  status: statusOf(item),
  draft: Boolean(item.draft),
  url: item.html_url,
  createdAt: item.created_at,
  closedAt: item.closed_at,
  mergedAt: item.pull_request?.merged_at ?? null,
}));

mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify({ user: USER, syncedAt: new Date().toISOString(), contributions }, null, 2) + "\n"
);
console.log(
  `wrote ${contributions.length} contributions to ${path.relative(process.cwd(), OUT)}` +
    (items.length > kept.length ? ` (${items.length - kept.length} from excluded repos left out)` : "")
);
