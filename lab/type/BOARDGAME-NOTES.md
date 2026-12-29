# Type notes: board game art director

## Verdict

The cards and the stamp register already look like a product; the board, the labels and the numerals still look like a well-made web app. The fix is a small one: own the display face, and give labels and figures one "office paperwork" style.

## What works

- Emblem first, type second. The serif name and card titles ("Filed on Time", 按时交差) sit calmly under the seals.
- The register: 01–16 boxes, greyed stamps, "1 / 16" read as a ledger.
- Board marks (✓ × ·) read at arm's length.

## Five changes, in order

1. **Bundle the display face, both scripts.** Cards and wordmark. Iowan and Songti SC are Apple-only and not ours to print. A text serif, 500 and 700; e.g. Source Serif 4 or Newsreader, with Noto Serif SC subset to the fixed copy (all OFL, free to self-host, to my knowledge).
2. **One label style on printed objects.** Kickers, footers, card backs. Fronts use untracked bold caps; backs use tracked light lowercase ("The reveal"). Set all: plain grotesque, 600, 11px, caps, +0.1em. Chinese: 12px, 500, +0.15em, never bold. E.g. IBM Plex Sans Condensed, Archivo Narrow (OFL, I believe).
3. **Ledger numerals.** Board counter, timer, rank, register. Tabular lining figures everywhere; register numbers and times in one typewriter-like mono at 11–12px (IBM Plex Mono, OFL). "No. 1" / "第 1 名" instead of the slanted "#1"; "Round 1", not "R 1".
4. **One title weight.** The results headline is heavy, front titles regular, back titles semibold. Use 600 for all titles; Chinese serif bold only at 24px and above.
5. **Design Chinese separately.** Board column heads and role card. A–F means nothing in Chinese: use 翁 熊 鸦 鹿 鹰 狐 as column heads and drop "D /" before 白鹿. Trim the full-width stop in the tracked tagline; it pulls the line off centre. Balance the English home tagline, which breaks as "Five agents. Six / codenames."

## Wordmark

- Short name (4–7 letters): serif caps, +0.12 to +0.18em, one line, as now. Convert to outlines once chosen.
- Two words: stack on two lines, tight leading, tracking near zero, any article set small. Never letter-space a long name to fill the width.

## Avoid

Stencil, distressed typewriter, TOP SECRET stamps, redaction bars, Art Deco luxury-train lettering, brush Chinese, all-mono screens. Borrow only form labels, ledger figures and ticket numbering.

## Print

Carries over: a licensed display pair, the label style, tabular figures, the footer lockup. Redo: anything set in system fonts, sizes (card labels need 6pt minimum), gold as a spot or foil.

## Open questions

- Is roughly 200–400 KB of subset fonts acceptable on first load?
- Should letters A–F survive in Chinese at all?
- May a third (mono) face exist, or must figures stay in the label grotesque?
