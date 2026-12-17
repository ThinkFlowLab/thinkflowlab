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
  const length = response.headers.get("content-length");
  if (/^\d+$/.test(String(length))) return { size: Number(length), body: response.body === null ? new Response(new Uint8Array(0)).body : response.body };
  // ponytail: an asset with no Content-Length is read whole to learn its size; serve media from R2 if one ever lacks it.
  const buffer = await response.arrayBuffer();
  return { size: buffer.byteLength, body: new Response(buffer).body };
}

// The bytes from start to end of a stream, which stops reading once end has passed.
// ponytail: bytes before start are still read and dropped (streamed, not held); a ranged R2 read skips them.
function slice(body, start, end) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      while (offset <= end) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        const from = offset;
        offset += value.byteLength;
        const part = value.subarray(Math.max(0, start - from), Math.min(value.byteLength, end + 1 - from));
        if (part.byteLength === 0) continue;
        controller.enqueue(part);
        return;
      }
      await reader.cancel();
      controller.close();
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}

// A range is read only on a GET for a whole media asset whose If-Range, if any, names this version.
function rangeApplies(request, response) {
  if (!request.headers.get("range") || request.method !== "GET" || response.status !== 200 || !isMedia(response)) return false;
  const ifRange = request.headers.get("if-range");
  return ifRange === null || ifRange === response.headers.get("etag");
}

// Workers send a JS stream chunked with no Content-Length unless it passes through FixedLengthStream.
function withLength(body, length) {
  return typeof FixedLengthStream === "function" ? body.pipeThrough(new FixedLengthStream(length)) : body;
}

export async function withRange(request, response) {
  if (!rangeApplies(request, response)) return response;
  const header = request.headers.get("range");
  const { size, body } = await sized(response);
  const headers = new Headers(response.headers);
  headers.set("accept-ranges", "bytes");
  const range = byteRange(header, size);
  if (range === null) return new Response(withLength(body, size), { status: 200, headers });
  if (range === UNSATISFIABLE) {
    await body.cancel();
    headers.set("content-range", `bytes */${size}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${range.start}-${range.end}/${size}`);
  const length = range.end - range.start + 1;
  headers.set("content-length", String(length));
  return new Response(withLength(slice(body, range.start, range.end), length), { status: 206, headers });
}
