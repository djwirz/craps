/**
 * One token for links and files (ADR 0009): "run1.<crc32>.<base64url of raw deflate of the JSON>".
 * Whatever comes in is untrusted. The checksum finds damage and casual edits; it is not a
 * signature, and anyone can write a run that passes.
 */
import type { Run } from "./run";
import { type Checked, checkRun } from "./validate";

/** Longer links are not offered; the run goes in a file. Not yet tried on phones. */
export const MAX_LINK_TOKEN = 16_000;
/** The longest token read from anywhere, and so the largest file. */
export const MAX_TOKEN = 256 * 1024;
export const MAX_JSON = 512 * 1024;

const PREFIX = "run1";

export function crc32(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

/** Runs bytes through a stream, giving up as soon as more than `limit` come out. */
async function pipe(
  bytes: Uint8Array<ArrayBuffer>,
  through: CompressionStream | DecompressionStream,
  limit: number,
): Promise<Uint8Array<ArrayBuffer> | "too-big"> {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      return "too-big";
    }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
};

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));

/** Packs any text; `encodeRun` is the way in. Separate so tests can pack bad input. */
export async function pack(json: string): Promise<string> {
  const packed = await pipe(
    new TextEncoder().encode(json),
    new CompressionStream("deflate-raw"),
    Number.POSITIVE_INFINITY,
  );
  if (packed === "too-big") throw new Error("unreachable");
  return `${PREFIX}.${crc32(packed)}.${toBase64Url(packed)}`;
}

/** Throws rather than write a token this page would refuse to read. */
export async function encodeRun(run: Run): Promise<string> {
  const checked = checkRun(run);
  if (!checked.ok) throw new Error(checked.reason);
  const json = JSON.stringify(run);
  const token = await pack(json);
  if (new TextEncoder().encode(json).length > MAX_JSON || token.length > MAX_TOKEN) {
    throw new Error("This run is too long to save or share.");
  }
  return token;
}

const no = (reason: string): Checked => ({ ok: false, reason });
const DAMAGED = "It is damaged: part of it is missing or was changed.";

export async function decodeRun(input: string): Promise<Checked> {
  if (input.length > MAX_TOKEN) return no("It is too large to be a run.");
  const token = input.trim();
  const version = /^run(\d+)\./.exec(token)?.[1];
  if (version && version !== "1") return no("This run was made by a newer version of the page.");
  const match = /^run1\.([0-9a-f]{8})\.([A-Za-z0-9_-]+)$/.exec(token);
  if (!match) return no(version ? DAMAGED : "It is not a craps run.");
  const [, sum = "", body = ""] = match;

  let json: string;
  try {
    const packed = fromBase64Url(body);
    if (crc32(packed) !== sum) return no(DAMAGED);
    const bytes = await pipe(packed, new DecompressionStream("deflate-raw"), MAX_JSON);
    if (bytes === "too-big") return no("It is too large to be a run.");
    json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return no(DAMAGED);
  }

  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return no(DAMAGED);
  }
  return checkRun(value);
}

/** The link for a token, or null when it is too long for one. The part after # is not sent. */
export function linkFor(token: string, page: string): string | null {
  return token.length > MAX_LINK_TOKEN ? null : `${page}#${token}`;
}
