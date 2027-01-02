# Champion's Journey

A Pokémon game in the browser: plain HTML, CSS and JavaScript, no build step. English and Simplified Chinese, for computers and phones. Live at https://js-ang.github.io/kanto-quest/ (GitHub Pages, branch `main`).

## "build (region name)"

When the user types this, for example "build johto", read `GAME_DESIGN.md` §22 and follow it. It starts a new region or goes on with an unfinished one.

- The user already answered the general questions, so don't ask them again. This replaces "ask before you start" for a region: show the start page once, wait for the OK, then build without more questions.
- Look for the branch `region-<name>` first: the progress list there says what comes next.
- Commits of finished, tested parts on that branch are allowed without asking. Merging into `main` and pushing still need the user's word.

## The design document

- Before adding any new Pokémon, location, gym or mechanic, read `GAME_DESIGN.md` first. Follow its rules and numbers, and use the checklist in §20.
- Outside a region build, ask the user about open design questions before planning or building.
- When a rule, number or system changes, update `GAME_DESIGN.md` in the same change. Update `README.md` too when players would notice.
- §21 lists what the user already decided or turned down. Don't ask those again, and don't change them without asking.
- §17 has the rules for animations, how to check them, and mistakes to avoid. §18 says what each file holds.

## Faults you find

- When you notice something broken, faulty or unusual, also in older parts that aren't the task at hand, fix it yourself without asking first. Look for the same fault in similar places, add a test for it where one fits, and say in the answer what was wrong and what you changed.
- This is for faults only. New features, design and balance changes, and anything in `GAME_DESIGN.md` §21 still need the user's word, and so do merging, pushing and deleting the user's data.

## Working on the code

- Scripts are classic `<script>` globals, and the order in `index.html` matters. The game must also work when `index.html` is opened as a file.
- After changing CSS or JS, run `node tools/stamp-assets.js` (the pre-commit hook does it too).
- Every text on screen goes through `T()` and needs its Chinese in `js/i18n/zh-text.js`.
- Tests, all four before a commit. They don't depend on each other, so run them at the same time (about 20 seconds):
  - `node tests/engine-test.js`
  - `node tests/fx-test.js`
  - `node tests/account-test.js`
  - `node tests/region-test.js` (proves that Kanto and Johto stay the same)
- `node tests/balance-sim.js` takes minutes. Run it only when balance changes.
- Look at visual changes in the browser too, on a computer and at phone size.
- Ask before committing (except on a region's branch, see above). Push only when the user says so.
