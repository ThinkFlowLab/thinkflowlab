// Byte-range answers for static media. Safari plays a <video> only when its range requests get 206.
export const UNSATISFIABLE = "unsatisfiable";

// One range from a Range header, or null for a header this does not read (the whole body is sent).
export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === "" && match[2] === "")) return null;
  const suffix = match[1] === "";
  const start = suffix ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = suffix || match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  return start > end ? UNSATISFIABLE : { start, end };
}

// Only media: text assets are served compressed, so byte offsets would not match the encoded body.
function isMedia(response) {
  // A missing header reads as "null", which is not media.
  return /^(video|audio)\//.test(String(response.headers.get("content-type")));
}

// The asset's size and a stream of its bytes. Assets from the static-asset binding carry Content-Length.
async function sized(response) {
  const length = Number(response.headers.get("content-length"));
  if (response.headers.has("content-length") && Number.isSafeInteger(length) && length >= 0) return { size: length, body: response.body };
  // ponytail: an asset with no Content-Length is read whole to learn its size; serve media from R2 if one ever lacks it.
  const buffer = await response.arrayBuffer();
  return { size: buffer.byteLength, body: new Response(buffer).body };
}

// The bytes from start to end of a stream, which stops reading once end has passed.
// ponytail: bytes before start are still read and dropped (streamed, not held); a ranged R2 read skips them.
export function slice(body, start, end) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      while (offset <= end) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        const from = offset;
        offset += value.byteLength;
        if (offset <= start) continue;
        controller.enqueue(value.subarray(Math.max(0, start - from), Math.min(value.byteLength, end + 1 - from)));
        return;
      }
      await reader.cancel();
      controller.close();
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  }, { highWaterMark: 0 });
}

// A range is read only on a GET for a whole media asset whose If-Range, if any, names this version.
function rangeApplies(request, response) {
  if (!request.headers.get("range") || request.method !== "GET" || response.status !== 200 || !isMedia(response)) return false;
  const ifRange = request.headers.get("if-range");
  return ifRange === null || ifRange === response.headers.get("etag");
}

export async function withRange(request, response) {
  if (!rangeApplies(request, response)) return response;
  const header = request.headers.get("range");
  const { size, body } = await sized(response);
  const headers = new Headers(response.headers);
  headers.set("accept-ranges", "bytes");
  const range = byteRange(header, size);
  if (range === null) return new Response(body, { status: 200, headers });
  if (range === UNSATISFIABLE) {
    if (body) await body.cancel();
    headers.set("content-range", `bytes */${size}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${range.start}-${range.end}/${size}`);
  headers.set("content-length", String(range.end - range.start + 1));
  return new Response(slice(body, range.start, range.end), { status: 206, headers });
}
