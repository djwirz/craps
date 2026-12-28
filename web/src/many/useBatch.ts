/** One batch at a time, in a worker that lives as long as the batch does. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { BatchRequest, BatchResult } from "./batch";
import type { FromWorker } from "./batch.worker";

export type BatchState =
  | { status: "idle" }
  | { status: "running"; done: number; total: number }
  | { status: "done"; result: BatchResult }
  /** With what it was asked, so it can be copied into a bug report (spec §7). */
  | { status: "failed"; reason: string; request: BatchRequest };

export function useBatch() {
  const [state, setState] = useState<BatchState>({ status: "idle" });
  const worker = useRef<Worker | null>(null);

  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback(
    (request: BatchRequest) => {
      stop();
      const next = new Worker(new URL("./batch.worker.ts", import.meta.url), { type: "module" });
      worker.current = next;
      const failed = (reason: string) => {
        stop();
        setState({ status: "failed", reason, request });
      };
      next.onerror = () => failed("The worker could not run.");
      next.onmessage = ({ data }: MessageEvent<FromWorker>) => {
        if (data.type === "progress") {
          setState({ status: "running", done: data.done, total: data.total });
        } else if (data.type === "done") {
          stop();
          setState({ status: "done", result: data.result });
        } else failed(data.reason);
      };
      setState({ status: "running", done: 0, total: request.runs * request.strategies.length });
      next.postMessage(request);
    },
    [stop],
  );

  const cancel = useCallback(() => {
    stop();
    setState({ status: "idle" });
  }, [stop]);

  return { state, start, cancel };
}
