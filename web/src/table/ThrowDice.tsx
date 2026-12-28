/** The dice as something to throw: tap them, or flick them up. Roll does the same. */
import { type PointerEvent, useRef } from "react";
import type { Face } from "../view";
import { Dice } from "./Dice";

/** How far up, in CSS pixels, a finger must go to count as a flick. */
const FLICK = 30;
/** Past this a touch is a drag, not a tap. */
const SLOP = 10;

export function ThrowDice({
  faces,
  throwing,
  onThrow,
}: {
  faces: [Face, Face];
  throwing: boolean;
  onThrow: () => void;
}) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    from.current = { x: e.clientX, y: e.clientY };
    dragged.current = false;
    // So that a mouse released above the dice still ends the flick here.
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const up = (e: PointerEvent) => {
    const start = from.current;
    from.current = null;
    if (!start) return;
    dragged.current = Math.hypot(e.clientX - start.x, e.clientY - start.y) > SLOP;
    if (start.y - e.clientY > FLICK) onThrow();
  };
  // A click also follows a drag that captured the pointer: only a real tap (or a key) throws here.
  const click = () => {
    if (!dragged.current) onThrow();
    dragged.current = false;
  };

  return (
    <button
      type="button"
      className="throw-dice"
      aria-label="Throw the dice"
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={() => {
        from.current = null;
      }}
      onClick={click}
    >
      <Dice faces={faces} throwing={throwing} />
    </button>
  );
}
