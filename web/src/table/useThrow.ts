/**
 * Holds the table back while the dice are in the air, so that the bankroll and chips do not give
 * the result away before the dice land. The approach is crapless's `useThrow`.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Table } from "./roll";

export const THROW_MS = 700;

const REDUCED = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

export function useThrow(table: Table, animate = true): { shown: Table; throwing: boolean } {
  const still = useReducedMotion();
  const [shown, setShown] = useState(table);
  // With nothing to animate, the new table is drawn at once. Going back to the start is no throw,
  // and neither is a bet changed since the last one.
  const atOnce =
    still || !animate || table.roll === null || table.roll.number === shown.roll?.number;
  if (atOnce && shown !== table) setShown(table);
  const throwing = !atOnce && shown !== table;

  useEffect(() => {
    if (!throwing) return;
    const timer = setTimeout(() => setShown(table), THROW_MS);
    return () => clearTimeout(timer);
  }, [table, throwing]);

  return { shown: atOnce ? table : shown, throwing };
}
