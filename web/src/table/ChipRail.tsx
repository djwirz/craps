import { Chip } from "./Chip";

export type Picked = number | "down";

/** The chips to bet with, a way to take bets down, and what is left in the bankroll. */
export function ChipRail({
  values,
  picked,
  onPick,
  bankroll,
}: {
  values: number[];
  picked: Picked;
  onPick: (picked: Picked) => void;
  bankroll: number;
}) {
  return (
    <div className="rail">
      <fieldset className="chips">
        <legend className="hidden">Chip to bet with</legend>
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} chip`}
            aria-pressed={picked === value}
            onClick={() => onPick(value)}
          >
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <Chip x={22} y={22} r={20} amount={value} />
            </svg>
          </button>
        ))}
        <button
          type="button"
          className="down"
          aria-pressed={picked === "down"}
          onClick={() => onPick(picked === "down" ? (values[1] ?? 5) : "down")}
        >
          Take down
        </button>
      </fieldset>
      <p className="bankroll">
        <span>Bankroll</span> <strong>{bankroll}</strong>
      </p>
    </div>
  );
}
