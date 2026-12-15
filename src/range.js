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

// ponytail: reads the whole asset into memory per range request, fine for clips under 1 MB; stream a slice if assets grow past a few MB.
export async function withRange(request, response) {
  const header = request.headers.get("range");
  if (!header || request.method !== "GET" || response.status !== 200 || !isMedia(response)) return response;
  const ifRange = request.headers.get("if-range");
  if (ifRange !== null && ifRange !== response.headers.get("etag")) return response;
  const body = await response.arrayBuffer();
  const headers = new Headers(response.headers);
  headers.set("accept-ranges", "bytes");
  const range = byteRange(header, body.byteLength);
  if (range === null) return new Response(body, { status: 200, headers });
  if (range === UNSATISFIABLE) {
    headers.set("content-range", `bytes */${body.byteLength}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${range.start}-${range.end}/${body.byteLength}`);
  headers.set("content-length", String(range.end - range.start + 1));
  return new Response(body.slice(range.start, range.end + 1), { status: 206, headers });
}
