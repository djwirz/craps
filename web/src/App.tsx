/** One portrait screen: the level switch, the felt, the chips, the dice and Roll. */
import { sample, useScript } from "./fake";
import { LevelSwitch } from "./LevelSwitch";
import { ResultsSheet } from "./results/ResultsSheet";
import { Runs } from "./share/Runs";
import { ChipRail } from "./table/ChipRail";
import { Felt } from "./table/Felt";
import { news } from "./table/roll";
import { ThrowDice } from "./table/ThrowDice";
import { useThrow } from "./table/useThrow";
import { Teach } from "./teach/Teach";

export function App() {
  const script = useScript();
  const { shown, throwing } = useThrow(script.table);
  const toss = () => {
    if (!throwing) script.next();
  };
  const { view, roll } = shown;

  return (
    <main>
      <h1 className="hidden">Craps</h1>
      <p className="preview">Preview: scripted sample rolls. Nothing plays yet.</p>
      <Teach>
        <Runs />
      </Teach>
      <LevelSwitch />
      <Felt view={view} roll={throwing ? null : roll} />
      <p className="news" aria-live="polite">
        {throwing ? "The dice are in the air." : news(shown)}
      </p>
      <ChipRail values={sample.chipValues} bankroll={view.bankroll} />
      <div className="throw">
        <ThrowDice faces={view.dice} throwing={throwing} onThrow={toss} />
        <ResultsSheet />
        <pb-button variant="primary" onClick={toss}>
          {script.over ? "Start again" : "Roll"}
        </pb-button>
      </div>
      <p className="statement">
        Play money. No strategy changes the house edge of any bet. One run is mostly luck.
      </p>
    </main>
  );
}
