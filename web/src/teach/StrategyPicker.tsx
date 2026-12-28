/** The body of the strategy sheet: one row per strategy, opening to what it does and risks. */
import { BETS } from "./bets";
import { STRATEGIES } from "./strategies";

export function StrategyPicker({
  chosen,
  onChoose,
  restarts = false,
}: {
  chosen: string | null;
  onChoose: (id: string) => void;
  restarts?: boolean;
}) {
  return (
    <div className="teach">
      <p>
        <strong>No strategy changes the house edge of any bet.</strong> A strategy changes how much
        is at risk and how widely results swing. These are ways people bet, not ways to win.
      </p>
      {restarts && (
        <p className="note">
          This run has bets from a strategy. Choosing another starts a new run; save this one first
          if you want to keep it.
        </p>
      )}

      {STRATEGIES.map((strategy) => (
        <details key={strategy.id} name="strategy" data-strategy={strategy.id}>
          <summary>
            <span className="name">{strategy.name}</span>
            {chosen === strategy.id && <span className="chosen">Chosen</span>}
            {strategy.warning && <span className="risk">High risk</span>}
            <span className="summary">{strategy.summary}</span>
          </summary>

          {strategy.warning && <p className="warning">{strategy.warning}</p>}

          <h4>What it does, and why</h4>
          <ul>
            {strategy.reasons.map((why) => (
              <li key={why}>{why}</li>
            ))}
          </ul>

          <h4>Bets it uses</h4>
          <table>
            <thead>
              <tr>
                <th scope="col">Bet</th>
                <th scope="col">House edge, by hand or with this strategy</th>
              </tr>
            </thead>
            <tbody>
              {strategy.bets.map((id) => (
                <tr key={id}>
                  <th scope="row">{BETS[id].name}</th>
                  <td>{BETS[id].edge}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4>Our choice, where sources are silent</h4>
          <ul>
            {strategy.choices.map((choice) => (
              <li key={choice}>{choice}</li>
            ))}
          </ul>

          <p className="note">Sources: {strategy.sources.join("; ")}.</p>

          <pb-button variant="primary" onClick={() => onChoose(strategy.id)}>
            Choose {strategy.name}
          </pb-button>
        </details>
      ))}
    </div>
  );
}
