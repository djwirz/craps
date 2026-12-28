/** The row that opens How to play and the strategy picker, and their two sheets. */
import { type ReactNode, useState } from "react";
import { HowToPlay } from "./HowToPlay";
import { StrategyPicker } from "./StrategyPicker";
import { STRATEGIES } from "./strategies";
import "@djwirzz/components/sheet";
import "./teach.css";

/** `children` are further buttons for the row, with their sheets. */
export function Teach({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState<"help" | "strategy" | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const name = STRATEGIES.find((strategy) => strategy.id === chosen)?.name;

  return (
    <div className="teach-bar">
      <pb-button variant="quiet" onClick={() => setOpen("help")}>
        How to play
      </pb-button>
      <pb-button variant="quiet" onClick={() => setOpen("strategy")}>
        {name ? `Strategy: ${name}` : "Strategies"}
      </pb-button>
      <pb-sheet label="How to play" open={open === "help"} onpb-close={() => setOpen(null)}>
        <HowToPlay />
      </pb-sheet>
      <pb-sheet label="Strategies" open={open === "strategy"} onpb-close={() => setOpen(null)}>
        <StrategyPicker
          chosen={chosen}
          onChoose={(id) => {
            setChosen(id);
            setOpen(null);
          }}
        />
      </pb-sheet>
      {children}
    </div>
  );
}
