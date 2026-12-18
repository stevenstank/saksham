import { Marked, type Tokens } from "marked";
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { format } from 'date-fns';
import readingTime from 'reading-time';
import { highlightCode } from './shiki';

const CONTENT_DIR = path.join(process.cwd(), 'content');

// The grammars loaded in lib/shiki.ts. Anything else is rendered as plain
// text rather than crashing the build on a missing grammar.
const HIGHLIGHT_LANGS = new Set([
  'typescript', 'javascript', 'go', 'rust', 'python', 'bash', 'json', 'yaml', 'toml',
]);

const LANG_ALIASES: Record<string, string> = {
  sh: 'bash',
  shell: 'bash',
  console: 'bash',
  ts: 'typescript',
  js: 'javascript',
  golang: 'go',
  yml: 'yaml',
};

function normalizeLang(lang?: string): string {
  const raw = (lang || '').trim().toLowerCase().split(/\s+/)[0];
  const resolved = LANG_ALIASES[raw] ?? raw;
  return HIGHLIGHT_LANGS.has(resolved) ? resolved : 'text';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// A code token carries its pre-rendered Shiki markup across from walkTokens
// (which may be async) to the renderer (which may not).
type HighlightedCode = Tokens.Code & { highlighted?: string };

const markdown = new Marked({
  async: true,
  walkTokens: async (token) => {
    if (token.type !== 'code') return;
    const code = token as HighlightedCode;
    const lang = normalizeLang(code.lang);
    try {
      code.highlighted = await highlightCode(code.text, lang);
    } catch {
      // Fall through to the escaped-plaintext renderer below.
    }
  },
  renderer: {
    code(token: Tokens.Code) {
      const lang = normalizeLang(token.lang);
      const highlighted = (token as HighlightedCode).highlighted;
      const body = highlighted ?? `<pre class="shiki"><code>${escapeHtml(token.text)}</code></pre>`;
      return `<div class="code-block" data-lang="${escapeHtml(lang)}">${body}</div>`;
    },
  },
});

// Parsing and Shiki-highlighting a post is the expensive part, and several
// pages (the home page included) list posts on every request. Each post is
// cached by its file's path and modification time, so an unchanged post is
// rendered once, while an edited post is picked up on the next request even
// in development (content/ is not part of the module graph, so no HMR fires).
//
// Re-rendering every post on every dev request retained tens of MB per page
// load in the dev server until it ran out of heap.
//
// The map lives on globalThis so module re-evaluation in dev does not drop it
// and start a second copy. It holds at most one entry per post file.
type CachedPost = { mtimeMs: number; post: Post };
const globalForPosts = globalThis as typeof globalThis & {
  __postCache?: Map<string, CachedPost>;
};
const postCache = (globalForPosts.__postCache ??= new Map());

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  formattedDate: string;
  updated?: string;
  formattedUpdated?: string;
  tags: string[];
  readingTime: string;
  content: string;
  published: boolean;
  /** `coming-soon` lists the post on /blog as an announcement only: it gets
   *  no route, no date and no prev/next link until it is published. */
  status?: 'coming-soon';
  project?: string;
  github?: string;
  projectHref?: string;
}

// Every post with `published` not set to false, newest first, including
// coming-soon announcements. Pages use getPosts / getUpcomingPosts below.
async function loadPosts(type: 'blog' | 'projects'): Promise<Post[]> {
  const dir = path.join(CONTENT_DIR, type);
  
  if (!fs.existsSync(dir)) {
    return [];
  }

  const files = fs.readdirSync(dir).filter(file => file.endsWith('.mdx'));
  
  const posts = await Promise.all(files.map(async (filename): Promise<Post> => {
    const filePath = path.join(dir, filename);
    const { mtimeMs } = fs.statSync(filePath);
    const cached = postCache.get(filePath);
    if (cached && cached.mtimeMs === mtimeMs) {
      return cached.post;
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const { data, content } = matter(fileContent);
    const date = data.date || '';
    const updated = data.updated || '';
    const slug = filename.replace('.mdx', '');
    
    const post: Post = {
      slug,
      title: data.title || '',
      description: data.description || '',
      date,
      formattedDate: date ? format(new Date(date), 'MMM d, yyyy') : '',
      updated,
      formattedUpdated: updated ? format(new Date(updated), 'MMM d, yyyy') : undefined,
      tags: data.tags || [],
      readingTime: readingTime(content).text,
      content: await markdown.parse(content),
      published: data.published !== false,
      status: data.status === 'coming-soon' ? 'coming-soon' : undefined,
      project: data.project,
      github: data.github,
      projectHref: data.projectHref,
    };
    postCache.set(filePath, { mtimeMs, post });
    return post;
  }));

  return posts
    .filter(post => post.published)
    // Coming-soon posts have no date; treat it as 0 so the comparator never
    // returns NaN, which leaves the sort order undefined.
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}

export async function getPosts(type: 'blog' | 'projects'): Promise<Post[]> {
  const posts = await loadPosts(type);
  return posts.filter(post => post.status !== 'coming-soon');
}

export async function getUpcomingPosts(type: 'blog' | 'projects'): Promise<Post[]> {
  const posts = await loadPosts(type);
  return posts.filter(post => post.status === 'coming-soon');
}

export async function getPostBySlug(type: 'blog' | 'projects', slug: string): Promise<Post | null> {
  const posts = await getPosts(type);
  return posts.find(post => post.slug === slug) || null;
}

export async function getAdjacentPosts(type: 'blog' | 'projects', currentSlug: string): Promise<{ previous: Post | null; next: Post | null }> {
  const posts = await getPosts(type);
  const currentIndex = posts.findIndex(post => post.slug === currentSlug);
  
  if (currentIndex === -1) {
    return { previous: null, next: null };
  }

  // posts are newest first, so the previous (older) post is the one after
  // the current index and the next (newer) post is the one before it.
  return {
    previous: currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null,
    next: currentIndex > 0 ? posts[currentIndex - 1] : null,
  };
}
