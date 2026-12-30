import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

export const REPO = fileURLToPath(new URL("../", import.meta.url));
const SCRIPT = path.join(REPO, "scripts", "build-blog.mjs");

export const post = ({ title, date, body = "Text.", ...rest }) =>
  `---\n${Object.entries({ title, date, summary: `Summary of ${title}.`, ...rest })
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n")}\n---\n\n${body}\n`;

/** Runs the real build on the given posts and returns a reader for the files it wrote. */
export async function buildBlog(t, posts, args = []) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "blog-build-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const content = path.join(root, "content", "blog");
  if (Object.keys(posts).length > 0) await fs.mkdir(content, { recursive: true });
  await fs.symlink(path.join(REPO, "node_modules"), path.join(root, "node_modules"));
  for (const [name, source] of Object.entries(posts)) await fs.writeFile(path.join(content, name), source);
  await promisify(execFile)(process.execPath, [SCRIPT, ...args], { cwd: root });
  const out = path.join(root, "public");
  return {
    out,
    read: (file) => fs.readFile(path.join(out, file), "utf8"),
    has: (file) => fs.access(path.join(out, file)).then(() => true, () => false),
  };
}
