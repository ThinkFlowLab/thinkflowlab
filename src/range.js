// Byte-range answers for static assets. Safari plays a <video> only when its range requests get 206.
export const UNSATISFIABLE = "unsatisfiable";

// One range from a Range header, or null for a header this does not read (the whole body is sent).
export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === "" && match[2] === "")) return null;
  if (match[1] === "") {
    const suffix = Number(match[2]);
    return suffix === 0 ? UNSATISFIABLE : { start: Math.max(0, size - suffix), end: size - 1 };
  }
  const start = Number(match[1]);
  const end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  // end is at most size - 1, so a start at or past the size is after the end.
  return start > end ? UNSATISFIABLE : { start, end };
}

// ponytail: reads the whole asset into memory per range request, fine for clips under 1 MB; stream a slice if assets grow past a few MB.
export async function withRange(request, response) {
  const header = request.headers.get("range");
  if (!header || request.method !== "GET" || response.status !== 200) return response;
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
