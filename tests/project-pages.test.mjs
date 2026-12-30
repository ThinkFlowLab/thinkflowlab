import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../src/worker.js";

const SITE = "https://thinkflowlab.ai";
const DOCS_HOST = "nullius-docs.pages.dev";
const PAGES = {
  "/nullius/": ["top", "bring", "fit", "proofs", "run", "read", "compare", "judge", "start"],
  "/belle/": ["top", "tryit", "opening", "fits", "cooking", "docs", "docs/tui", "docs/feature-matrix", "docs/under-the-hood", ...Array.from({ length: 12 }, (_, i) => `c${i + 1}`)],
};

// The site's static files, as the ASSETS binding serves them.
const ASSETS = {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    try {
      return new Response(await readFile(new URL(`../public${decodeURIComponent(file)}`, import.meta.url)));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      return new Response(null, { status: 404 });
    }
  },
};
const visit = (url) => worker.fetch(new Request(url), { ASSETS });
const load = async (path) => (await visit(SITE + path)).text();

const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const withoutScripts = (html) => html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
const tags = (html, name) => [...withoutScripts(html).matchAll(new RegExp(`<${name}\\s[^>]*>`, "g"))].map(([tag]) => attributes(tag));
const cssUrls = (css) => [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(([, url]) => url).filter((url) => !/^(data:|#)/.test(url));

// Every address the browser fetches to draw the page, stylesheets followed.
async function resourcesOf(path) {
  const html = await load(path);
  const base = SITE + path;
  const sheets = tags(html, "link").filter((link) => link.rel === "stylesheet").map((link) => new URL(link.href, base).href);
  const found = [
    ...tags(html, "link").filter((link) => /^(stylesheet|icon|apple-touch-icon|preconnect|preload)$/.test(link.rel)).map((link) => link.href),
    ...tags(html, "img").flatMap((image) => [image.src, ...(image.srcset ?? "").split(",").map((entry) => entry.trim().split(/\s+/)[0])]),
    ...tags(html, "source").map((source) => source.srcset),
    ...[...html.matchAll(/<script\s[^>]*src="([^"]+)"/g)].map(([, src]) => src),
    ...[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].flatMap(([, css]) => cssUrls(css)),
  ].filter((url) => url && !url.startsWith("data:")).map((url) => new URL(url, base).href);
  for (const sheet of sheets.filter((url) => url.startsWith(SITE))) {
    found.push(...cssUrls(await (await visit(sheet)).text()).map((url) => new URL(url, sheet).href));
  }
  return [...new Set(found)];
}

for (const [path, anchors] of Object.entries(PAGES)) {
  test(`${path} draws without a request to another host, and every file it needs is served`, async () => {
    for (const url of await resourcesOf(path)) {
      assert.equal(new URL(url).origin, SITE, url);
      assert.equal((await visit(url)).status, 200, url);
    }
  });

  test(`${path} takes a visitor to the lab's homepage from its header`, async () => {
    const [header] = (await load(path)).match(/<header[\s\S]*?<\/header>/);
    const home = tags(header, "a").find((link) => new URL(link.href, SITE + path).href === `${SITE}/`);
    assert.ok(home, "the header has a link to the homepage");
    assert.equal((await visit(`${SITE}/`)).status, 200);
  });

  test(`${path} has the target of each of its links, and keeps its published anchors`, async (t) => {
    const asked = [];
    t.mock.method(globalThis, "fetch", async (url) => {
      asked.push(new URL(url).host);
      return new Response("docs");
    });
    const html = await load(path);
    const ids = new Set([...withoutScripts(html).matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));
    for (const anchor of anchors) assert.ok(ids.has(anchor), `#${anchor}`);
    for (const { href } of tags(html, "a").filter((link) => link.href)) {
      const url = new URL(href, SITE + path);
      if (url.origin !== SITE) continue;
      if (url.pathname === path) assert.ok(!url.hash || ids.has(url.hash.slice(1)) || url.hash === "#features", href);
      else assert.equal((await visit(url.href)).status, 200, href);
    }
    assert.ok(asked.every((host) => host === DOCS_HOST), asked.join());
  });
}

test("the Nullius opening gives the same install command as the steps at the end", async () => {
  const html = await load("/nullius/");
  const command = (part) => attributes(part.match(/<button[^>]*data-copy="[^"]*"[^>]*>/)[0])["data-copy"];
  const opening = html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  const steps = html.match(/<section[^>]*id="start"[\s\S]*?<\/section>/)[0];
  assert.equal(command(opening), command(steps));
});

test("each Nullius app screen has a described picture for the light and the dark appearance", async () => {
  const opening = (await load("/nullius/")).match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  const screens = tags(opening, "input").filter((input) => input.name === "screen").map((input) => input.value);
  assert.deepEqual(screens, ["score", "task", "files", "benchmark"]);
  for (const screen of screens) {
    const [figure] = opening.match(new RegExp(`<figure data-screen="${screen}"[\\s\\S]*?</figure>`));
    for (const appearance of ["light", "dark"]) {
      const picture = tags(figure, "img").find((image) => image.class === `only-${appearance}`);
      assert.ok(picture.src.includes(`${screen}-${appearance}`), `${screen} ${appearance}`);
      assert.ok(picture.alt.length > 20, `${screen} ${appearance} has a description`);
      assert.ok(+picture.width > 0 && +picture.height > 0, `${screen} ${appearance} keeps its room while it loads`);
    }
  }
});

test("the first Belle example shows the question at once and the answer within four seconds", async () => {
  const [scene] = (await load("/belle/")).match(/<figure class="scene" id="opening"[\s\S]*?<\/figure>/);
  const waits = attributes(scene.match(/<figure[^>]*>/)[0])["data-t"].split(" ").map(Number);
  const shownAt = (text) => {
    const before = scene.slice(0, scene.indexOf(text));
    const step = +before.slice(before.lastIndexOf('data-in="')).match(/data-in="(\d+)"/)[1];
    return waits.slice(0, step).reduce((sum, wait) => sum + wait, 0);
  };
  assert.equal(shownAt("what export limit we agreed"), 0);
  assert.ok(shownAt("500 rows per export") <= 4000, `${shownAt("500 rows per export")} ms`);
});

test("the Belle opening leads to the start commands", async () => {
  const [hero] = (await load("/belle/")).match(/<div class="wrap hero[\s\S]*?<\/h1>[\s\S]*?class="car"/);
  assert.ok(tags(hero, "a").some((link) => link.href === "#tryit"));
});
