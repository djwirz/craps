/**
 * The four-level switch (spec §6), a parts-bin choice group held to one row. The component wraps
 * its cells at 9rem, which makes two rows on a phone and costs the felt about 50px. It offers no
 * property or part for this, so a style is added to its shadow root. That leans on its `.choices`
 * class: the version is pinned, and e2e/fit.e2e.ts fails if an update brings the second row back.
 */
import { useEffect, useRef } from "react";

const LEVELS = [
  ["play", "Play"],
  ["coach", "Coach"],
  ["auto_bet", "Auto bet"],
  ["full_auto", "Full auto"],
] as const;

export function LevelSwitch() {
  const group = useRef<HTMLElementTagNameMap["pb-choice-group"]>(null);

  useEffect(() => {
    const root = group.current?.shadowRoot;
    if (!root) return;
    const oneRow = new CSSStyleSheet();
    oneRow.replaceSync(".choices { grid-template-columns: repeat(4, 1fr); }");
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, oneRow];
    return () => {
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter((sheet) => sheet !== oneRow);
    };
  }, []);

  return (
    <pb-choice-group ref={group} value="play" aria-label="How much is done for you">
      {LEVELS.map(([value, label]) => (
        <pb-choice key={value} value={value}>
          {label}
        </pb-choice>
      ))}
    </pb-choice-group>
  );
}
