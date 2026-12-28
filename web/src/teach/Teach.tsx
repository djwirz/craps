/** The row that opens How to play and the strategy picker, and their two sheets. */
import type { ReactNode } from "react";
import type { TableRules } from "./bets";
import { HowToPlay } from "./HowToPlay";
import { StrategyPicker } from "./StrategyPicker";
import { STRATEGIES } from "./strategies";
import "@djwirzz/components/sheet";
import "./teach.css";

export type TeachSheet = "help" | "strategy" | null;

/** `children` are further buttons for the row, with their sheets. */
export function Teach({
  open,
  onOpen,
  chosen,
  onChoose,
  restarts,
  rules,
  children,
}: {
  open: TeachSheet;
  onOpen: (open: TeachSheet) => void;
  chosen: string | null;
  onChoose: (id: string) => void;
  /** Choosing another strategy would start a new run. */
  restarts: boolean;
  /** The table rules of the run on screen. */
  rules: TableRules;
  children?: ReactNode;
}) {
  const name = STRATEGIES.find((strategy) => strategy.id === chosen)?.name;

  return (
    <div className="teach-bar">
      <pb-button variant="quiet" onClick={() => onOpen("help")}>
        How to play
      </pb-button>
      <pb-button className="strategy-open" variant="quiet" onClick={() => onOpen("strategy")}>
        {name ?? "Strategies"}
      </pb-button>
      <pb-sheet label="How to play" open={open === "help"} onpb-close={() => onOpen(null)}>
        <HowToPlay rules={rules} />
      </pb-sheet>
      <pb-sheet label="Strategies" open={open === "strategy"} onpb-close={() => onOpen(null)}>
        <StrategyPicker chosen={chosen} onChoose={onChoose} restarts={restarts} />
      </pb-sheet>
      {children}
    </div>
  );
}
