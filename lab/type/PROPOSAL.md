# Type proposal

Specimen: http://localhost:8000/lab/type/

## Recommendation

Take **option C**: serif display, each platform's own UI face for reading, and **one** self-hosted, subsetted Chinese display file. Without a download, take **B**: Chinese display in the system Hei. Drop A: its Chinese titles are Songti Bold on Apple, a faked bold on Android and Windows 10, and a sans on phones with no Song.

## Stacks

```css
--display:    "Iowan Old Style", "Palatino Linotype", Palatino, serif;
--display-zh: "Iowan Old Style", "Palatino Linotype", Palatino,
              "Anma Song", "Songti SC", "Noto Serif SC", serif;
--reading:    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui,
              "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
```

- Numerals: `--reading` with `tabular-nums` for counters, grid, timers. `--display` with `lining-nums tabular-nums` for #1, 1 / 16, 00:05. Georgia is dropped: its figures are old-style.
- Avenir Next goes: Apple-only, no 550 or 650 weight, already mixed with `system-ui` in the grid.
- For B, `:lang(zh)` sets `--display` to `--reading`.

## Scale

Nine sizes instead of about twenty. Size/leading, weight, tracking:

- Name: 40/1.1, 700 (zh 600); en .12em, zh .25em
- Verdict, rank: 30/1.1, 700
- Heading, card title: 22/1.25, 700 (zh 600); zh .02em
- Round badge: 18/1.2, 400; .08em
- Story: 16/1.6 (zh 1.8), 400 (zh 600)
- Button: 16/1.2, 600; zh .04em
- Body: 15/1.55 (zh 1.65), 400
- Subtitle: en 14, zh 15/1.3, 600; en caps .14em, zh .18em
- Secondary: 13/1.4, 400
- Label: 12/1.3, 600; en caps .12em, zh .15em
- Grid header: 11/1.2, 600; .04em

Skill rules applied: sizes from a scale; unitless leading by role; tracking by size; tabular figures on changing numbers; `balance` on headings, `pretty` on story lines; uppercase by CSS, English only; 11px floor. One departure: `font-synthesis-style: none` only, because A and B need a synthesised Chinese bold.

## Chinese titles on Android and Windows

C gives the same glyphs at a real weight everywhere. Declare the file `font-weight: 500 900` so no bold is faked, with a CJK-only `unicode-range` so English players never fetch it.

## Costs

- **Noto Serif SC SemiBold**, SIL OFL 1.1. Google's slices average 198 bytes a glyph: about **70 KB** for display strings only (roughly 350 characters, my guess), about **140 KB** for all 714 characters in the source. A full weight is 3.2 MB.
- `font-display: swap`. Share cards must `await document.fonts.load()` before drawing.
- Needs a subsetting step (`pyftsubset`) and a test that every display character is in the file; a missing one shows in another face.
- No English font: Iowan, Palatino and Noto Serif are close enough.

## Unsure

- No real Android or Windows rendering seen. Windows is the roughest simulation.
- Whether Songti SC is preinstalled on iPhone, and which Android makers ship a Chinese serif.
- That Noto Serif SC has no Reserved Font Name; read its licence before renaming.
- Subset size is an estimate; I did not build the file.
- Curly quotes in Chinese will come from the Latin serif.
