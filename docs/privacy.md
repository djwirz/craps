# Privacy

Checked against the code and the live page on 2026-12-28. The page says the same, in short, at the end of **How to play**.

## What the page does
- **No accounts, sign-up, ads, analytics or cookies.** There is no server of its own (ADR 0002).
- **No third-party requests.** The page, its script, its styles and its WebAssembly all load from `djwirz.github.io`. It sends your rolls, bets and runs nowhere.
- **The game runs on your device**, including many runs and comparing.

## What is kept in your browser
Both are in local storage, and neither is written until you do something.

| Key | Written when | Holds |
|---|---|---|
| `craps.settings` | you change a setting | speed, stop rules and table rules |
| `craps.runs` | you press **Save** on a run (up to 50) | each saved run, and when you saved it |

Delete a saved run under **Runs**. Clearing the site's data in your browser removes both. Local storage belongs to the web address, so other pages served from `djwirz.github.io` can read it.

## Links, files and pictures
- A **run link** or **run file** holds the whole run: table settings, the starting bankroll, the seed, every roll, what you did and the strategy. It holds no name and no date.
- It is not signed or encrypted. Anyone you give it to can read it, and so can an app you paste it into.
- In a link the run comes after the `#`. Browsers do not send that part to the site. The page takes it out of the address bar once it has read it; your browser may still keep the link in its history.
- **Copy link** puts the link on your clipboard. A **result picture** is drawn on your device and goes where you send or save it.
- Opening a run file reads it on your device. Nothing is uploaded.

## What the host logs
The site is on GitHub Pages. GitHub says: "When a GitHub Pages site is visited, the visitor's IP address is logged and stored for security purposes, regardless of whether the visitor has signed into GitHub or not." ([What is GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), and [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).) We found no stated retention period for those logs. Nothing in this project collects or reads them.

## Keeping this true
A change to what the page stores, sends or loads changes this file and the page in the same pull request (ADR 0013). A browser test checks that nothing loads from elsewhere and that playing keeps nothing.
