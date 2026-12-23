import assert from "node:assert/strict";
import { test } from "node:test";
import { setupDownloads } from "../public/openskydive/assets/download.js";
import worker from "../src/worker.js";

const url = "https://thinkflowlab.ai/openskydive/stars";
const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };

test("the count request sends no visitor headers and returns only the public count", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({ stargazers_count: 301, id: 8 }));
  const result = await worker.fetch(new Request(url, { headers: { Cookie: "example" } }), env);
  assert.equal(result.status, 200);
  assert.equal(await result.json(), 301);
  const [target, init] = upstream.mock.calls[0].arguments;
  assert.equal(target, "https://api.github.com/repos/ThinkFlowLab/openSkydive");
  assert.deepEqual([...new Headers(init.headers).keys()], ["user-agent"]);
  assert.ok(init.cf.cacheTtl > 0);
});

test("rate limits, bad counts and network errors leave the count unavailable", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch");
  for (const response of [new Response(null, { status: 403 }), Response.json({ stargazers_count: -1 }), Response.json({}), Response.error()]) {
    upstream.mock.mockImplementation(async () => response);
    const result = await worker.fetch(new Request(url), env);
    assert.equal(result.status, 503);
  }
  upstream.mock.mockImplementation(async () => { throw new Error("offline"); });
  assert.equal((await worker.fetch(new Request(url), env)).status, 503);
});

test("a new project can have zero stars", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({ stargazers_count: 0 }));
  const result = await worker.fetch(new Request(url), env);
  assert.equal(await result.json(), 0);
  assert.equal(upstream.mock.calls[0].arguments[1].cf.cacheEverything, true);
});

function tab(localStorage) {
  const installer = Object.assign(new EventTarget(), {
    pathname: "/openSkydive-Windows-setup.exe",
    href: "https://github.com/ThinkFlowLab/openSkydive/releases/latest/download/openSkydive-Windows-setup.exe",
  });
  const hide = new EventTarget();
  const elements = {
    "#download-help": { hidden: true, scrollIntoView() {} },
    "#download-title": { focus(options) { this.options = options; } },
    "#star-request": { hidden: false },
    "#star-count": {},
    "#retry": {},
    "#installer": {},
    "#install-step": {},
  };
  setupDownloads({
    querySelector: (selector) => elements[selector],
    querySelectorAll: (selector) => selector === "[data-installer]" ? [installer] : [hide],
  }, { localStorage });
  return { installer, hide, elements, request: elements["#star-request"] };
}

function browser(t) {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  const saved = new Map();
  return { getItem: (key) => saved.get(key), setItem: (key, value) => saved.set(key, value) };
}

test("downloads keep their native click and show the matching installer", (t) => {
  const { installer, elements, request } = tab(browser(t));
  for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
    installer.dispatchEvent(Object.assign(new Event("click"), { [key]: true }));
    assert.equal(elements["#download-help"].hidden, true);
  }
  assert.equal(installer.dispatchEvent(new Event("click", { cancelable: true })), true);
  assert.equal(elements["#download-help"].hidden, false);
  assert.deepEqual(elements["#download-title"].options, { preventScroll: true });
  assert.equal(elements["#retry"].href, installer.href);
  assert.match(elements["#install-step"].textContent, /Windows/);
  assert.equal(request.hidden, false);
});

test("downloads in open and fresh tabs respect dismissal in another tab", (t) => {
  const storage = browser(t);
  const first = tab(storage);
  const second = tab(storage);
  first.installer.dispatchEvent(new Event("click"));
  first.hide.dispatchEvent(new Event("click"));
  assert.equal(first.request.hidden, true);
  for (const page of [second, tab(storage)]) {
    page.installer.dispatchEvent(new Event("click"));
    assert.equal(page.request.hidden, true);
  }
});

test("storage errors keep the installer available and preserve in-page dismissal", (t) => {
  const storage = browser(t);
  const warning = t.mock.method(console, "warn", () => {});
  const blocked = () => { throw new Error("blocked"); };
  const page = tab({ ...storage, setItem: blocked });
  page.installer.dispatchEvent(new Event("click"));
  page.hide.dispatchEvent(new Event("click"));
  page.installer.dispatchEvent(new Event("click"));
  assert.equal(page.request.hidden, true);
  const next = tab({ ...storage, getItem: blocked });
  next.installer.dispatchEvent(new Event("click"));
  assert.equal(next.request.hidden, true);
  assert.equal(next.elements["#download-help"].hidden, false);
  assert.equal(warning.mock.callCount(), 2);
});
