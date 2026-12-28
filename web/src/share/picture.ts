/**
 * The picture of one run's results, with the statement of spec §6. Drawn as SVG and turned into a
 * PNG in the browser. A strategy's name may come from someone else's run, so all text is escaped.
 */
import { HEIGHT, PLOT, scale, WIDTH } from "../results/chart";
import { chips } from "../results/format";
import { outcome, summarize } from "../results/summary";
import type { RunResults } from "../results/types";

export const STATEMENT =
  "Play money. No strategy changes the house edge of any bet. One run is mostly luck.";

const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export interface Picture {
  results: RunResults;
  /** The strategy's name, or how the run was played. */
  title: string;
  madeUp?: boolean;
}

export const PICTURE_WIDTH = 1080;
export const PICTURE_HEIGHT = 1350;

export function pictureSvg({ results, title, madeUp }: Picture): string {
  const { bankroll } = results;
  const { start, high, low, end } = summarize(bankroll);
  const { added, net } = outcome(bankroll, results.refills);
  const { x, y } = scale(bankroll.length - 1, low.chips, high.chips);
  const points = bankroll.map((amount, roll) => `${x(roll)},${y(amount)}`).join(" ");
  const loss = Math.round(results.expectedLoss);

  const line = (text: string, at: number, size = 14, fill = "#f4efe2", weight = 400) =>
    `<text x="180" y="${at}" font-size="${size}" fill="${fill}" font-weight="${weight}">${escapeXml(text)}</text>`;
  const muted = "#a9b0a8";

  const rows = [
    `Start ${chips(start.chips)} · High ${chips(high.chips)} · Low ${chips(low.chips)} · End ${chips(end.chips)}`,
    ...(added > 0
      ? [
          `Chips added ${chips(added)} · without them ${net < 0 ? "down" : "up"} ${chips(Math.abs(net))}`,
        ]
      : []),
    `Total money bet ${chips(results.totalBet)} chips`,
    `Expected loss on that money ${loss < 1 ? "under 1 chip" : `about ${chips(loss)} chips`}`,
    ...(results.lowered.length > 0 ? ["Some bets were lowered to the table maximum."] : []),
  ];

  // One sentence to a line, to fit the width.
  const statement = STATEMENT.split(/(?<=\.) /);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PICTURE_WIDTH}" height="${PICTURE_HEIGHT}" viewBox="0 0 360 450" font-family="system-ui, sans-serif" text-anchor="middle">`,
    `<rect width="360" height="450" fill="#121a15"/>`,
    line("Craps: one run", 36, 22, "#f4efe2", 700),
    line(title, 58, 15, muted),
    madeUp ? line("Made-up numbers, not a real run.", 80, 14, "#f0b64a", 700) : "",
    `<svg x="10" y="90" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">`,
    `<line x1="${PLOT.left}" x2="${PLOT.right}" y1="${y(start.chips)}" y2="${y(start.chips)}" stroke="${muted}" stroke-dasharray="4 4"/>`,
    ...results.refills.map(
      ({ roll }) =>
        `<line x1="${x(roll)}" x2="${x(roll)}" y1="${PLOT.top}" y2="${PLOT.bottom}" stroke="#f4efe2" stroke-dasharray="2 3"/>`,
    ),
    `<polyline points="${points}" fill="none" stroke="#e0b341" stroke-width="2" stroke-linejoin="round"/>`,
    `<g font-size="11" fill="${muted}" text-anchor="end">`,
    `<text x="${PLOT.left - 6}" y="${y(high.chips) + 4}">${chips(high.chips)}</text>`,
    high.chips === low.chips
      ? ""
      : `<text x="${PLOT.left - 6}" y="${y(low.chips) + 4}">${chips(low.chips)}</text>`,
    `<text x="${PLOT.right}" y="${PLOT.bottom + 18}">Roll ${end.roll}</text>`,
    "</g></svg>",
    ...rows.map((row, i) => line(row, 300 + i * 20, 12.5)),
    ...statement.map((text, i) => line(text, 405 + i * 17, 12, muted)),
    "</svg>",
  ].join("");
}

export async function picturePng(picture: Picture): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([pictureSvg(picture)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = PICTURE_WIDTH;
    canvas.height = PICTURE_HEIGHT;
    canvas.getContext("2d")?.drawImage(image, 0, 0, PICTURE_WIDTH, PICTURE_HEIGHT);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("no picture"))),
        "image/png",
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
