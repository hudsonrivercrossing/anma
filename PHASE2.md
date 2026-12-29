# Phase 2 completion checklist

Baseline 73a028d. Work down the list in order. Test with npm test and the rooms.yml workflow against the published Pages build. Keep the same engine, room protocol, timers, three themes and bilingual UI.

- [x] 1. Mask card, private miss stamp, interruptible reading and visibility-aware verdicts.
- [x] 2. Night Express, six lessons, private isolated branches, local hints, eight replayable references, room entry and resume.
- [x] 3. Verify production Pages on mobile layouts, practice, five humans, two humans with bots and share.
- [x] 4. After acceptance, clean up common code and stale assets, document, retest and confirm release. Done on 2026-12-29 after version 53: unused styles and translations removed, the colour preview generated, docs brought up to date. The three themes named above were later replaced by two; see BRAND.md.

Manual follow-up requires actual phones. Check lock/unlock during reveal, touch feedback, system share and learnability with first-time players. Device emulation does not establish these results.

## Release log

- ff2703e included the four interaction fixes. e5d16b4 added the walkthrough and contextual hints. [v41 production acceptance](https://github.com/hudsonrivercrossing/anma/actions/runs/52372742477) passed before cleanup.
- 5c6c670 added check cancellation before drawing and notebook access after drawing. v42 consolidates lesson styles, passes private changes directly to the hint renderer, removes unused translations and shares a UI test fixture. Old room and practice state formats are unchanged.
