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

// A 1000-byte video in ten 100-byte chunks that records how many bytes the handler pulls.
function streamedAsset() {
  const read = { bytes: 0 };
  let next = 0;
  const body = new ReadableStream({
    pull(controller) {
      if (next === 10) return controller.close();
      const chunk = Uint8Array.from({ length: 100 }, (_, i) => (next * 100 + i) % 256);
      next += 1;
      read.bytes += chunk.byteLength;
      controller.enqueue(chunk);
    },
  }, { highWaterMark: 0 });
  const response = new Response(body, { status: 200, headers: { "content-type": "video/mp4", "content-length": "1000" } });
  return { response, read };
}

const expected = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => (start + i) % 256);

test("withRange stops reading a sized asset once the range ends", async () => {
  const { response: original, read } = streamedAsset();
  const response = await withRange(get("bytes=0-149"), original);
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 0-149/1000");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected(0, 149));
  assert.ok(read.bytes <= 200, `read ${read.bytes} of 1000 bytes for a 150-byte range`);
});

test("withRange slices a range that starts and ends inside chunks", async () => {
  const { response: original } = streamedAsset();
  const response = await withRange(get("bytes=250-449"), original);
  assert.equal(response.headers.get("content-length"), "200");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected(250, 449));
});

test("withRange answers a suffix range on a sized asset with its last bytes", async () => {
  const { response: original } = streamedAsset();
  const response = await withRange(get("bytes=-50"), original);
  assert.equal(response.headers.get("content-range"), "bytes 950-999/1000");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected(950, 999));
});

test("withRange answers an unsatisfiable range on a sized asset without reading it", async () => {
  const { response: original, read } = streamedAsset();
  const response = await withRange(get("bytes=1000-"), original);
  assert.equal(response.status, 416);
  assert.equal(response.headers.get("content-range"), "bytes */1000");
  assert.equal(read.bytes, 0);
});

test("withRange answers a range on an empty sized asset with 416", async () => {
  const empty = new Response(null, { status: 200, headers: { "content-type": "video/mp4", "content-length": "0" } });
  const response = await withRange(get("bytes=0-"), empty);
  assert.equal(response.status, 416);
  assert.equal(response.headers.get("content-range"), "bytes */0");
});

test("withRange stops reading the asset when the client cancels the range", async () => {
  let cancelled = false;
  const body = new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(100)); },
    cancel() { cancelled = true; },
  }, { highWaterMark: 0 });
  const original = new Response(body, { status: 200, headers: { "content-type": "video/mp4", "content-length": "1000" } });
  const response = await withRange(get("bytes=0-899"), original);
  const reader = response.body.getReader();
  await reader.read();
  await reader.cancel();
  assert.equal(cancelled, true);
});

test("withRange ends the range when the asset is shorter than its Content-Length", async () => {
  const short = new Response(new Uint8Array(300), { status: 200, headers: { "content-type": "video/mp4", "content-length": "1000" } });
  const response = await withRange(get("bytes=200-499"), short);
  assert.equal((await response.arrayBuffer()).byteLength, 100);
});

test("withRange includes the first byte of the next chunk when the range ends there", async () => {
  const { response: original } = streamedAsset();
  const response = await withRange(get("bytes=0-100"), original);
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected(0, 100));
});

test("withRange sends no empty chunk when the range starts on a chunk edge", async () => {
  const { response: original } = streamedAsset();
  const response = await withRange(get("bytes=100-149"), original);
  const reader = response.body.getReader();
  const sizes = [];
  for (let part = await reader.read(); !part.done; part = await reader.read()) sizes.push(part.value.byteLength);
  assert.deepEqual(sizes, [50]);
});

test("withRange reads the size from the body when Content-Length is not a byte count", async () => {
  const odd = new Response(BODY, { status: 200, headers: { "content-type": "video/mp4", "content-length": "-1" } });
  const response = await withRange(get("bytes=0-1"), odd);
  assert.equal(response.headers.get("content-range"), "bytes 0-1/10");
});

test("withRange releases the asset once the range has been read", async () => {
  let cancelled = false;
  let next = 0;
  const body = new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(100).fill(next++)); },
    cancel() { cancelled = true; },
  });
  const original = new Response(body, { status: 200, headers: { "content-type": "video/mp4", "content-length": "1000" } });
  const response = await withRange(get("bytes=0-149"), original);
  assert.equal((await response.arrayBuffer()).byteLength, 150);
  assert.equal(cancelled, true);
});

test("withRange drops an empty chunk from the asset inside the range", async () => {
  const parts = [new Uint8Array([0, 1]), new Uint8Array(0), new Uint8Array([2, 3])];
  const body = new ReadableStream({ pull(controller) { parts.length ? controller.enqueue(parts.shift()) : controller.close(); } });
  const original = new Response(body, { status: 200, headers: { "content-type": "video/mp4", "content-length": "4" } });
  const reader = (await withRange(get("bytes=0-3"), original)).body.getReader();
  const sizes = [];
  for (let part = await reader.read(); !part.done; part = await reader.read()) sizes.push(part.value.byteLength);
  assert.deepEqual(sizes, [2, 2]);
});

test("withRange gives the runtime the range's length when it offers FixedLengthStream", async (t) => {
  const lengths = [];
  globalThis.FixedLengthStream = class extends TransformStream { constructor(n) { super(); lengths.push(n); } };
  t.after(() => { delete globalThis.FixedLengthStream; });
  const { response: original } = streamedAsset();
  const response = await withRange(get("bytes=10-59"), original);
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected(10, 59));
  assert.deepEqual(lengths, [50]);
});

test("withRange sends an empty asset whole through FixedLengthStream for a header it does not read", async (t) => {
  const lengths = [];
  globalThis.FixedLengthStream = class extends TransformStream { constructor(n) { super(); lengths.push(n); } };
  t.after(() => { delete globalThis.FixedLengthStream; });
  const empty = new Response(null, { status: 200, headers: { "content-type": "video/mp4", "content-length": "0" } });
  const response = await withRange(get("bytes=0-1,4-5"), empty);
  assert.equal(response.status, 200);
  assert.equal((await response.arrayBuffer()).byteLength, 0);
  assert.deepEqual(lengths, [0]);
});
