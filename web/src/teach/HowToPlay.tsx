/** The body of the How to play sheet: the come-out, each bet, and where casinos differ. */
import { BET_IDS, BETS } from "./bets";

export function HowToPlay() {
  return (
    <div className="teach">
      <p>Play money. Every bet here except odds has a house edge, and nothing you do changes it.</p>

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
        const bet = BETS[id];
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
      <p className="note">House edge is per bet resolved.</p>

      <h3>At this table</h3>
      <ul>
        <li>Flat and Place bets: at least 5, at most 500.</li>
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
        <li>A losing bet is collected. A pushed bet stays.</li>
        <li>Come odds can be added or changed on a come-out, though they are off.</li>
        <li>Pass and Come cannot be taken down or reduced once they have a number.</li>
        <li>Don't pass and Don't come can be taken down or reduced, but not added to.</li>
        <li>Odds and Place bets can change between rolls.</li>
        <li>The Field is settled on every roll. To bet it again, place it again.</li>
      </ul>

      <h3>Where casinos differ</h3>
      <p>
        This table uses the common published rule. Where there is another choice, it is planned as a
        setting; there are no settings yet.
      </p>
      <ul>
        <li>
          <strong>Field:</strong> Las Vegas (used here) or Pennsylvania, which pays 2 to 1 on 12
          instead of 3 to 1.
        </li>
        <li>
          <strong>Don't bets:</strong> 12 pushes (used here); a few places bar 2 instead.
        </li>
        <li>
          <strong>Odds:</strong> "3-4-5x" (used here) is what most casinos allow.
        </li>
        <li>
          <strong>On a come-out:</strong> Place bets and Come odds are off, and Don't come odds are
          on. This is the usual way.
        </li>
      </ul>
      <p className="note">
        Buy, lay, hardways and the one-roll propositions are not at this table yet.
      </p>
    </div>
  );
}
