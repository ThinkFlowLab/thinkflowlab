// thinkflowlab.ai: the pages from public/ (the landing page at /, the
// Nullius page at /nullius/, the Belle page at /belle/), and each hosted
// project under its path, fetched from its own host with the path unchanged.
// A project is one line in PROJECTS; the longest matching path wins. Its host is reached with a
// service token kept as the worker's secrets on the host (ACCESS_CLIENT_ID,
// ACCESS_CLIENT_SECRET), so the host's own hostname can stay closed to
// everyone else.
import { withRange } from "./range.js";

const PROJECTS = {
  "nullius/docs": "https://nullius-docs.pages.dev",
};

function projectOf(pathname) {
  let best = null;
  for (const [path, origin] of Object.entries(PROJECTS)) {
    if ((pathname === `/${path}` || pathname.startsWith(`/${path}/`)) && (!best || path.length > best.path.length)) best = { path, origin };
  }
  return best;
}

async function starCount() {
  try {
    const response = await fetch("https://api.github.com/repos/ThinkFlowLab/openSkydive", {
      headers: { "User-Agent": "ThinkFlowLab-website" },
      cf: { cacheEverything: true, cacheTtl: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const { stargazers_count: count } = await response.json();
      if (Number.isSafeInteger(count) && count >= 0) {
        return Response.json(count, { headers: { "Cache-Control": "public, max-age=900" } });
      }
    }
  } catch (error) {
    console.warn("Could not read the openSkydive star count", error);
  }
  return new Response(null, { status: 503 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/openskydive/stars" && request.method === "GET") return starCount();
    const project = projectOf(url.pathname);
    if (!project) return withRange(request, await env.ASSETS.fetch(request));
    if (url.pathname === `/${project.path}`) return Response.redirect(`${url.origin}/${project.path}/`, 301);

    const upstream = new URL(url.pathname + url.search, project.origin);
    const headers = new Headers(request.headers);
    headers.set("CF-Access-Client-Id", env.ACCESS_CLIENT_ID);
    headers.set("CF-Access-Client-Secret", env.ACCESS_CLIENT_SECRET);
    headers.delete("cookie");
    const response = await fetch(upstream, { method: request.method, headers, redirect: "manual" });

    // A redirect from the host comes back on the domain, never on the host's own name.
    const out = new Headers(response.headers);
    const location = out.get("location");
    if (location) {
      try {
        const l = new URL(location, project.origin);
        if (l.origin === new URL(project.origin).origin) out.set("location", url.origin + l.pathname + l.search);
      } catch {}
    }
    return new Response(response.body, { status: response.status, headers: out });
  },
};
