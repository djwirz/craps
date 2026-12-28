/** The Results button and the sheet it opens. Fed a made-up run until the core can play one. */
import "@djwirzz/components/sheet";
import { useState } from "react";
import { fakeRun } from "./fake";
import { ResultsBody } from "./ResultsBody";
import "./results.css";

export function ResultsSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <pb-button className="results-open" variant="secondary" onClick={() => setOpen(true)}>
        Results
      </pb-button>
      <pb-sheet label="Results" open={open} onpb-close={() => setOpen(false)}>
        <ResultsBody run={fakeRun} madeUp />
        <p slot="footer" className="results-statement">
          Play money. No strategy changes the house edge of any bet. One run is mostly luck.
        </p>
      </pb-sheet>
    </>
  );
}
