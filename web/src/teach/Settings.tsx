/**
 * The gear and its sheet: how fast Full auto goes, when it stops, and the table rules where casinos
 * differ (spec §4, §6).
 */
import "@djwirzz/components/sheet";
import { useState } from "react";
import { asLine, type Prefs, ROLL_COUNTS, rulesDiffer, SPEEDS, type Speed } from "../engine/prefs";
import { chips } from "../results/format";
import type { TableRules } from "./bets";
import "./teach.css";

const SPEED_NAMES: Record<Speed, string> = { slow: "Slow", normal: "Normal", fast: "Fast" };

/** A line as typed: empty is no line. */
function Line({
  label,
  value,
  passed,
  onValue,
}: {
  label: string;
  value: number | null;
  /** The chips are already past it. */
  passed: boolean;
  onValue: (value: number | null) => void;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        placeholder="No line"
        value={value ?? ""}
        onChange={(e) => onValue(asLine(Number(e.target.value)))}
      />
      {passed && <span className="note">Already past: stops the next time it crosses.</span>}
    </label>
  );
}

export function SettingsBody({
  prefs,
  onPrefs,
  held,
  table,
  onNewRun,
}: {
  prefs: Prefs;
  onPrefs: (prefs: Prefs) => void;
  /** Chips in the bankroll and on the table now. */
  held: number;
  /** The rules of the run on screen. */
  table: TableRules;
  onNewRun: () => void;
}) {
  const set = (change: Partial<Prefs>) => onPrefs({ ...prefs, ...change });
  const waiting = rulesDiffer(table, prefs);

  return (
    <div className="teach settings">
      <h3>Full auto</h3>
      <label>
        Speed
        <select value={prefs.speed} onChange={(e) => set({ speed: e.target.value as Speed })}>
          {SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {SPEED_NAMES[speed]}
            </option>
          ))}
        </select>
      </label>

      <h3>Stop rules</h3>
      <p className="note">
        They pause Full auto; Keep going carries on. It also stops when a bet does not fit.
      </p>
      <label>
        Stop after
        <select
          value={prefs.stopRolls}
          onChange={(e) => set({ stopRolls: Number(e.target.value) })}
        >
          {ROLL_COUNTS.map((n) => (
            <option key={n} value={n}>
              {chips(n)} rolls
            </option>
          ))}
        </select>
      </label>
      <Line
        label="Stop when my chips reach"
        value={prefs.above}
        passed={prefs.above !== null && held >= prefs.above}
        onValue={(above) => set({ above })}
      />
      <Line
        label="Stop when my chips fall to"
        value={prefs.below}
        passed={prefs.below !== null && held <= prefs.below}
        onValue={(below) => set({ below })}
      />
      <p className="note">
        Chips means your bankroll and what is on the table. A stop line changes when you stop, not
        the house edge. Many runs does not use these two lines.
      </p>

      <h3>Table rules where casinos differ</h3>
      <label>
        Field 2 and 12
        <select
          value={prefs.field_pays}
          onChange={(e) => set({ field_pays: e.target.value as Prefs["field_pays"] })}
        >
          <option value="las_vegas">Las Vegas: 2 to 1 and 3 to 1</option>
          <option value="pennsylvania">Pennsylvania: 2 to 1 on both</option>
        </select>
      </label>
      <p className="note">
        Las Vegas is the common one. Pennsylvania's about doubles the Field's house edge.
      </p>
      <label>
        Don't bets push on
        <select
          value={prefs.barred}
          onChange={(e) => set({ barred: Number(e.target.value) as Prefs["barred"] })}
        >
          <option value={12}>12 (most places)</option>
          <option value={2}>2 (a few places)</option>
        </select>
      </label>
      <label>
        Commission on buy and lay
        <select
          value={prefs.commission}
          onChange={(e) => set({ commission: e.target.value as Prefs["commission"] })}
        >
          <option value="on_bet">When the bet is made</option>
          <option value="on_win">Only on a win</option>
        </select>
      </label>
      <p className="note">Many places charge only on a win, which lowers the edge.</p>
      <label>
        Hardways on a come-out
        <select
          value={prefs.hardways_on_come_out ? "on" : "off"}
          onChange={(e) => set({ hardways_on_come_out: e.target.value === "on" })}
        >
          <option value="on">On (Las Vegas)</option>
          <option value="off">Off (Atlantic City)</option>
        </select>
      </label>
      {waiting && (
        <>
          <p className="note">
            This run keeps the rules it began with. A new run uses these; save this one first if you
            want to keep it.
          </p>
          <pb-button variant="primary" onClick={onNewRun}>
            Start a new run with these rules
          </pb-button>
        </>
      )}
    </div>
  );
}

export function Settings(props: Parameters<typeof SettingsBody>[0]) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <pb-button className="settings-open" variant="quiet" onClick={() => setOpen(true)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M19.4 13a7.8 7.8 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.5 11a7.8 7.8 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1L11 21h4l.4-2.9a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5L19.4 13ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
          />
        </svg>
        {/* The name is text inside: an aria-label would not reach the real button. */}
        <span className="hidden">Settings</span>
      </pb-button>
      <pb-sheet label="Settings" open={open} onpb-close={() => setOpen(false)}>
        <SettingsBody
          {...props}
          onNewRun={() => {
            props.onNewRun();
            setOpen(false);
          }}
        />
      </pb-sheet>
    </>
  );
}
