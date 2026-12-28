/** One portrait screen: the level switch, the felt, the chips, the dice and Roll. */
import { sample } from "./fake";
import { LevelSwitch } from "./LevelSwitch";
import { ResultsSheet } from "./results/ResultsSheet";
import { Runs } from "./share/Runs";
import { ChipRail } from "./table/ChipRail";
import { Dice } from "./table/Dice";
import { Felt } from "./table/Felt";
import { Teach } from "./teach/Teach";

export function App() {
  return (
    <main>
      <h1 className="hidden">Craps</h1>
      <p className="preview">Preview: a sample table. Nothing plays yet.</p>
      <Teach>
        <Runs />
      </Teach>
      <LevelSwitch />
      <Felt view={sample} />
      <ChipRail values={sample.chipValues} bankroll={sample.bankroll} />
      <div className="throw">
        <Dice faces={sample.dice} />
        <ResultsSheet />
        <pb-button variant="primary">Roll</pb-button>
      </div>
      <p className="statement">
        Play money. No strategy changes the house edge of any bet. One run is mostly luck.
      </p>
    </main>
  );
}
