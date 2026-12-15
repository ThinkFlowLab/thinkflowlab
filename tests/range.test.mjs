import { test } from "node:test";
import assert from "node:assert/strict";
import { UNSATISFIABLE, byteRange, withRange } from "../src/range.js";

const BODY = new Uint8Array([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);

function asset() {
  return new Response(BODY, { status: 200, headers: { "content-type": "video/mp4", etag: '"abc"' } });
}

function get(range, extra = {}) {
  return new Request("https://thinkflowlab.ai/openskydive/assets/demo.mp4", { headers: { ...(range ? { range } : {}), ...extra } });
}

test("byteRange reads a start and an end", () => {
  assert.deepEqual(byteRange("bytes=0-1", 10), { start: 0, end: 1 });
  assert.deepEqual(byteRange("bytes=2-5", 10), { start: 2, end: 5 });
  assert.deepEqual(byteRange("bytes=3-3", 10), { start: 3, end: 3 });
});

test("byteRange reads an open end and clamps an end past the size", () => {
  assert.deepEqual(byteRange("bytes=4-", 10), { start: 4, end: 9 });
  assert.deepEqual(byteRange("bytes=8-100", 10), { start: 8, end: 9 });
});

test("byteRange reads a suffix length as the last bytes", () => {
  assert.deepEqual(byteRange("bytes=-3", 10), { start: 7, end: 9 });
  assert.deepEqual(byteRange("bytes=-50", 10), { start: 0, end: 9 });
});

test("byteRange marks a start past the size or after the end as unsatisfiable", () => {
  assert.equal(byteRange("bytes=10-", 10), UNSATISFIABLE);
  assert.equal(byteRange("bytes=5-2", 10), UNSATISFIABLE);
  assert.equal(byteRange("bytes=-0", 10), UNSATISFIABLE);
});

test("byteRange marks any range on an empty body as unsatisfiable", () => {
  assert.equal(byteRange("bytes=-5", 0), UNSATISFIABLE);
  assert.equal(byteRange("bytes=0-", 0), UNSATISFIABLE);
});

test("byteRange ignores a header it does not read, so the whole body is sent", () => {
  assert.equal(byteRange("bytes=0-1,4-5", 10), null);
  assert.equal(byteRange("items=0-1", 10), null);
  assert.equal(byteRange("bytes=-", 10), null);
});

test("withRange answers a range request with 206 and the requested bytes", async () => {
  const response = await withRange(get("bytes=2-4"), asset());
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 2-4/10");
  assert.equal(response.headers.get("content-length"), "3");
  assert.equal(response.headers.get("accept-ranges"), "bytes");
  assert.equal(response.headers.get("content-type"), "video/mp4");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [12, 13, 14]);
});

test("withRange answers an unsatisfiable range with 416 and the full size", async () => {
  const response = await withRange(get("bytes=20-"), asset());
  assert.equal(response.status, 416);
  assert.equal(response.headers.get("content-range"), "bytes */10");
});

test("withRange sends the whole body for a header it does not read", async () => {
  const response = await withRange(get("bytes=0-1,4-5"), asset());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("accept-ranges"), "bytes");
  assert.equal((await response.arrayBuffer()).byteLength, 10);
});

test("withRange returns the response untouched with no range header", async () => {
  const original = asset();
  assert.equal(await withRange(get(null), original), original);
});

test("withRange returns a response that is not a 200 untouched", async () => {
  const missing = new Response("not found", { status: 404 });
  assert.equal(await withRange(get("bytes=0-1"), missing), missing);
});

test("withRange returns a HEAD response untouched", async () => {
  const head = new Request("https://thinkflowlab.ai/openskydive/assets/demo.mp4", { method: "HEAD", headers: { range: "bytes=0-1" } });
  const original = asset();
  assert.equal(await withRange(head, original), original);
});

test("withRange answers a range whose If-Range matches the ETag with 206", async () => {
  const response = await withRange(get("bytes=0-1", { "if-range": '"abc"' }), asset());
  assert.equal(response.status, 206);
});

test("withRange sends the whole new body when If-Range names an older version", async () => {
  const original = asset();
  assert.equal(await withRange(get("bytes=0-1", { "if-range": '"old"' }), original), original);
});

test("withRange leaves a range request for an asset with no content type untouched", async () => {
  const bare = new Response(BODY, { status: 200 });
  bare.headers.delete("content-type");
  assert.equal(await withRange(get("bytes=0-1"), bare), bare);
});

test("withRange leaves a range request for a text asset untouched", async () => {
  const page = new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
  assert.equal(await withRange(get("bytes=0-1"), page), page);
});
