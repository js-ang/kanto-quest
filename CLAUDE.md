# Kanto Quest

A Pokémon game in the browser: plain HTML, CSS and JavaScript, no build step. English and Simplified Chinese, for computers and phones. Live at https://js-ang.github.io/kanto-quest/ (GitHub Pages, branch `main`).

## The design document

- Before adding a new region (or any new Pokémon, location, gym or mechanic), read `GAME_DESIGN.md` first. Follow its rules and numbers, and go through its new-region checklist.
- Ask the user the open design questions listed at the end of that checklist before planning or building.
- When a rule, number or system changes, update `GAME_DESIGN.md` in the same change. Update `README.md` too when players would notice.
- §21 lists what the user already decided or turned down. Don't ask those again, and don't change them without asking.
- §17 has the rules for animations, how to check them, and mistakes to avoid. §18 says what each file holds.

## Working on the code

- Scripts are classic `<script>` globals, and the order in `index.html` matters. The game must also work when `index.html` is opened as a file.
- After changing CSS or JS, run `node tools/stamp-assets.js` (the pre-commit hook does it too).
- Every text on screen goes through `T()` and needs its Chinese in `js/i18n/zh-text.js`.
- Tests, all three before a commit. They don't depend on each other, so run them at the same time (about 20 seconds):
  - `node tests/engine-test.js`
  - `node tests/fx-test.js`
  - `node tests/account-test.js`
- `node tests/balance-sim.js` takes minutes. Run it only when balance changes.
- Look at visual changes in the browser too, on a computer and at phone size.
- Ask before committing. Push only when the user says so.
