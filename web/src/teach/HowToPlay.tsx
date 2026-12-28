/** The body of the How to play sheet: the page, the come-out, each bet, and where casinos differ. */
import { BET_IDS, betText, DEFAULT_RULES, type TableRules } from "./bets";

export function HowToPlay({ rules = DEFAULT_RULES }: { rules?: TableRules }) {
  const vegas = rules.field_pays === "las_vegas";
  return (
    <div className="teach">
      <p>Play money. Every bet here except odds has a house edge, and nothing you do changes it.</p>

      <h3>Using this page</h3>
      <ul>
        <li>Pick a chip, then tap a spot to bet it. Tap again to add another.</li>
        <li>
          To take a bet down, pick <strong>Take down</strong> and tap it.
        </li>
        <li>Press Roll, or tap or flick the dice.</li>
        <li>
          <strong>More bets</strong> on the felt holds Buy, Lay, the hardways and the one-roll bets.
        </li>
        <li>
          <strong>Play:</strong> you bet and roll. <strong>Coach:</strong> a strategy says what to
          bet and why, and you can accept it in one tap. <strong>Auto bet:</strong> the strategy
          bets and you roll. <strong>Full auto:</strong> it bets and the page rolls, with pause.
        </li>
        <li>A bet of your own hands control back to you.</li>
        <li>
          The gear sets how fast Full auto goes and when it stops: after a number of rolls, or when
          your chips rise or fall to a line. It also stops when a bet does not fit your bankroll.
        </li>
      </ul>

      <h3>The roll</h3>
      <p>
        A new shooter starts with a <strong>come-out</strong> roll. On it, 7 and 11 win Pass, and 2,
        3 and 12 lose it. A 4, 5, 6, 8, 9 or 10 becomes the <strong>point</strong>.
      </p>
      <p>
        With a point on, roll until the point comes again or a 7. A 7 then is a{" "}
        <strong>seven-out</strong> and ends the shooter's turn.
      </p>
      <p>
        A Come or Don't come bet starts with no number. The next point number rolled is where it
        goes.
      </p>

      <h3>Bets and pays</h3>
      {BET_IDS.map((id) => {
        const bet = betText(id, rules);
        return (
          <section className="bet" key={id} data-bet-text={id}>
            <h4>{bet.name}</h4>
            <dl>
              <dt>Pays</dt>
              <dd>{bet.pays}</dd>
              <dt>Wins</dt>
              <dd>{bet.wins}</dd>
              <dt>Loses</dt>
              <dd>{bet.loses}</dd>
              <dt>House edge</dt>
              <dd>{bet.edge}</dd>
            </dl>
            {bet.houses && <p className="houses">{bet.houses}</p>}
          </section>
        );
      })}
      <p className="note">
        House edge is per bet resolved: it is what a bet costs on average. An edge of 1.4% means
        about 14 chips lost for every 1,000 chips bet that way. Any one night can be far from the
        average.
      </p>

      <h3>At this table</h3>
      <ul>
        <li>Every bet but odds: at least 5, at most 500.</li>
        <li>
          Chips are whole numbers. A bet that would not pay in whole chips is refused; winnings are
          never rounded.
        </li>
        <li>
          A winning Pass or Don't pass bet stays on the line; its winnings, and any odds with
          theirs, go to your bankroll.
        </li>
        <li>A winning Come or Don't come bet comes down, with its odds.</li>
        <li>A winning Place bet stays up and only the winnings are paid.</li>
        <li>
          A winning Buy or Lay bet stays up and is paid less commission. Taking it down returns no
          commission.
        </li>
        <li>A winning hardway stays up. A winning one-roll bet comes down.</li>
        <li>A losing bet is collected. A pushed bet stays.</li>
        <li>Come odds can be added or changed on a come-out, though they are off.</li>
        <li>Pass and Come cannot be taken down or reduced once they have a number.</li>
        <li>Don't pass and Don't come can be taken down or reduced, but not added to.</li>
        <li>Odds, Place, Buy, Lay, hardway and one-roll bets can change between rolls.</li>
        <li>The Field is settled on every roll. To bet it again, place it again.</li>
      </ul>

      <h3>Where casinos differ</h3>
      <p>
        This table starts with the common published rule. The gear changes the first four; a change
        takes effect on a new run.
      </p>
      <ul>
        <li>
          <strong>Field:</strong> Las Vegas pays 3 to 1 on 12; Pennsylvania pays 2 to 1. This table:{" "}
          {vegas ? "Las Vegas" : "Pennsylvania"}.
        </li>
        <li>
          <strong>Don't bets:</strong> most places push on 12; a few on 2 instead. This table:{" "}
          {rules.barred}.
        </li>
        <li>
          <strong>Commission on Buy and Lay:</strong> some take it when the bet is made, many only
          on a win. This table:{" "}
          {rules.commission === "on_bet" ? "when the bet is made" : "on a win"}.
        </li>
        <li>
          <strong>Hardways on a come-out:</strong> on in Las Vegas, off in Atlantic City. This
          table: {rules.hardways_on_come_out ? "on" : "off"}.
        </li>
        <li>
          <strong>Odds:</strong> "3-4-5x" is what most casinos allow. Some allow more or less; this
          table offers 3-4-5x only.
        </li>
        <li>
          <strong>On a come-out:</strong> Place, Buy and Come odds are off, and Don't come odds and
          Lay bets are on. This is the usual way.
        </li>
      </ul>

      <h3>Privacy</h3>
      <ul>
        <li>No accounts, no sign-up, no ads, no analytics and no cookies.</li>
        <li>
          The game runs on your device. The page loads its own files from where it is hosted and
          sends your rolls, bets and runs nowhere.
        </li>
        <li>
          Kept in this browser: your settings, once you change one, and the runs you press Save on.
          Delete a saved run under Runs; clearing this site's data removes both. Other pages on the
          same web address (djwirz.github.io) share that storage.
        </li>
        <li>
          A run's link or file holds the whole run: table settings, every roll, what you did and the
          strategy. It holds no name. Whoever you give it to can read it, and so can an app you
          paste it into. The run is after the # in a link, a part browsers do not send to the site.
        </li>
        <li>
          The site is hosted by GitHub Pages. GitHub logs visitors' IP addresses for security, under
          its own privacy statement.
        </li>
      </ul>
    </div>
  );
}
