#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { createHighlighter } from "shiki";
import katex from "katex";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content", "blog");
const OUT_DIR = path.join(ROOT, "public", "blog");
const SITE_ORIGIN = "https://thinkflowlab.ai";
const LAB_HOME = '<a class="brand" href="/"><img src="/brand/marks/thinkflowlab.svg" width="32" height="32" alt="">ThinkFlow Lab</a>';
const LAB_ICONS = `<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:image" content="${SITE_ORIGIN}/brand/social/og.png">`;
const INCLUDE_DRAFTS = process.argv.includes("--drafts");
const PRESERVED_ENTRIES = new Set(["blog.css", "assets"]);

const CALLOUT_LABELS = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function slugifyHeading(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseDate(raw, filePath) {
  const d = raw instanceof Date ? raw : new Date(String(raw));
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Invalid date "${raw}" in ${filePath}`);
  }
  const iso = d.toISOString().slice(0, 10);
  const formatted = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
  return { dateObj: d, iso, formatted, rfc822: d.toUTCString() };
}

function parseAuthors(raw) {
  if (!raw) return [{ name: "ThinkFlow Lab", url: "https://github.com/thinkflowlab" }];
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map((item) => {
    if (typeof item === "string") return { name: item, url: null };
    return { name: String(item.name || "ThinkFlow Lab"), url: item.url ? String(item.url) : null };
  });
}

function renderAuthorsHtml(authors, withLinks) {
  return authors
    .map((a) =>
      withLinks && a.url
        ? `<a href="${escapeHtml(a.url)}">${escapeHtml(a.name)}</a>`
        : escapeHtml(a.name)
    )
    .join(", ");
}

function estimateReadingTime(markdown) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_\-\[\]()]/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function renderMathInMarkdown(markdown) {
  // Protect fenced code blocks and inline code spans before transforming math.
  const placeholders = [];
  const stash = (value) => {
    const key = `@@MATH_STASH_${placeholders.length}@@`;
    placeholders.push(value);
    return key;
  };

  let out = markdown.replace(/```[\s\S]*?```/g, (m) => stash(m));
  out = out.replace(/`[^`\n]+`/g, (m) => stash(m));

  // Display math: $$ ... $$
  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
    const html = katex.renderToString(expr.trim(), {
      displayMode: true,
      throwOnError: false,
      strict: "ignore",
    });
    return `\n\n${stash(html)}\n\n`;
  });

  // Inline math: $ ... $ (single line, non-empty, not starting/ending with whitespace)
  out = out.replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?!\$)/g, (full, prefix, expr) => {
    const html = katex.renderToString(expr.trim(), {
      displayMode: false,
      throwOnError: false,
      strict: "ignore",
    });
    return `${prefix}${stash(html)}`;
  });

  // Restore stashed fragments in reverse order in case of nested stashes.
  for (let i = placeholders.length - 1; i >= 0; i--) {
    out = out.replace(`@@MATH_STASH_${i}@@`, () => placeholders[i]);
  }
  return out;
}

async function copyKatexAssets() {
  const srcDist = path.join(ROOT, "node_modules", "katex", "dist");
  const destDir = path.join(OUT_DIR, "vendor", "katex");
  const destFonts = path.join(destDir, "fonts");
  await fs.mkdir(destFonts, { recursive: true });
  await fs.copyFile(path.join(srcDist, "katex.min.css"), path.join(destDir, "katex.min.css"));
  const fontFiles = await fs.readdir(path.join(srcDist, "fonts"));
  await Promise.all(
    fontFiles
      .filter((f) => f.endsWith(".woff2"))
      .map((f) => fs.copyFile(path.join(srcDist, "fonts", f), path.join(destFonts, f)))
  );
}

async function cleanGeneratedOutput() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries = await fs.readdir(OUT_DIR, { withFileTypes: true });
  await Promise.all(
    entries
      .filter((entry) => !PRESERVED_ENTRIES.has(entry.name))
      .map((entry) => fs.rm(path.join(OUT_DIR, entry.name), { recursive: true, force: true }))
  );
}

function renderIndexPage(posts) {
  const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b));
  const tagBarHtml =
    allTags.length > 0
      ? `<div class="tag-bar" role="group" aria-label="Filter posts by tag">
  <button type="button" class="tag-filter active" data-tag="all">All</button>
  ${allTags
    .map(
      (tag) =>
        `<button type="button" class="tag-filter" data-tag="${escapeHtml(tag.toLowerCase())}">${escapeHtml(tag)}</button>`
    )
    .join("\n  ")}
</div>`
      : "";

  const rowsHtml =
    posts.length > 0
      ? posts
          .map((post) => {
            const tagsAttr = post.tags.map((t) => t.toLowerCase()).join(",");
            const tagsHtml = post.tags
              .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
              .join("");
            const draftBadge = post.draft ? `<span class="tag">Draft</span>` : "";
            return `<article class="row post-row" data-tags="${escapeHtml(tagsAttr)}">
  <div class="post-meta">
    <time datetime="${post.date.iso}">${escapeHtml(post.date.formatted)}</time>
    <div class="post-tags">${draftBadge}${tagsHtml}</div>
  </div>
  <div class="description">
    <h3 class="post-title"><a href="/blog/${encodeURIComponent(post.slug)}/">${escapeHtml(post.title)}</a></h3>
    <p>${escapeHtml(post.summary)}</p>
    <div class="post-byline">${renderAuthorsHtml(post.authors, false)} · ${post.readingTime} min read</div>
  </div>
</article>`;
          })
          .join("\n")
      : `<p class="coming-note">No posts published yet.</p>`;

  const filterScript =
    allTags.length > 0
      ? `<script>
(() => {
  const buttons = document.querySelectorAll(".tag-filter");
  const rows = document.querySelectorAll(".post-row");
  const countEl = document.getElementById("post-count");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.tag;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      let visible = 0;
      rows.forEach((row) => {
        const tags = (row.dataset.tags || "").split(",").filter(Boolean);
        const show = tag === "all" || tags.includes(tag);
        row.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.textContent = visible === 1 ? "1 post" : visible + " posts";
    });
  });
})();
</script>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Blog — ThinkFlow Lab</title>
<meta name="description" content="Engineering notes, benchmark deep dives, and project updates from ThinkFlow Lab.">
<meta property="og:type" content="website">
<meta property="og:title" content="Blog — ThinkFlow Lab">
<meta property="og:description" content="Engineering notes, benchmark deep dives, and project updates from ThinkFlow Lab.">
<meta property="og:url" content="${SITE_ORIGIN}/blog/">
${LAB_ICONS}
<link rel="alternate" type="application/rss+xml" title="ThinkFlow Lab Blog" href="/blog/rss.xml">
<link rel="stylesheet" href="/nullius/assets/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/blog/blog.css">
</head>
<body>
<div class="page">
<header class="blog-header">
  ${LAB_HOME}
  <nav class="header-nav" aria-label="Primary">
    <a href="/blog/rss.xml">RSS</a>
    <a href="https://github.com/thinkflowlab">GitHub</a>
  </nav>
</header>
<main>
  <section class="blog-hero">
    <h1>Blog.</h1>
    <p>Engineering notes, benchmark deep dives, and updates from ThinkFlow Lab.</p>
  </section>
  <section aria-labelledby="posts-title">
    <div class="projects-label">
      <h2 id="posts-title">All posts</h2>
      <span id="post-count">${posts.length === 1 ? "1 post" : `${posts.length} posts`}</span>
    </div>
    ${tagBarHtml}
    ${rowsHtml}
  </section>
  <aside class="contribute-banner" aria-label="Contribute a blog post">
    <p><strong>Want to write for the ThinkFlow Lab blog?</strong> Posts are plain Markdown files with YAML front matter in <code>content/blog/</code>. Copy the template, preview locally with <code>npm run dev</code>, and open a PR.</p>
    <a href="https://github.com/thinkflowlab/thinkflowlab/blob/main/content/blog/README.md">How to contribute ↗</a>
  </aside>
</main>
<footer>
  <span>ThinkFlow Lab</span>
  <span><a href="/">Home</a> · <a href="/blog/rss.xml">RSS</a></span>
</footer>
</div>
${filterScript}
</body>
</html>
`;
}

function renderPostPage(post, prevPost, nextPost) {
  const tagsHtml = post.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
  const katexCss = post.math
    ? `<link rel="stylesheet" href="/blog/vendor/katex/katex.min.css">`
    : "";

  const tocHtml =
    post.headings.length >= 3
      ? `<nav class="toc" aria-label="Table of contents">
  <div class="toc-title">On this page</div>
  <ul>
    ${post.headings
      .map(
        (h) =>
          `<li class="toc-h${h.depth}"><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`
      )
      .join("\n    ")}
  </ul>
</nav>`
      : "";

  const prevLink = prevPost
    ? `<a href="/blog/${encodeURIComponent(prevPost.slug)}/">← ${escapeHtml(prevPost.title)}</a>`
    : `<a href="/blog/">← All posts</a>`;
  const nextLink = nextPost
    ? `<a href="/blog/${encodeURIComponent(nextPost.slug)}/">${escapeHtml(nextPost.title)} →</a>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(post.title)} — ThinkFlow Lab</title>
<meta name="description" content="${escapeHtml(post.summary)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(post.title)}">
<meta property="og:description" content="${escapeHtml(post.summary)}">
<meta property="og:url" content="${SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}/">
<meta property="article:published_time" content="${post.date.iso}">
<link rel="canonical" href="${SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}/">
${LAB_ICONS}
<link rel="alternate" type="application/rss+xml" title="ThinkFlow Lab Blog" href="/blog/rss.xml">
<link rel="stylesheet" href="/nullius/assets/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/blog/blog.css">
${katexCss}
</head>
<body>
<div class="page">
<header class="blog-header">
  ${LAB_HOME}
  <nav class="header-nav" aria-label="Primary">
    <a href="/blog/">← All posts</a>
    <a href="https://github.com/thinkflowlab">GitHub</a>
  </nav>
</header>
<main class="article-shell">
  <header class="article-header">
    <div class="article-meta">
      <time datetime="${post.date.iso}">${escapeHtml(post.date.formatted)}</time>
      <span>·</span>
      <span>${post.readingTime} min read</span>
      ${tagsHtml}
    </div>
    <h1>${escapeHtml(post.title)}</h1>
    <p class="article-summary">${escapeHtml(post.summary)}</p>
    <div class="article-authors">By ${renderAuthorsHtml(post.authors, true)}</div>
  </header>
  ${tocHtml}
  <article class="prose">
    ${post.html}
  </article>
  <nav class="article-footer" aria-label="Post navigation">
    ${prevLink}
    ${nextLink}
  </nav>
</main>
<footer>
  <span>ThinkFlow Lab</span>
  <span><a href="/blog/">Blog</a> · <a href="/blog/rss.xml">RSS</a></span>
</footer>
</div>
</body>
</html>
`;
}

function renderRss(posts) {
  const items = posts
    .map((post) => {
      const link = `${SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}/`;
      const categories = post.tags
        .map((t) => `      <category>${escapeXml(t)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(post.date.rfc822)}</pubDate>
      <description>${escapeXml(post.summary)}</description>
${categories}
    </item>`;
    })
    .join("\n");

  const lastBuildDate = posts[0] ? posts[0].date.rfc822 : new Date().toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ThinkFlow Lab Blog</title>
    <link>${SITE_ORIGIN}/blog/</link>
    <atom:link href="${SITE_ORIGIN}/blog/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Engineering notes, benchmark deep dives, and updates from ThinkFlow Lab.</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

async function main() {
  let files = [];
  try {
    files = await fs.readdir(CONTENT_DIR);
  } catch (err) {
    if (err.code === "ENOENT") {
      await cleanGeneratedOutput();
      await fs.writeFile(path.join(OUT_DIR, "index.html"), renderIndexPage([]));
      await fs.writeFile(path.join(OUT_DIR, "rss.xml"), renderRss([]));
      console.log("Built blog: 0 posts");
      return;
    }
    throw err;
  }

  const mdFiles = files
    .filter((f) => f.endsWith(".md") && !f.startsWith("_") && f.toLowerCase() !== "readme.md")
    .sort();

  const highlighter = await createHighlighter({
    themes: ["github-dark-default"],
    langs: ["bash", "sh", "json", "yaml", "javascript", "typescript", "python", "html", "css", "markdown", "diff", "text"],
  });
  const loadedLangs = new Set(highlighter.getLoadedLanguages());

  const posts = [];
  const seenSlugs = new Set();

  for (const file of mdFiles) {
    const filePath = path.join(CONTENT_DIR, file);
    const raw = await fs.readFile(filePath, "utf8");
    const { data, content } = matter(raw);

    const isDraft = Boolean(data.draft);
    if (isDraft && !INCLUDE_DRAFTS) continue;

    if (!data.title) throw new Error(`Missing required front matter "title" in ${file}`);
    if (!data.date) throw new Error(`Missing required front matter "date" in ${file}`);
    if (!data.summary) throw new Error(`Missing required front matter "summary" in ${file}`);

    const slugFromFile = file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
    const slug = String(data.slug || slugFromFile).trim();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new Error(`Invalid slug "${slug}" in ${file} (use lowercase letters, numbers, and hyphens)`);
    }
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate blog slug "${slug}" in ${file}`);
    }
    seenSlugs.add(slug);

    const date = parseDate(data.date, file);
    const authors = parseAuthors(data.authors || data.author);
    const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
    const math = Boolean(data.math);
    const readingTime = estimateReadingTime(content);

    const headings = [];
    const usedIds = new Set();

    const marked = new Marked({ gfm: true, breaks: false });
    marked.use({
      renderer: {
        heading({ tokens, depth }) {
          const inner = this.parser.parseInline(tokens);
          const plain = inner.replace(/<[^>]+>/g, "").trim();
          let id = slugifyHeading(plain) || `section-${headings.length + 1}`;
          let n = 2;
          while (usedIds.has(id)) {
            id = `${slugifyHeading(plain)}-${n++}`;
          }
          usedIds.add(id);
          if (depth === 2 || depth === 3) {
            headings.push({ depth, id, text: plain });
          }
          const anchor =
            depth === 2 || depth === 3
              ? `<a class="heading-anchor" href="#${id}" aria-label="Link to ${escapeHtml(plain)}">#</a>`
              : "";
          return `<h${depth} id="${id}">${inner}${anchor}</h${depth}>\n`;
        },
        code({ text, lang }) {
          const normalized = (lang || "text").trim().toLowerCase();
          const targetLang = loadedLangs.has(normalized) ? normalized : "text";
          return highlighter.codeToHtml(text, {
            lang: targetLang,
            theme: "github-dark-default",
          });
        },
        blockquote({ tokens }) {
          const body = this.parser.parse(tokens);
          const match = body.match(/^\s*<p>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>|\n)?([\s\S]*?)<\/p>([\s\S]*)$/i);
          if (match) {
            const kind = match[1].toUpperCase();
            const firstPara = match[2].trim();
            const rest = match[3] || "";
            const label = CALLOUT_LABELS[kind] || kind;
            return `<div class="callout callout-${kind.toLowerCase()}" role="note">
  <div class="callout-title">${label}</div>
  ${firstPara ? `<p>${firstPara}</p>` : ""}${rest}
</div>\n`;
          }
          return `<blockquote>\n${body}</blockquote>\n`;
        },
        paragraph({ tokens }) {
          // Wrap standalone image paragraphs in <figure> with alt text as caption.
          if (tokens.length === 1 && tokens[0].type === "image") {
            const img = tokens[0];
            const alt = escapeHtml(img.text || "");
            const src = escapeHtml(img.href || "");
            const caption = alt ? `<figcaption>${alt}</figcaption>` : "";
            return `<figure><img src="${src}" alt="${alt}" loading="lazy">${caption}</figure>\n`;
          }
          return `<p>${this.parser.parseInline(tokens)}</p>\n`;
        },
      },
    });

    const preprocessed = math ? renderMathInMarkdown(content) : content;
    const html = marked.parse(preprocessed);

    posts.push({
      slug,
      title: String(data.title),
      summary: String(data.summary),
      date,
      authors,
      tags,
      math,
      draft: isDraft,
      readingTime,
      headings,
      html,
    });
  }

  posts.sort((a, b) => b.date.dateObj - a.date.dateObj || a.slug.localeCompare(b.slug));

  await cleanGeneratedOutput();

  if (posts.some((p) => p.math)) {
    await copyKatexAssets();
  }

  await fs.writeFile(path.join(OUT_DIR, "index.html"), renderIndexPage(posts));
  await fs.writeFile(path.join(OUT_DIR, "rss.xml"), renderRss(posts));

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    const newer = i > 0 ? posts[i - 1] : null;
    const older = i < posts.length - 1 ? posts[i + 1] : null;
    const postDir = path.join(OUT_DIR, post.slug);
    await fs.mkdir(postDir, { recursive: true });
    await fs.writeFile(path.join(postDir, "index.html"), renderPostPage(post, older, newer));
  }

  highlighter.dispose();
  console.log(`Built blog: ${posts.length} post${posts.length === 1 ? "" : "s"} → public/blog/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
