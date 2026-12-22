/**
 * Minimal ZIP reader, the other half of zip.ts. Also reads zips made by Windows, macOS or GitHub from the
 * unzipped folder (compressed, and with everything inside one top folder), so an export can be zipped again.
 * Files are read one at a time, so a large zip isn't all in memory at once.
 */

export type ZipEntry = { path: string; size: number; read: () => Promise<Uint8Array> };

const NOT_ZIP = "This file isn't a zip, or it's damaged.";
const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const viewOf = (u: Uint8Array) => new DataView(u.buffer, u.byteOffset, u.byteLength);

export async function unzip(file: Blob): Promise<ZipEntry[]> {
  // The list of files is at the end, after an optional comment of up to 64 KB.
  const tail = await bytes(file.slice(Math.max(0, file.size - 65557)));
  const t = viewOf(tail);
  let end = tail.length - 22;
  while (end >= 0 && t.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error(NOT_ZIP);
  const count = t.getUint16(end + 10, true);
  const dirSize = t.getUint32(end + 12, true);
  const dirAt = t.getUint32(end + 16, true);
  if (count === 0xffff || dirAt === 0xffffffff) throw new Error("This zip is too large to read. Leave folders like node_modules out of it and try again.");

  const dir = await bytes(file.slice(dirAt, dirAt + dirSize));
  const d = viewOf(dir);
  const text = new TextDecoder();
  const entries: ZipEntry[] = [];
  for (let i = 0, at = 0; i < count; i++) {
    if (at + 46 > dir.length || d.getUint32(at, true) !== 0x02014b50) throw new Error(NOT_ZIP);
    const flags = d.getUint16(at + 8, true);
    const method = d.getUint16(at + 10, true);
    const packed = d.getUint32(at + 20, true);
    const size = d.getUint32(at + 24, true);
    const nameLength = d.getUint16(at + 28, true);
    const start = d.getUint32(at + 42, true);
    const path = text.decode(dir.subarray(at + 46, at + 46 + nameLength)).replace(/\\/g, "/");
    at += 46 + nameLength + d.getUint16(at + 30, true) + d.getUint16(at + 32, true);
    if (path.endsWith("/")) continue;
    entries.push({
      path,
      size,
      read: async () => {
        if (flags & 1) throw new Error("This zip has a password. Zip the folder again without one.");
        const head = viewOf(await bytes(file.slice(start, start + 30)));
        if (head.byteLength < 30 || head.getUint32(0, true) !== 0x04034b50) throw new Error(NOT_ZIP);
        const from = start + 30 + head.getUint16(26, true) + head.getUint16(28, true);
        const raw = file.slice(from, from + packed);
        let data: Uint8Array;
        if (method === 0) data = await bytes(raw);
        else if (method === 8) {
          try {
            data = new Uint8Array(await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
          } catch {
            throw new Error(NOT_ZIP);
          }
        } else throw new Error("This zip is packed in a way that can't be read here. Zip the folder again with Windows or macOS.");
        if (data.length !== size) throw new Error(NOT_ZIP);
        return data;
      },
    });
  }
  return entries;
}
