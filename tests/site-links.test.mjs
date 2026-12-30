import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { REPO, buildBlog } from "./build-blog-fixture.mjs";

const isFile = (file) => fs.stat(file).then((s) => s.isFile(), () => false);

async function realBlog(t) {
  const dir = path.join(REPO, "content", "blog");
  const names = (await fs.readdir(dir)).filter((name) => name.endsWith(".md"));
  return buildBlog(t, Object.fromEntries(await Promise.all(names.map(async (name) => [name, await fs.readFile(path.join(dir, name), "utf8")]))));
}

/** Files under these paths come from another host through src/worker.js. */
const PROXIED = ["/nullius/docs/"];

async function brokenLinks(url, html, resolve) {
  const broken = [];
  for (const [, target] of html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const link = new URL(target.replaceAll("&amp;", "&"), url);
    if (link.origin !== url.origin || PROXIED.some((prefix) => link.pathname.startsWith(prefix))) continue;
    const file = await resolve(link.pathname);
    if (!file) broken.push(target);
    else if (link.hash && !(await fs.readFile(file, "utf8")).includes(`id="${decodeURIComponent(link.hash.slice(1))}"`)) broken.push(target);
  }
  return broken;
}

test("every link, image and style on the lab pages leads to a file of the site", async (t) => {
  const blog = await realBlog(t);
  const resolve = async (pathname) => {
    const file = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    for (const root of [blog.out, path.join(REPO, "public")]) if (await isFile(path.join(root, file))) return path.join(root, file);
    return null;
  };
  for (const pathname of ["/", "/brand/", "/blog/", "/blog/blog-template/"]) {
    const file = await resolve(pathname);
    assert.ok(file, `${pathname} exists`);
    const url = new URL(pathname, "https://thinkflowlab.ai");
    assert.deepEqual(await brokenLinks(url, await fs.readFile(file, "utf8"), resolve), [], pathname);
  }
});

test("the homepage keeps the category addresses other pages may link to", async () => {
  const home = await fs.readFile(path.join(REPO, "public", "index.html"), "utf8");
  for (const id of ["top", "projects", "assistants", "teams", "creative", "research", "evaluation"]) {
    assert.equal(home.split(` id="${id}"`).length, 2, id);
  }
});
