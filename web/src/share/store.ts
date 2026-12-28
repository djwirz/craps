/**
 * Runs saved on this device. Each is kept as its token, so reading one back goes through the same
 * checks as a link. Nothing that cannot be read is ever overwritten without being asked.
 */
import { decodeRun } from "./codec";
import type { Checked } from "./validate";

export const KEY = "craps.runs";
export const MAX_SAVED = 50;

export interface SavedRun {
  id: string;
  /** When it was saved, in milliseconds. */
  saved: number;
  token: string;
}

export type Listed = SavedRun & { decoded: Checked };

export type Box = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

const UNREADABLE = "The saved runs on this device cannot be read.";
const BLOCKED = "This browser does not let the page keep anything.";

function read(box: Box): SavedRun[] | { problem: string } {
  let text: string | null;
  try {
    text = box().getItem(KEY);
  } catch {
    return { problem: BLOCKED };
  }
  if (text === null) return [];
  try {
    const value: unknown = JSON.parse(text);
    if (
      Array.isArray(value) &&
      value.every(
        (entry) =>
          typeof entry?.id === "string" &&
          typeof entry.saved === "number" &&
          typeof entry.token === "string",
      )
    ) {
      return value as SavedRun[];
    }
  } catch {
    // Falls through to the reason below.
  }
  return { problem: UNREADABLE };
}

function write(box: Box, runs: SavedRun[]): string | null {
  try {
    box().setItem(KEY, JSON.stringify(runs));
    return null;
  } catch {
    return "It could not be saved: this device's storage for the page is full or blocked.";
  }
}

/** Newest first. A damaged entry is listed with its reason. */
export async function listRuns(box: Box): Promise<Listed[] | { problem: string }> {
  const runs = read(box);
  if (!Array.isArray(runs)) return runs;
  return Promise.all(runs.map(async (run) => ({ ...run, decoded: await decodeRun(run.token) })));
}

/** Gives back why it was not saved, or null. */
export function saveRun(box: Box, token: string, now = Date.now()): string | null {
  const runs = read(box);
  if (!Array.isArray(runs)) return runs.problem;
  if (runs.some((run) => run.token === token)) return "That run is already saved.";
  if (runs.length >= MAX_SAVED) return `${MAX_SAVED} runs are saved. Delete one first.`;
  const id = `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return write(box, [{ id, saved: now, token }, ...runs]);
}

export function deleteRun(box: Box, id: string): string | null {
  const runs = read(box);
  if (!Array.isArray(runs)) return runs.problem;
  return write(
    box,
    runs.filter((run) => run.id !== id),
  );
}

export function clearRuns(box: Box): string | null {
  try {
    box().removeItem(KEY);
    return null;
  } catch {
    return BLOCKED;
  }
}
