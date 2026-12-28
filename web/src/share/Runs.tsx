/**
 * The Runs button and its sheet: open a run from a link or a file, keep it on this device, pass it
 * on, and make a result picture. A run is someone else's text until shown otherwise: it is only
 * ever shown as text, and nothing of a refused one is used.
 */
import "@djwirzz/components/sheet";
import { useCallback, useEffect, useRef, useState } from "react";
import { fakeRun } from "../results/fake";
import { decodeRun, encodeRun, linkFor, MAX_TOKEN } from "./codec";
import { core, rulesNote } from "./core";
import { download, shareFile } from "./files";
import { picturePng, STATEMENT } from "./picture";
import { type Run, rolls } from "./run";
import { isSample, sampleRun } from "./sample";
import { type Box, clearRuns, deleteRun, type Listed, listRuns, saveRun } from "./store";
import "./share.css";

const box: Box = () => window.localStorage;

const titleOf = (run: Run) => run.strategy?.name ?? "Played by hand";

type Opened = { run: Run; token: string } | { reason: string };

function RunCard({ run, token, onSaved }: { run: Run; token: string; onSaved: () => void }) {
  const [said, setSaid] = useState("");
  const link = linkFor(token, `${location.origin}${location.pathname}`);
  const note = rulesNote(run);
  const { min_bet, max_bet, starting_bankroll } = run.settings;

  return (
    <div className="run-card">
      {isSample(run) && <p className="sample">Sample run, made up. No game played it.</p>}
      <p>
        <strong>{titleOf(run)}</strong>: {rolls(run)} rolls, starting with {starting_bankroll},
        table {min_bet} to {max_bet}.
      </p>
      {note && <p className="warn">{note}</p>}
      {!core && <p className="note">Replaying is not built yet, so there are no results here.</p>}
      <div className="run-actions">
        <pb-button
          variant="secondary"
          onClick={() => {
            setSaid(saveRun(box, token) ?? "Saved on this device.");
            onSaved();
          }}
        >
          Save
        </pb-button>
        <pb-button
          variant="secondary"
          onClick={() =>
            download(new File([token], `craps-run-${rolls(run)}-rolls.txt`, { type: "text/plain" }))
          }
        >
          Download file
        </pb-button>
        {link && (
          <pb-button
            variant="secondary"
            onClick={() =>
              navigator.clipboard.writeText(link).then(
                () => setSaid("Link copied."),
                () => setSaid("Copy the link from the box."),
              )
            }
          >
            Copy link
          </pb-button>
        )}
      </div>
      {link ? (
        <input
          className="run-link"
          aria-label="Link to this run"
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
        />
      ) : (
        <p className="note">This run is too long for a link. Send the file instead.</p>
      )}
      <p className="note" role="status">
        {said}
      </p>
    </div>
  );
}

export function Runs() {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [saved, setSaved] = useState<Listed[] | { problem: string }>([]);
  const [sample, setSample] = useState("");
  const [pictureSaid, setPictureSaid] = useState("");
  /** Only the latest thing opened is shown, however long each takes to read. */
  const latest = useRef(0);

  const refresh = useCallback(() => {
    listRuns(box).then(setSaved);
  }, []);

  const show = useCallback(async (read: () => Promise<string>) => {
    const mine = ++latest.current;
    setOpen(true);
    setOpened(null);
    let next: Opened;
    try {
      const token = (await read()).trim();
      const decoded = await decodeRun(token);
      next = decoded.ok ? { run: decoded.run, token } : { reason: decoded.reason };
    } catch {
      next = { reason: "It could not be read." };
    }
    if (mine === latest.current) setOpened(next);
  }, []);

  useEffect(() => {
    const fromLink = () => {
      const hash = location.hash.slice(1);
      if (!hash.startsWith("run")) return;
      // Taken out of the address, so a reload does not open it again.
      history.replaceState(history.state, "", location.pathname + location.search);
      show(async () => hash);
    };
    fromLink();
    window.addEventListener("hashchange", fromLink);
    return () => window.removeEventListener("hashchange", fromLink);
  }, [show]);

  useEffect(() => {
    if (!open) return;
    refresh();
    encodeRun(sampleRun).then(setSample);
  }, [open, refresh]);

  return (
    <>
      <pb-button className="runs-open" variant="quiet" onClick={() => setOpen(true)}>
        Runs
      </pb-button>
      <pb-sheet label="Runs" open={open} onpb-close={() => setOpen(false)}>
        <div className="runs">
          {opened && (
            <section aria-label="Opened run">
              <h3>Opened run</h3>
              {"reason" in opened ? (
                <p className="warn" role="alert">
                  This run was not opened. {opened.reason}
                </p>
              ) : (
                <>
                  <p className="note">
                    Anyone can write a run, so it proves nothing about what happened.
                  </p>
                  <RunCard
                    key={opened.token}
                    run={opened.run}
                    token={opened.token}
                    onSaved={refresh}
                  />
                </>
              )}
            </section>
          )}
          <section>
            <h3>Open a file</h3>
            <input
              type="file"
              aria-label="Open a run file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                // So the same file can be chosen again.
                event.target.value = "";
                if (!file) return;
                if (file.size > MAX_TOKEN) {
                  latest.current++;
                  setOpened({ reason: "It is too large to be a run." });
                } else show(() => file.text());
              }}
            />
          </section>
          <section aria-label="Saved on this device">
            <h3>Saved on this device</h3>
            {!Array.isArray(saved) ? (
              <>
                <p className="warn">{saved.problem}</p>
                <pb-button
                  variant="secondary"
                  onClick={() => {
                    clearRuns(box);
                    refresh();
                  }}
                >
                  Delete all saved runs
                </pb-button>
              </>
            ) : saved.length === 0 ? (
              <p className="note">Nothing saved yet.</p>
            ) : (
              <ul>
                {saved.map(({ id, saved: when, token, decoded }) => (
                  <li key={id}>
                    <span>
                      {decoded.ok
                        ? `${titleOf(decoded.run)}, ${rolls(decoded.run)} rolls${isSample(decoded.run) ? " (sample)" : ""}`
                        : `Cannot be opened. ${decoded.reason}`}
                      <small> {new Date(when).toLocaleDateString()}</small>
                    </span>
                    {decoded.ok && (
                      <pb-button variant="quiet" onClick={() => show(async () => token)}>
                        Open
                      </pb-button>
                    )}
                    <pb-button
                      variant="quiet"
                      onClick={() => {
                        deleteRun(box, id);
                        refresh();
                      }}
                    >
                      Delete
                    </pb-button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-label="Sample run">
            <h3>Try it with a sample</h3>
            <p className="note">There is no game to save yet.</p>
            {sample && <RunCard run={sampleRun} token={sample} onSaved={refresh} />}
            <pb-button
              variant="secondary"
              onClick={() =>
                picturePng({ results: fakeRun, title: "Sample results", madeUp: true }).then(
                  (png) =>
                    shareFile(new File([png], "craps-sample-results.png", { type: "image/png" })),
                  () => setPictureSaid("This browser could not draw the picture."),
                )
              }
            >
              Sample result picture
            </pb-button>
            <p className="note" role="status">
              {pictureSaid}
            </p>
          </section>
        </div>
        <p slot="footer" className="runs-statement">
          {STATEMENT}
        </p>
      </pb-sheet>
    </>
  );
}
