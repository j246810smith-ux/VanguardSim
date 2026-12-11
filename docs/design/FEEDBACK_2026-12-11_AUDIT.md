# Feedback brief 2026-12-11 — audit and status

Source: `Downloads\Cardfight_Vanguard_Consolidated_Claude_Code_Feedback.docx` (owner, 2026-12-11).
Checked against master at v0.49.0-alpha (a12f2fb). Work branch `ui/polish-2026-12-11`.
The owner said to keep going and collect anything that needs their input for the end
(see "Questions for the owner").

Status words: **fixed now** (this branch, with a regression test that fails without the fix),
**already fixed** (an earlier release, with the release named), **works as the rules say**,
**needs the owner**.

## A. Gameplay and rules

| #   | Item                                            | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1a  | Crimson + Vermillion: attack hits one unit only | **Fixed now.** Root cause: Vermillion's skill gives "battles every unit in the front row" to Vermillion (the Legion Mate), but `declareAttack` (src/engine/game/battle.ts) only read the attack shape of the leader. A legion attacks as one unit (CR 10.1.24), so the mate's attack shapes now count too (all five shapes). The battle log now reads "Crimson & Vermillion attacks A, B, C" (`ATTACK_DECLARED` carries the mate and the extra targets). Test: tests/cards/G-BT02.test.ts "Vermillion made free by Crimson…". |
| 1b  | Juge vs a legion with a grade 2 Legion Mate     | **Fixed now.** Juge's condition only checked the attacking leader's grade. It now also accepts a grade 2 Legion Mate of an attacking legion (src/cards/G-BT05.ts). Juge was the only card with this check. Test: tests/cards/G-BT05.test.ts "G-BT05-104 Juge…" (plain grade 3: no effect; legion with grade 2 mate: cannot be hit).                                                                                                                                                                                           |
| 1c  | Stride while in Legion                          | **Already fixed** (v0.48, b6dcc01: the G unit shows and attacks; the mate is not an attacker).                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2   | Dogetts + Delayed Legion                        | **Fixed now** to the owner's precedence. Before: both costs were asked, and the house rule's cost alone could start Seek Mate while Dogetts was on (RC). Now Dogetts' printed cost replaces the cost while it is on (RC); off (RC), the Delayed Legion cost applies; the delayed mate handling stays. src/engine/abilities/builders.ts `seekMate`. Test in tests/cards/G-BT05.test.ts.                                                                                                                                        |
| 3   | Perfect Guard did not stop the attack           | **Already fixed** (v0.48: the Hard AI sometimes declined the cost or chose no unit; tests/ai/perfectGuardCost.test.ts). A new report needs a seed or a save.                                                                                                                                                                                                                                                                                                                                                                  |
| 4   | Grade 2 guarding from hand                      | **Works as the rules say.** Any unit of grade ≤ your vanguard's grade can guard (`guardableCards`, combat.ts), so a grade 2 guards whenever your vanguard is grade 2+. With a grade 1 vanguard it cannot (CR). A failing case needs a seed.                                                                                                                                                                                                                                                                                   |
| 5   | Raging Rapt Dragon LB4 re-stride                | **Already fixed** (v0.48: `restrideCopy`). Needs the owner's retest in 0.49.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 6   | Break Ride + Limit Break enabler                | **Already fixed** (v0.44, prompt pack 3.1: the enabler now counts for a Break Ride as its unit goes to the soul; tests).                                                                                                                                                                                                                                                                                                                                                                                                      |

## B. Card database

| #   | Item                         | Status                                                                                                                                                                                                                                                                                                                                                               |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7   | Deletor duplicate identities | **Fixed now.** G-CMB01-037/038/040/041 are the Japanese printings of the EN-only BT16 cards (same grade, power, shield and text). They now carry the official English names and texts (data/translations/unofficial.json), so the 4-copy limit counts both printings together. Card ids are unchanged (saved decks keep working). Test: tests/cards/G-CMB01.test.ts. |
| 8   | Sort by name                 | **Fixed now.** Deck Builder and Card Database: a "Sort" dropdown, set order (default) or name A–Z; printings of one name stay together. Test: app/tests/deckBuilder.test.tsx.                                                                                                                                                                                        |
| 9   | OG Expanded pool             | **Needs the owner:** waiting for the completed workbook (the brief says not to re-add anything before it).                                                                                                                                                                                                                                                           |

## C. Card-effect UI

| #   | Item                                | Status                                                                                   |
| --- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| 10  | Circle Magus / Revelation           | **Already fixed** (v0.49, `look` prompt).                                                |
| 11  | OTT declaration search              | **Already fixed** (v0.49, prompts/CardSearch.tsx).                                       |
| 12  | Card sticking out under the deck    | **Already fixed** (v0.49, BOTTOM tag inside the pile).                                   |
| 13  | Dark Queen "Unknown card ID HIDDEN" | **Already fixed** (v0.49, attackPreview booster; root cause in the 2026-11-30 handover). |
| 14  | G4 Gyze blank art                   | **Already fixed** (v0.48, artUrl uses the manifest path).                                |

## D. House rules

| #   | Item                     | Status                                                                                                                                                    |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 15  | Negromarl on (VC) only   | **Fixed now.** v0.44 gave the bonus on (VC) and (RC); now (VC) only, like the owner's reference code. Help texts updated. tests/engine/negromarl.test.ts. |
| 16  | 9K in OG Expanded; panel | **Already fixed** (v0.49). The in-game panel lists each rule's state.                                                                                     |

## E. Final Turn (17–20)

**Already fixed** (v0.48, D-042): declared only at the start of the main phase; a red button outside the
action row with an arming delay (no accidental press when the phase button changes); "Final Turn
Failed" banner; red battlefield aura (off with reduced motion); EXP: win on the declared turn 75 (25 +
50), win later 25, loss after declaring 0, counted once per game.

## F. Legion layout (owner's own edits)

**Done** from the owner's screenshots (Downloads, 2026-12-11): leader left, mate right on (VC), each
with its power plate, leader on top; mirrored for the opponent. The banner already had the leader
on the left. (The owner's edited files were not on this PC.)

## G. Proposals

- 21 Beginner Training Mode — owner: not needed for now.
- 22 Facebook page — not code; short advice in the session report.

## H. Older issues

| Item                                     | Status                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| Guardians centred                        | Already fixed (v0.44, 3.10).                                                       |
| Undo a chosen guardian before confirming | Already fixed (v0.32 B3: click again to take it back; guardStaging.ts).            |
| Prompts name their card and unit         | Already fixed (v0.44, 3.6).                                                        |
| Art sharpness                            | Investigated (v0.44, 3.8: art is 350×511 at the source).                           |
| Shake the vanguard, not the screen       | Already fixed (v0.44, 3.9).                                                        |
| Clicking the Legion Mate vs attacking    | Already fixed (v0.44: the mate opens its details, never selects an attack).        |
| Light that Seals the Tear, Lady Healer   | Data checked: G unit, G Guardian, 15000 shield, heal-discard cost. No fault found. |
| Shiranui Dominate guarding               | Already fixed (2026-11-18, tests/cards/G-BT11.test.ts).                            |
| "Neon Gyze" not to the G zone            | Already fixed (v0.46 "Neon Gyze fix", docs/RELEASING.md).                          |
| Race in card details / Deck Builder      | Already fixed (2026-11-18).                                                        |
| Revealed cards inspectable               | Already fixed with item 10.                                                        |
| Prebuilt deck ratios                     | Already fixed (v0.44, 3.7 List button).                                            |
| Android / controller review              | Ongoing; nothing specific reported.                                                |

## UI polish (owner: "use all the UI tools")

- Animation audit (Emil Kowalski's rules): reduced-motion flicker in three looping animations,
  press feedback on battle buttons, no `transition: all`, dialogs/sheen honour reduced motion,
  dropdowns grow from their trigger (830af27).
- UI UX Pro Max review: focus rings, touch sizes and phone text scaling were already handled; no
  further defects.

## Questions for the owner

Answered 2026-12-11: Legion layout from the screenshots (done), no training mode for now, the rest
as recommended. Still open: the OG Expanded workbook (item 9), and a seed if items 3–5 recur.
