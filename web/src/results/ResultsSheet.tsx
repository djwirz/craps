/** The Results button and the sheet it opens, for the run on screen. */
import "@djwirzz/components/sheet";
import { STATEMENT } from "../share/picture";
import { ResultsBody } from "./ResultsBody";
import type { RunResults } from "./types";
import "./results.css";

export function ResultsSheet({
  open,
  onOpen,
  run,
}: {
  open: boolean;
  onOpen: (open: boolean) => void;
  run: RunResults;
}) {
  return (
    <>
      <pb-button className="results-open" variant="secondary" onClick={() => onOpen(true)}>
        Results
      </pb-button>
      <pb-sheet label="Results" open={open} onpb-close={() => onOpen(false)}>
        {open && <ResultsBody run={run} />}
        <p slot="footer" className="results-statement">
          {STATEMENT}
        </p>
      </pb-sheet>
    </>
  );
}
