/** One run, to keep or pass on: its line, and Save, file, link and result picture. */
import { useState } from "react";
import { type Game, results } from "../engine/game";
import { linkFor } from "./codec";
import { rulesNote } from "./core";
import { download, shareFile } from "./files";
import { picturePng } from "./picture";
import { type Run, rolls } from "./run";
import { type Box, saveRun } from "./store";
import "./share.css";

const box: Box = () => window.localStorage;

export const titleOf = (run: Run) => run.strategy?.name ?? "Played by hand";

export function RunCard({
  run,
  token,
  game,
  onSaved,
}: {
  run: Run;
  token: string;
  game: Game | null;
  onSaved: () => void;
}) {
  const [said, setSaid] = useState("");
  const link = linkFor(token, `${location.origin}${location.pathname}`);
  const note = rulesNote(run);
  const { min_bet, max_bet, starting_bankroll } = run.settings;

  return (
    <div className="run-card">
      <p>
        <strong>{titleOf(run)}</strong>: {rolls(run)} rolls, starting with {starting_bankroll},
        table {min_bet} to {max_bet}.
      </p>
      {note && <p className="warn">{note}</p>}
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
        {game && (
          <pb-button
            variant="secondary"
            onClick={() =>
              picturePng({ results: results(game), title: titleOf(run) }).then(
                (png) => shareFile(new File([png], "craps-results.png", { type: "image/png" })),
                () => setSaid("This browser could not draw the picture."),
              )
            }
          >
            Result picture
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
