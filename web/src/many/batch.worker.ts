/** Runs a batch off the main thread (spec §5). Cancel is the page ending this worker. */
import { loadCore } from "../engine/core";
import { type BatchRequest, type BatchResult, runBatch } from "./batch";

export type FromWorker =
  | { type: "progress"; done: number; total: number }
  | { type: "done"; result: BatchResult }
  | { type: "failed"; reason: string };

const say = (message: FromWorker) => self.postMessage(message);

self.onmessage = async ({ data }: MessageEvent<BatchRequest>) => {
  try {
    await loadCore();
    const result = runBatch(data, (done, total) => say({ type: "progress", done, total }));
    say({ type: "done", result });
  } catch (error) {
    say({ type: "failed", reason: error instanceof Error ? error.message : String(error) });
  }
};
