import { createHighlighter, type BundledLanguage } from 'shiki';

// The promise is cached rather than the resolved highlighter: getHighlighter is
// called concurrently (every code fence in a post is highlighted in parallel),
// and caching only the resolved value lets every one of those calls race past
// the nil check and build its own instance.
//
// It is kept on globalThis so that module re-evaluation in the dev server
// reuses the one highlighter (and its WASM engine) instead of building more.
const globalForShiki = globalThis as typeof globalThis & {
  __shikiHighlighter?: ReturnType<typeof createHighlighter>;
};

export async function getHighlighter() {
  globalForShiki.__shikiHighlighter ??= createHighlighter({
    themes: ['github-dark'],
    langs: ['typescript', 'javascript', 'go', 'rust', 'python', 'bash', 'json', 'yaml', 'toml'],
  });
  return globalForShiki.__shikiHighlighter;
}

export async function highlightCode(code: string, lang: string = 'text') {
  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, {
    lang: lang as BundledLanguage | 'text',
    theme: 'github-dark',
  });
}
