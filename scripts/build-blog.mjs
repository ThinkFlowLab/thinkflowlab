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
const ORG_URL = "https://github.com/ThinkFlowLab";
const WRITING_GUIDE = "/blog/blog-template/";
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

function readSwitch(data, name, file) {
  const value = data[name] ?? false;
  if (typeof value !== "boolean") throw new Error(`"${name}" must be true or false in ${file}`);
  return value;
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

const EXTERNAL = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';

function renderPage({ title, description, url, ogType, head, main, script }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} | ThinkFlow Lab</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${url}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:image" content="${SITE_ORIGIN}/brand/social/og.png">
<link rel="alternate" type="application/rss+xml" title="ThinkFlow Lab Blog" href="/blog/rss.xml">
<link rel="stylesheet" href="/nullius/assets/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/blog/blog.css">
${head}
</head>
<body>
<header class="site-header">
  <nav class="wrap" aria-label="Main">
    <a class="brand" href="/"><img src="/brand/marks/thinkflowlab.svg" alt="" width="40" height="40">ThinkFlow Lab</a>
    <a href="/#projects">Projects</a>
    <a href="/blog/" aria-current="page">Blog</a>
    <a class="wide" href="${ORG_URL}">GitHub</a>
  </nav>
</header>
<main>
${main}
</main>
<footer class="site-footer wrap">
  <span>© 2026 ThinkFlow Lab</span>
  <a href="/blog/rss.xml">RSS</a>
  <a href="/brand/">Logo downloads</a>
  <a href="https://github.com/orgs/ThinkFlowLab/repositories">All repositories ${EXTERNAL}</a>
</footer>
${script}
</body>
</html>
`;
}

const tagKey = (tag) => escapeHtml(tag.toLowerCase());

function renderTagBar(posts) {
  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort((a, b) => a.localeCompare(b));
  if (posts.length < 2 || tags.length < 2) return "";
  return `<div class="tag-bar" role="group" aria-label="Filter posts by tag">
  <button type="button" data-tag="all" aria-pressed="true">All</button>
  ${tags.map((tag) => `<button type="button" data-tag="${tagKey(tag)}" aria-pressed="false">${escapeHtml(tag)}</button>`).join("\n  ")}
</div>`;
}

const TAG_FILTER_SCRIPT = `<script>
(() => {
  const buttons = document.querySelectorAll(".tag-bar button");
  const rows = document.querySelectorAll(".post-row");
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    rows.forEach((row) => { row.hidden = button.dataset.tag !== "all" && !row.dataset.tags.split(",").includes(button.dataset.tag); });
  }));
})();
</script>`;

function renderPostRow(post) {
  return `<article class="post-row" data-tags="${post.tags.map(tagKey).join(",")}">
  <time datetime="${post.date.iso}">${escapeHtml(post.date.formatted)}</time>
  <div>
    <h2><a href="/blog/${encodeURIComponent(post.slug)}/">${escapeHtml(post.title)}</a>${post.draft ? ' <span class="badge">Draft</span>' : ""}</h2>
    <p>${escapeHtml(post.summary)}</p>
    <span class="meta">By ${renderAuthorsHtml(post.authors, false)}, ${post.readingTime} min read</span>
  </div>
</article>`;
}

const EMPTY_PANEL = `<section class="panel">
  <h2>No notes published yet</h2>
  <p>New notes will appear here and in the RSS feed. Until then, start with the projects.</p>
  <div class="panel-actions">
    <a class="main-button" href="/blog/rss.xml">Follow by RSS</a>
    <a class="quiet" href="/#projects">See all projects</a>
  </div>
</section>`;

const GUIDE_PANEL = `<section class="panel guide">
  <svg class="guide-steps" viewBox="0 0 496 64" aria-hidden="true">
    <rect width="144" height="64" rx="10"/><rect class="on" x="176" width="144" height="64" rx="10"/><rect x="352" width="144" height="64" rx="10"/>
    <text x="72" y="37">content/blog/*.md</text><text class="on" x="248" y="37">build-blog.mjs</text><text x="424" y="37">public/blog/*</text>
    <path d="M149 32h21m-6-5 6 5-6 5M325 32h21m-6-5 6 5-6 5"/>
  </svg>
  <h2><a href="${WRITING_GUIDE}">Write a note for this blog</a></h2>
  <p>Posts are plain Markdown files. The template shows code, callouts, diagrams, tables and math, and lists the steps to open a pull request.</p>
</section>`;

function renderIndexPage(posts) {
  const tagBar = renderTagBar(posts);
  const list =
    posts.length > 0
      ? `<section class="wrap" aria-label="Posts">
${tagBar}
${posts.map(renderPostRow).join("\n")}
</section>
<div class="wrap panels">${GUIDE_PANEL}</div>`
      : `<div class="wrap panels">${EMPTY_PANEL}${GUIDE_PANEL}</div>`;
  return renderPage({
    title: "Blog",
    description: "Engineering notes, benchmark deep dives, and project updates from ThinkFlow Lab.",
    url: `${SITE_ORIGIN}/blog/`,
    ogType: "website",
    head: "",
    main: `<section class="page-top">
  <div class="wrap">
    <h1>Engineering notes<br><em>from the lab</em></h1>
    <p class="lead">Benchmark deep dives and project updates from ThinkFlow Lab.</p>
  </div>
  <img class="fish" src="/brand/social/background.png" alt="" width="2160" height="720" loading="lazy">
</section>
${list}`,
    script: tagBar ? TAG_FILTER_SCRIPT : "",
  });
}

function renderToc(headings) {
  if (headings.length < 3) return "";
  return `<details open>
    <summary>On this page</summary>
    <ul>
      ${headings.map((h) => `<li class="toc-h${h.depth}"><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`).join("\n      ")}
    </ul>
  </details>
  <script>if (matchMedia("(max-width: 1100px)").matches) document.querySelector(".toc details").open = false;</script>`;
}

const TOC_SCRIPT = `<script>
(() => {
  const links = [...document.querySelectorAll(".toc li a")];
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)));
  const mark = () => {
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? headings.length - 1 : headings.findLastIndex((heading) => heading.getBoundingClientRect().top < 140);
    links.forEach((link, i) => { if (i === current) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current"); });
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
})();
</script>`;

function renderPostPage(post, prevPost, nextPost) {
  const url = `${SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}/`;
  const toc = renderToc(post.headings);
  const head = [
    `<meta property="article:published_time" content="${post.date.iso}">`,
    post.unlisted ? `<meta name="robots" content="noindex">` : "",
    post.math ? `<link rel="stylesheet" href="/blog/vendor/katex/katex.min.css">` : "",
  ];
  const postLink = (target, label) => `<a href="/blog/${encodeURIComponent(target.slug)}/">${label}: ${escapeHtml(target.title)}</a>`;
  return renderPage({
    title: post.title,
    description: post.summary,
    url,
    ogType: "article",
    head: head.filter(Boolean).join("\n"),
    main: `<div class="wrap post">
<nav class="toc" aria-label="Table of contents">
  <a class="back" href="/blog/">All posts</a>
  ${toc}
</nav>
<div class="post-main">
  <div class="post-head">
    <span class="meta"><time datetime="${post.date.iso}">${escapeHtml(post.date.formatted)}</time>, ${post.readingTime} min read, by ${renderAuthorsHtml(post.authors, true)}</span>
    <h1>${escapeHtml(post.title)}</h1>
    <p class="lead">${escapeHtml(post.summary)}</p>
  </div>
  <article class="prose">
    ${post.html}
  </article>
  <nav class="article-footer" aria-label="Post navigation">
    ${prevPost ? postLink(prevPost, "Previous") : `<a href="/blog/">All posts</a>`}
    ${nextPost ? postLink(nextPost, "Next") : ""}
  </nav>
</div>
</div>`,
    script: toc ? TOC_SCRIPT : "",
  });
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

/** Writes every page. Unlisted posts get a page and stay off the index, the feed and the post navigation. */
async function writeBlog(posts) {
  const listed = posts.filter((post) => !post.unlisted);
  await cleanGeneratedOutput();
  if (posts.some((post) => post.math)) await copyKatexAssets();
  await fs.writeFile(path.join(OUT_DIR, "index.html"), renderIndexPage(listed));
  await fs.writeFile(path.join(OUT_DIR, "rss.xml"), renderRss(listed));
  for (const post of posts) {
    const at = listed.indexOf(post);
    const [newer, older] = at < 0 ? [] : [listed[at - 1], listed[at + 1]];
    const postDir = path.join(OUT_DIR, post.slug);
    await fs.mkdir(postDir);
    await fs.writeFile(path.join(postDir, "index.html"), renderPostPage(post, older, newer));
  }
}

async function main() {
  let files = [];
  try {
    files = await fs.readdir(CONTENT_DIR);
  } catch (err) {
    if (err.code === "ENOENT") {
      await writeBlog([]);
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

    const isDraft = readSwitch(data, "draft", file);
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
      unlisted: readSwitch(data, "unlisted", file),
      readingTime,
      headings,
      html,
    });
  }

  posts.sort((a, b) => b.date.dateObj - a.date.dateObj || a.slug.localeCompare(b.slug));

  await writeBlog(posts);
  highlighter.dispose();
  console.log(`Built blog: ${posts.length} post${posts.length === 1 ? "" : "s"} → public/blog/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
