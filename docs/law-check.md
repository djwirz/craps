# Law check

Date: 2026-12-28

**This is not legal advice.** It is a hobby project's reading of public sources, to decide whether to share the game widely (ADR 0003). Nobody qualified has reviewed it.

## The game being checked
Free chips, a new run whenever you like, nothing sold, nothing to win, no ads, no accounts, no links to real-money gambling, no second currency. A web page, not an app in a store.

## In short
We found nothing that plainly makes this game unlawful or requires a licence for it. Gambling laws usually want something paid and something of value to be won, and here there is neither. Two things are not settled: Washington State's definition is unusually wide, and several bodies treat simulated gambling as adult content even when no money is involved.

## United States
- **Washington** is the case to know. In *Kater v. Churchill Downs* (9th Circuit, 2018, [opinion](https://cdn.ca9.uscourts.gov/datastore/opinions/2018/03/28/16-35010.pdf)) virtual chips that could not be cashed out were still a "thing of value", because a player needed them to keep playing. The statute's words include "a privilege of playing at a game or scheme without charge" ([RCW 9.46.0285](https://app.leg.wa.gov/RCW/default.aspx?cite=9.46.0285)). The court also said all online gambling is illegal there.
  - That game **sold** chips. The court did not decide what happens when free chips are always available: the company raised it and the court did not address it.
  - The court relied on an earlier state case where points got by winning also counted. So a strict reading could reach a free game whose winnings let you go on playing.
  - Our view, which is not a lawyer's: the risk here is small, because nothing is paid, so there is no money to win back, and a new run is free at any moment, so winning buys no extra play. It is not zero.
- **Other states:** the court noted that other federal courts, applying Maryland, Illinois and California law, had held certain free-to-play games were not illegal gambling. We did not check all fifty states.
- **Bans on sweepstakes casinos** in several states, and the current lawsuits over social casinos, concern sites that sell coins or give prizes. This game does neither. We read search summaries of these, not the laws.

## United Kingdom
The Gambling Act 2005 defines gaming as "playing a game of chance for a prize", and a prize as money or money's worth ([section 6](https://www.legislation.gov.uk/ukpga/2005/19/section/6)). The Gambling Commission has said that winning more chips, even chips that could be bought, "does not amount to a prize of money or money's worth" ([quoted by CMS](https://cms.law/en/gbr/legal-updates/gambling-commission-clarifies-position-on-virtual-currencies-esports-and-social-gaming); we did not read the Commission's own paper). On that reading no licence is needed.

## Age ratings and classification
These rate games and apps. As far as we found, none of the first three reaches a plain web page, but they show how regulators see the subject.
- **PEGI** (Europe): "Simulation of gambling, like games of chance that are normally carried out in casinos or gambling halls, will be classified with a PEGI 18." ([PEGI](https://pegi.info/index.php/what-do-the-labels-mean))
- **Apple:** defines simulated gambling as betting without real money. On current systems it rates infrequent simulated gambling 13+ and frequent 18+, and R 18+ in Australia ([Apple](https://developer.apple.com/help/app-store-connect/reference/age-ratings-values-and-definitions/)).
- **Google Play:** rates through IARC. Search summaries disagree on what it allows; not checked.
- **Australia:** since 22 September 2024, computer games with simulated gambling are classified R 18+. Whether that, or the related online safety codes, applies to a free web page like this is **not established**. The government's classification site refused our requests, so this rests on search summaries ([classification.gov.au](https://www.classification.gov.au/classification-ratings/new-classifications-for-gambling-content-video-games)).

## Not checked
- Any other country's law. Some ban gambling and imagery of it outright.
- Children's privacy and online safety laws. The page collects nothing itself (see [privacy](privacy.md)), but we did not check what those laws ask of a site with gambling themes.
- Whether an app-store version would be accepted. That needs its own check.

## Age notice: open
The owner decides. What comparable free craps games showed when their pages were read on 2026-12-28 (page text only; we did not click through them):

| Game | Age wording |
|---|---|
| [Crapsee](https://www.crapsee.com/), web | "Simulation only. No real money. For ages 18+." |
| [Wizard of Odds free craps](https://wizardofodds.com/play/craps/v2/), web | says it is play money; the 18+ and 19+ lines seen belong to casino adverts |
| [DataCraps](https://datacraps.com/strategies/iron-cross), web | says nothing can be won, bought or cashed out; no age line seen |
| [crapless](https://github.com/djwirz/crapless), the sibling | none found |
| App store apps | rated by the store, as above |

Options:
1. **None.** Matches the sibling; says nothing about who it is for.
2. **One line, "For adults (18+)",** beside the play-money statement or in How to play. Nothing to tap, nothing stored.
3. **A tap-to-confirm screen.** Friction, a stored flag, and easy to click through. A date of birth would mean collecting personal data.

**Recommended: 2.** It matches the strictest ratings and the one comparable web game that states an age, costs a line, and keeps the privacy note as it is. It does not verify anyone's age.

## Look again
Before anything is charged for, before an app-store release, or if the page is promoted in Washington or Australia.
