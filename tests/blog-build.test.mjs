import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBlog, post } from "./build-blog-fixture.mjs";

const older = post({ title: "Older note", date: "2026-11-01", tags: ["Lab"] });
const newer = post({ title: "Newer note", date: "2026-12-01", tags: ["Engineering"], authors: [{ name: "Ada" }] });
const hidden = post({ title: "Hidden guide", date: "2026-11-15", tags: ["Lab"], unlisted: true });
const EMPTY = "No notes published yet";
const linksOf = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href);
const between = (html, start, end) => html.slice(html.indexOf(start), html.indexOf(end));

test("an unlisted post has its page and stays off the index and the feed", async (t) => {
  const site = await buildBlog(t, { "2026-11-15-hidden.md": hidden, "2026-12-01-newer.md": newer });
  const page = await site.read("blog/hidden/index.html");
  assert.match(page, /<h1>Hidden guide<\/h1>/);
  assert.match(page, /<meta name="robots" content="noindex">/);
  for (const file of ["blog/index.html", "blog/rss.xml"]) {
    const listing = await site.read(file);
    assert.ok(listing.includes("Newer note"), file);
    assert.ok(!listing.includes("Hidden guide"), file);
  }
});

test("a listed post may be indexed by search engines", async (t) => {
  const site = await buildBlog(t, { "2026-12-01-newer.md": newer });
  assert.ok(!(await site.read("blog/newer/index.html")).includes("noindex"));
});

test("previous and next links skip an unlisted post", async (t) => {
  const site = await buildBlog(t, { "2026-11-01-older.md": older, "2026-11-15-hidden.md": hidden, "2026-12-01-newer.md": newer });
  const footer = async (slug) => linksOf(between(await site.read(`blog/${slug}/index.html`), '<nav class="article-footer"', "</main>"));
  assert.deepEqual(await footer("older"), ["/blog/", "/blog/newer/"]);
  assert.deepEqual(await footer("newer"), ["/blog/older/"]);
  assert.deepEqual(await footer("hidden"), ["/blog/"]);
});

test("a blog without listed posts offers the feed, the projects and the writing guide", async (t) => {
  const site = await buildBlog(t, { "2026-11-15-hidden.md": hidden });
  const index = await site.read("blog/index.html");
  assert.ok(index.includes(EMPTY));
  const links = linksOf(between(index, "<main>", "</main>"));
  for (const href of ["/blog/rss.xml", "/#projects", "/blog/blog-template/"]) assert.ok(links.includes(href), href);
  const feed = await site.read("blog/rss.xml");
  assert.match(feed, /<channel>[\s\S]*<\/channel>/);
  assert.ok(!feed.includes("<item>"));
});

test("a missing content folder gives the same empty blog", async (t) => {
  const site = await buildBlog(t, {});
  assert.ok((await site.read("blog/index.html")).includes(EMPTY));
  assert.ok(await site.has("blog/rss.xml"));
});

test("listed posts replace the empty message, newest first, and keep the writing guide", async (t) => {
  const site = await buildBlog(t, { "2026-11-01-older.md": older, "2026-12-01-newer.md": newer });
  const index = await site.read("blog/index.html");
  assert.ok(!index.includes(EMPTY));
  assert.ok(index.indexOf("Newer note") < index.indexOf("Older note"));
  assert.ok(index.includes("Summary of Newer note."));
  assert.match(index, /Ada, 1 min read/);
  assert.ok(linksOf(index).includes("/blog/blog-template/"));
});

const filters = (index) => [...index.matchAll(/<button[^>]*data-tag="([^"]+)"[^>]*aria-pressed="([^"]+)"/g)].map(([, tag, on]) => [tag, on]);

test("tag filters appear when they can narrow the list", async (t) => {
  const two = await buildBlog(t, { "2026-11-01-older.md": older, "2026-12-01-newer.md": newer });
  assert.deepEqual(filters(await two.read("blog/index.html")), [["all", "true"], ["engineering", "false"], ["lab", "false"]]);
  const single = await buildBlog(t, { "2026-12-01-newer.md": post({ title: "One", date: "2026-12-01", tags: ["Lab", "Engineering"] }) });
  assert.deepEqual(filters(await single.read("blog/index.html")), []);
  const sameTag = await buildBlog(t, { "2026-11-01-a.md": older, "2026-11-02-b.md": post({ title: "B", date: "2026-11-02", tags: ["Lab"] }) });
  assert.deepEqual(filters(await sameTag.read("blog/index.html")), []);
});

test("a draft is built and marked only when drafts are requested", async (t) => {
  const posts = { "2026-12-02-draft.md": post({ title: "Draft note", date: "2026-12-02", draft: true }), "2026-12-01-newer.md": newer };
  const production = await buildBlog(t, posts);
  assert.ok(!(await production.has("blog/draft/index.html")));
  assert.ok(!(await production.read("blog/index.html")).includes("Draft"));
  const preview = await buildBlog(t, posts, ["--drafts"]);
  assert.ok(await preview.has("blog/draft/index.html"));
  assert.match(await preview.read("blog/index.html"), /class="badge">Draft</);
});

test("the contents list appears from three headings and points at them", async (t) => {
  const page = async (body) => (await buildBlog(t, { "2026-12-01-a.md": post({ title: "A", date: "2026-12-01", body }) })).read("blog/a/index.html");
  const long = await page("## One\n\n### Two\n\n## Three");
  assert.deepEqual(linksOf(between(long, '<nav class="toc"', '<div class="post-main"')), ["/blog/", "#one", "#two", "#three"]);
  assert.ok(!(await page("## One\n\n## Two")).includes("On this page"));
});

test("the author is a link on the post and plain text inside the index row, which is a link itself", async (t) => {
  const site = await buildBlog(t, { "2026-12-01-a.md": post({ title: "A", date: "2026-12-01", authors: [{ name: "Ada", url: "https://github.com/ada" }] }) });
  assert.ok(linksOf(await site.read("blog/a/index.html")).includes("https://github.com/ada"));
  const index = await site.read("blog/index.html");
  assert.ok(index.includes("By Ada"));
  assert.ok(!linksOf(index).includes("https://github.com/ada"));
});

test("a publishing switch that is not true or false stops the build and names the file", async (t) => {
  for (const [key, value] of [["draft", "false"], ["unlisted", "false"], ["unlisted", ""]]) {
    const posts = { "2026-12-05-switch.md": post({ title: "Switch", date: "2026-12-05", [key]: value }) };
    await assert.rejects(buildBlog(t, posts), (error) => error.stderr.includes("2026-12-05-switch.md") && error.stderr.includes(`"${key}"`));
  }
});
