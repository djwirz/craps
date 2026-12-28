import { Chip } from "./Chip";

/** The chips to bet with, and what is left in the bankroll. */
export function ChipRail({ values, bankroll }: { values: number[]; bankroll: number }) {
  return (
    <div className="rail">
      <svg
        className="chips"
        viewBox={`0 0 ${values.length * 44} 44`}
        role="img"
        aria-label={`Chips: ${values.join(", ")}`}
      >
        {values.map((value, i) => (
          <Chip key={value} x={22 + i * 44} y={22} r={20} amount={value} />
        ))}
      </svg>
      <p className="bankroll">
        <span>Bankroll</span> <strong>{bankroll}</strong>
      </p>
    </div>
  );
}
