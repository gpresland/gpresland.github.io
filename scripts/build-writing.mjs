import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content', 'writing');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'writing-manifest.json');
const DIST_WRITING_DIR = path.join(ROOT, 'dist', 'writing');

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    meta[key] = val;
  }
  return { meta, body: match[2].trim() };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(href, { allowMailto = false } = {}) {
  if (!href) return null;
  const trimmed = String(href).trim();
  if (
    trimmed.startsWith('#') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const allowed = allowMailto ? ['http:', 'https:', 'mailto:'] : ['http:', 'https:'];
    if (allowed.includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function createSafeMarkedRenderer() {
  const renderer = new marked.Renderer();

  // Defense in depth: escape raw HTML blocks/inline tags in Markdown
  renderer.html = ({ text }) => escapeHtml(text);

  renderer.link = function ({ href, title, tokens }) {
    const label = this.parser.parseInline(tokens);
    const safeHref = sanitizeUrl(href, { allowMailto: true });
    if (!safeHref) return label;
    const isExternal = /^https?:\/\//i.test(safeHref);
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeHref)}"${titleAttr}${relAttr}>${label}</a>`;
  };

  renderer.image = ({ href, title, text }) => {
    const safeHref = sanitizeUrl(href);
    if (!safeHref) return escapeHtml(text || '');
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return `<img src="${escapeHtml(safeHref)}" alt="${escapeHtml(text || '')}"${titleAttr} loading="lazy" decoding="async" />`;
  };

  renderer.code = ({ text, lang }) => {
    const safeLang = lang ? String(lang).trim().replace(/[^a-z0-9_-]/gi, '') : '';
    const classAttr = safeLang ? ` class="language-${safeLang}"` : '';
    return `<pre tabindex="0"><code${classAttr}>${escapeHtml(text)}</code></pre>\n`;
  };

  return renderer;
}

const safeRenderer = createSafeMarkedRenderer();

function loadPublishedPosts() {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md');

  const posts = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    if (meta.draft === true) continue;
    const slug = file.replace(/\.md$/i, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    posts.push({
      slug,
      title: String(meta.title || slug),
      date: String(meta.date || ''),
      summary: String(meta.summary || ''),
      html: marked.parse(body, { renderer: safeRenderer })
    });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

function renderShell({ title, description, content }) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)} — Greg Presland</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#0a0a0b" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" referrerpolicy="no-referrer" />
    <style>
      @font-face { font-family: 'Inter Fallback'; src: local('Arial'); size-adjust: 105.5%; ascent-override: 91.5%; descent-override: 22.7%; line-gap-override: 0%; }
      @font-face { font-family: 'JetBrains Mono Fallback'; src: local('Courier New'); size-adjust: 100%; ascent-override: 102%; descent-override: 30%; line-gap-override: 0%; }
      :root { color-scheme: dark; }
      *, *::before, *::after { box-sizing: border-box; }
      body, h1, h2, h3, p, ul, ol, pre { margin: 0; padding: 0; }
      html { scrollbar-gutter: stable; }
      body { background: #0a0a0b; color: #ededef; font-family: 'Inter', 'Inter Fallback', -apple-system, sans-serif; line-height: 1.7; -webkit-font-smoothing: antialiased; }
      .page-shell { max-width: 680px; margin: 0 auto; padding: 72px 24px 96px; }
      header nav { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; font-size: 13.5px; color: #a1a1aa; }
      header a { color: inherit; text-decoration: none; min-block-size: 24px; display: inline-flex; align-items: center; }
      header a:hover { color: #ededef; }
      a:focus-visible, pre:focus-visible { outline: 1.5px solid rgba(198, 220, 255, 0.65); outline-offset: 3px; border-radius: 4px; }
      .visually-hidden:where(:not(:focus-within, :active)) { position: absolute !important; clip-path: inset(50%) !important; overflow: hidden !important; width: 1px !important; height: 1px !important; margin: -1px !important; padding: 0 !important; border: 0 !important; white-space: nowrap !important; }
      .skip-link:focus-visible { position: fixed; top: 16px; left: 16px; z-index: 100; padding: 8px 14px; background: #141417; color: #ededef; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; font-size: 13px; text-decoration: none; }
      .mono { font-family: 'JetBrains Mono', 'JetBrains Mono Fallback', monospace; font-size: 11.5px; font-variant-numeric: tabular-nums; color: #858c9b; }
      h1 { font-size: clamp(26px, 4vw, 32px); font-weight: 500; letter-spacing: -0.025em; line-height: 1.28; margin: 10px 0 24px; }
      .prose p { color: #b4b4bd; margin-bottom: 18px; font-size: 15.5px; }
      .prose h2 { font-size: 19px; font-weight: 500; margin: 34px 0 12px; color: #ededef; }
      .prose h3 { font-size: 16px; font-weight: 500; margin: 24px 0 8px; color: #ededef; }
      .prose a { color: #c6dcff; text-decoration: underline; text-underline-offset: 3px; }
      .prose ul, .prose ol { margin: 0 0 18px 20px; color: #b4b4bd; }
      .prose li { margin-bottom: 6px; }
      .prose code { font-family: 'JetBrains Mono', 'JetBrains Mono Fallback', monospace; font-size: 13px; background: rgba(255,255,255,0.06); padding: 2px 5px; border-radius: 4px; }
      .prose pre { background: #111114; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 16px; overflow-x: auto; margin-bottom: 20px; }
      .prose pre code { background: none; padding: 0; }
      .post-list { list-style: none; border-top: 1px solid rgba(255,255,255,0.08); }
      .post-list li { border-bottom: 1px solid rgba(255,255,255,0.08); }
      .post-list a { display: flex; justify-content: space-between; gap: 16px; padding: 16px 4px; text-decoration: none; color: #ededef; }
      .post-list a:hover { background: rgba(255,255,255,0.025); }
      .post-summary { display: block; font-size: 13px; color: #8c8c96; margin-top: 4px; }
    </style>
  </head>
  <body>
    <div class="page-shell">
      <a href="#main-content" class="skip-link visually-hidden">Skip to main content</a>
      <header>
        <nav aria-label="Writing">
          <a href="/">← Greg Presland</a>
          <a href="/writing/">Writing</a>
        </nav>
      </header>
      <main id="main-content" tabindex="-1">
        ${content}
      </main>
    </div>
    <!-- Cloudflare Web Analytics --><script type="module" fetchpriority="low" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "e8cc44e2b1e6498c8780a4d828fd9b2a"}'></script><!-- End Cloudflare Web Analytics -->
  </body>
</html>`;
}

const mode = process.argv.includes('--manifest') ? 'manifest' : 'html';
const posts = loadPublishedPosts();

if (mode === 'manifest') {
  const manifest = posts.map(({ slug, title, date, summary }) => ({ slug, title, date, summary }));
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`[writing] manifest updated (${manifest.length} published post${manifest.length === 1 ? '' : 's'})`);
} else if (posts.length > 0) {
  fs.mkdirSync(DIST_WRITING_DIR, { recursive: true });

  const listItems = posts
    .map(
      (p) => `<li>
        <a href="/writing/${p.slug}/">
          <span>
            <strong>${escapeHtml(p.title)}</strong>
            ${p.summary ? `<span class="post-summary">${escapeHtml(p.summary)}</span>` : ''}
          </span>
          <span class="mono">${escapeHtml(p.date)}</span>
        </a>
      </li>`
    )
    .join('\n');

  fs.writeFileSync(
    path.join(DIST_WRITING_DIR, 'index.html'),
    renderShell({
      title: 'Writing',
      description: 'Writing by Greg Presland on enterprise AI, platforms, and developer tooling.',
      content: `<div class="mono">WRITING</div><h1>Notes &amp; Essays</h1><ul class="post-list" role="list">${listItems}</ul>`
    }),
    'utf8'
  );

  for (const post of posts) {
    const postDir = path.join(DIST_WRITING_DIR, post.slug);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(
      path.join(postDir, 'index.html'),
      renderShell({
        title: post.title,
        description: post.summary || post.title,
        content: `<div class="mono">${escapeHtml(post.date)}</div><h1>${escapeHtml(post.title)}</h1><article class="prose">${post.html}</article>`
      }),
      'utf8'
    );
  }
  console.log(`[writing] generated ${posts.length} static HTML post(s) in dist/writing/`);
} else {
  console.log('[writing] 0 published posts — skipping dist/writing/ generation');
}
