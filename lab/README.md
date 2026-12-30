# lab

Design explorations. Nothing here is loaded by the game, and nothing here ships until a direction is chosen and rebuilt in the app.

- `table/` — an alternative to the notebook grid: role cards in the middle, players around the edge, links between them. Three takes behind a picker, with the classic grid for comparison.
- `stamps/` — the redrawn story stamps beside the earlier set; the new set is now in the game.
- `toast/` — five ways for the in-game notice to leave and point at its notebook row.
- `type/` — a type specimen in three options with simulated Apple, Android and Windows rendering, plus the typographer's proposal and a board-game art director's notes.
- `info/` — five ways to show in-game information on one shared stage: the shipped notice, the inbox, and three designers' proposals. Each variant is one `v-*.js` file; `harness.js` documents the interface.
- `controls/` — today's buttons, role chip and settings beside three directions (tightened, paperwork, ticket), with the reasoning for each.
- `group/` — titles read out one seat at a time on the results page, and one card for the whole table. Mock data.
- `demos/` — four comparisons: in-game progress information, which result card opens first, the winning moment, and teaching the whisper.

Open them from the local server, for example http://localhost:8000/lab/table/, http://localhost:8000/lab/toast/ and http://localhost:8000/lab/demos/.
