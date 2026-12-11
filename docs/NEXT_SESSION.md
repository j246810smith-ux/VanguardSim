# Progress and where to pick up (session 2026-10-09)

## Done so far

| Phase                                                                                    | Status                                                                                                           |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1 Foundation (TS engine, tests, lint)                                                    | done                                                                                                             |
| 2 Rules verification (CR 1.29, Nov 2014)                                                 | done (`docs/DECISIONS.md`, `docs/UNRESOLVED_RULINGS.md`)                                                         |
| 3 Core game (turns, battle, triggers)                                                    | done                                                                                                             |
| 4 Effect system (abilities as data)                                                      | done                                                                                                             |
| 5 Historical mechanics (Limit Break, Break Ride, Persona Blast, Lock, Legion, Seek Mate) | done                                                                                                             |
| 6 Card data                                                                              | **BT01–BT16 + TD01–TD17 (no TD15) complete** (implemented and tested, `docs/CARD_STATUS_REPORT.md`). BT17 to do. |
| Terminal playtest                                                                        | `npm run play` (desktop shortcut "Vanguard Playtest"), BT01 starter decks vs Basic AI                            |
| 7 UI                                                                                     | **in progress**, see below                                                                                       |

Checks: `npm run check` passes. Version 0.19.0-alpha.

## ▶ HANDOVER 2026-12-11 — feedback brief + UI polish (branch `ui/polish-2026-12-11`, not merged)

Owner's brief: `Downloads\Cardfight_Vanguard_Consolidated_Claude_Code_Feedback.docx`. Every item is
classified in docs/design/FEEDBACK_2026-12-11_AUDIT.md. Fixed with regression tests: Crimson +
Vermillion legion attack shape (battle.ts; log names both legion cards), Juge vs a grade 2 Legion
Mate, Dogetts precedence over Delayed Legion, G-CMB01 Deletor identities, pool sort by name,
Negromarl (VC) only; motion audit fixes (reduced-motion flicker). Owner: "keep going; questions at
the end": the open questions are at the bottom of the audit doc (Legion layout edits not on this
PC, OG workbook, Beginner mode design, "Neon Gyze"). Next: owner's answers, then merge + release.

## ▶ HANDOVER 2026-12-06 — v0.49.0-alpha published

**Published** (owner: "publish 0.49 and update my pc"): dev master 29eee36 + tag, public c283b76 +
tag (tree identical to dev), GitHub pre-release with zip, portable exe, signed update files (no
deletions; release/prev held 0.48's manifest) and APK; `dist:smoke` and `release:verify` passed.
Installed Windows copy updated by robocopy (art kept, app.asar hash matches). Phone: the owner
updates it in the app. Full suite: 4166/4167 under load; the one failure was the known updater
timeout (tests/updates/updater.test.ts passes alone). The public mirror's `git add` failed every
time with "Permission denied" on .git/objects: fixed by writing the dev repo's blobs as loose objects
into the public repo (cat-file --batch + zlib), after which `git add -A` worked first try.
For the next release download 0.49's manifest into release/prev first.

Next: the "Still to do" list in the 2026-11-30 Desktop handover (owner's decisions in the review CSV,
37 missing workbook cards, 20 PR-PENDING cards, PR15–18 art, Expanded stress test, Mulepton).

## ▶ HANDOVER 2026-11-30 (later) — PR15–PR18 imported (G era promos), OU list v1.3

Branch `sets/g-pr15-18` (built on `fix/feedback-2026-11-30`; neither merged nor published). Owner:
"yes do the PR15-PR18 import next". Commits 74cf63c (PR15), 39f8890 (PR16), 3d2936a (PR17),
034cf78 (PR18), then OU v1.3 + docs.

- **Sets** PR15–PR18 = the official 【2015–2018年度】PR lists, ids `PR15-0321` (Japanese number).
  `collectionOf` (src/cards/collections.ts) shows every card as **G-PR** (G era legal, not Original
  Era). 172 cards: 39 + 48 + 59 + 26. English pairs only from reviewed `PR_PAIRS` (import.ts; the
  scan's wrong candidates are listed in comments). Japanese-only cards: data/translations/unofficial.json
  (owner workbook names/texts where present, otherwise translated). Archived G era text for updated
  cards (Lost Age Dragon, Youki from the wiki: `NO_OFFICIAL_ARCHIVE`).
- **20 pending** (`PENDING` → collection **PR-PENDING**, in no format; scripts are `needsReview` with
  the reason): PR16 Gelato, Meer, Olyvia, Kullasina, Furyminute, Arc Saver Dragon, Gigil, Altered
  Dragon; PR17 Jeanne, Uscias, Mont Blanc, Messianic Lord Blaster, Brandt, Gearcat, Harri, Nightrose,
  Druis; PR18 Esteemed Champion, Poppins Pony, Bear Clock. Each needs an engine feature (see the
  reasons). Scripting one = add its abilities, remove it from `PENDING`, add a test.
- **Engine:** trigger `removed_for_g_assist`; `retired` + `byYou` / `causeFilter`; a `shuffle` step
  clears the frame's looked-at cards (`look` prompt). Importer/validator accept PR15–PR18 and
  "PR/0471 B" numbers. Cards with identical text to another card use a local `copy()` (not `sameAs`,
  which `cards:validate` keeps for reprints).
- **OU list v1.3:** + 66 workbook Yes cards now in the game (matched by **name**: the workbook's PR
  numbers are not always the Japanese ones, e.g. PR/651). 373 approved. Nina (PR15-0321) stays
  proposed (workbook: No for PR/321, Yes only for the reprint PR/716). 37 Yes cards still not in the
  game: 31 MB promos and a few G-RC01 cards not on the 2015–2018 lists (other products), plus
  workbook typos ("Arc Saver Dragron", "Tidal Assualt" = BT13-038, already legal).
- Known issue: Mulepton lets the opponent choose the open (RC) (KNOWN_ISSUES).

## ▶ HANDOVER 2026-11-30 — owner feedback (Dark Queen, Revelation, deck pile, 9K, search, OG pool)

Branch `fix/feedback-2026-11-30` (not merged, not published). From the owner's pasted brief, in
their priority order; each fix has regression tests:

| #   | Item                                    | Root cause / fix                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Dark Queen of Nightmareland blue screen | `attackPreview.ts` added `battle.booster`'s power after the booster left its circle; BT03-047/054/061 return themselves to the deck mid-battle → HIDDEN in the viewer's state → `registry.get('HIDDEN')` threw. Booster counts only while on `boosterCircle`. app/tests/darkQueenHidden.test.ts reproduces the exact error without the fix.                                                                                                                                                                                                                                                                                      |
| 2   | Circle Magus never shows the top card   | `look_top` only bound the cards. New choice kind `look` (one option 'ok', min 0 so it is not auto-answered): `end_frame` (now a choice task) calls `showLooked` when `__looked` cards are still on top of the master's deck and no prompt of the frame showed them (`ask` records `__shown`). AIs answer 'ok'. tests/abilities/lookShown.test.ts.                                                                                                                                                                                                                                                                                |
| 3   | Card sticking out under the deck        | Designed that way in v0.30 (`.deck-known.bottom`: picture 22px below, rotated). Now a BOTTOM tag inside the pile; `nameOf` guards unknown ids. app/tests/deckBottomTag.test.tsx.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 4   | 9K Grade 3 off in OG Expanded           | Picker allowed it (format !== 'g') but `nineKBonus` required `EARLY_BT01_BT17` and the panel only counted Original Era. Both use `originalRules` / both formats now. Tests in tests/abilities/houseRules.test.ts and app/tests/houseRules.test.tsx.                                                                                                                                                                                                                                                                                                                                                                              |
| 5   | OTT declaration search                  | prompts/CardSearch.tsx: `NameDeclarePrompt` (kind `name`) and `PickGrid` (8+ off-board options) with `useCardSearch`; filters engine options only. app/tests/cardSearch.test.tsx (real Stellar Magus declaration).                                                                                                                                                                                                                                                                                                                                                                                                               |
| 6   | OG Expanded pool                        | Workbook `Downloads/OG_Expanded_Era_Consolidated_Card_Pool.xlsx` (the brief's "Bushiroad Monthly and G PR" file is one of its two sources; the originals and their yellow highlights are not on this PC). OU list v1.2: 308 approved (all Yes / Auto Included cards in the game, checked by `ouBlockers`); G-FC02-028/029 refused (heart cards) → proposed. The 112 No + 64 unclassified rows reviewed individually: docs/ou/OG_Expanded_Review_2026-11-30.csv (owner recommendation, Claude assessment, final decision column empty, implementation status). Proposed/rejected entries carry the notes; held entries unchanged. |

**Waiting on the owner:** final decisions in the review CSV (Include: Aethonic [held], Paccgal,
Training Therapist; Needs Further Review: Anna [held], Alain, Cone Magus, Bernadette, Zinc, Fullsmile
Wyvern, Hellsgate Magician, Heavy Ironhammer Colossus; whether a Legion counts as "two cards on
(VC)" for G-FC02-028/029). **Not in the game:** 120 Yes cards (79 G-era PR, 31 MB, 10 G-RC01
originals) plus the KAD/CG01 exclusives: a card import batch (docs/ou/OG_Expanded_Included_Status_2026-11-30.csv).
Old seed replays that pass a Circle Magus-style look now have an extra `look` prompt.

## ▶ HANDOVER 2026-11-25 — v0.48.0-alpha published (owner feedback file)

**Published** (owner: "release it as 0.48 and update my pc and phone"): dev master 7510cb5 + tag,
public 53ca9a4 + tag, GitHub pre-release with zip, portable exe, signed update files (no deletions;
release/prev held 0.47's manifest) and APK; `dist:smoke` and `release:verify` passed. Installed
Windows copy updated by robocopy (art kept, app.asar hash matches); phone updated by `adb install
-r` over Wi-Fi debugging (mdns found 192.168.1.230). For the next release download 0.48's manifest
into release/prev first. Updater tests time out under load on this PC (not re-run on master).

From the Desktop file "Cardfight_Vanguard_Latest_Feedback_for_Claude_Code.docx" (7 items), all
reproduced and fixed with regression tests; nothing published:

| #   | Item                                                       | Root cause / fix                                                                                                                                                                                                                                                                      |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4   | G-era perfect guard lets the attack through                | Hard AI (`smartController.choose`) looked ahead on "Pay the cost?" and sometimes said no, or chose no unit for "up to one" (G-TD07 Water Juggler). A placed perfect guard now always pays and protects the attacked unit. tests/ai/perfectGuardCost.test.ts replays the scan's seeds. |
| 5   | Stride in Legion: G unit vanishes, VG can't attack         | Renderer (`Field.tsx`, `interaction.ts topUnit`, `attackPreview.ts`) showed/selected the legion over the G unit; engine set `attackerMate` to the (heart) mate. New `activeLegion(p)` (state/types.ts): null while strided. tests/rules/legionStride.test.ts.                         |
| 7   | Raging Rapt Dragon LB4 doesn't re-stride                   | Script used `placeHeart` after moving itself to the G zone (hearts already released → no-op). New `restrideCopy` (gShapes.ts) uses `stride_self` + stand + drive -1; G-CB05 Reit had the same bug. tests/cards/restrideLB4.test.ts.                                                   |
| 6   | G4 Gyze blank art                                          | `artUrl` (renderer) and `artPath.cjs` (vgart://) did not accept the `F` suffix; artUrl now uses manifest `imagePath`. The image was in the installed copy all along.                                                                                                                  |
| 1–3 | Final Turn placement, timing, rewards, Failed banner, aura | `finalTurnAction` separate from the bar (FinalTurnButton: red, 700 ms arming); start of main only (`mainActed`); `finalTurnFailed`, `finalTurnActive` (.ft-aura); `finalTurnFailed` match record → 0 EXP (D-042).                                                                     |

After publishing: GitHub's "Release build" workflow (tag push) failed in `dist:smoke`:
Expand-Archive broke on the runner ("Cannot find an overload for ExtractToDirectory"). The release
was unaffected (the workflow only drafts when no release exists). `scripts/release-smoke.mjs` now
unpacks with Windows' tar.exe (dev 11a4a86, public 5045dfd). The owner had all 12 leftover draft
releases (v0.27–v0.46, made by that workflow) deleted by id; 33 published releases remain.

Next: owner playtest of 0.48. Desktop handover: OneDrive Desktop "VanguardSim HANDOVER 2026-11-25
(v0.48 published).md".

## ▶ HANDOVER 2026-11-18 (later) — v0.47.0-alpha published

**Published** (owner: "work through everything and publish it", the Desktop file
"Cardfight_Simulator_Last_3_Claude_Code_Prompts (1).docx"): dev master eaa04ed + tag, public
5cf8165 + tag, GitHub pre-release with all files; full suite 4018/4018, `dist:smoke` and
`release:verify` passed. Installed Windows copy and the owner's phone updated to 0.47.

**The document's three groups:**

- Group 1 (Neon Gyze, Online Code): already done in 0.46.
- Race: deck builder card details now show RACE (battle Card Details had it; all races translate).
- Revelation: `look_top` records `__looked`; a `may` question asked of its master carries those
  cards as `shown` (hidden from the opponent, view.ts); the yes/no prompt draws them, tap = details.
- Grade 2 guards: not reproduced. Engine allows grade ≤ vanguard grade (CR 8.5.2.1.1.2) in both
  eras; tests in tests/rules/guardGrades.test.ts. Ask the owner for a screenshot if seen again.
- Lady Healer (and G-TD13/14 -002): [G Guardian] now detected on any line (src/cards/load.ts).
- Dominate: CR 9.4 (guardians outside the battle phase → drop) ran during main-phase effect battles,
  so every guardian vanished at once; now skipped while `state.battle` exists (UNRESOLVED_RULINGS
  G-BT11 notes).

Also in 0.47: portrait polish, Settings → Placement ghost. For the next release download 0.47's
manifest into release/prev first.

## ▶ HANDOVER 2026-11-18 — v0.46.0-alpha published

**Published** (owner: "do 1 then 2"): dev master e8cbdba (tag v0.46.0-alpha; branches fix/neon-gyze →
engine/gaps → android/portrait fast-forwarded), public 25d9ffd + tag, GitHub pre-release with zip,
portable exe, signed update files and APK. `dist:smoke` and `release:verify` passed. Installed
Windows copy updated in place (robocopy, art kept). Phone: update in the app (Wi-Fi adb dropped).
For the next release download 0.46's manifest into release/prev first.

**In 0.46:** Neon Gyze fix; card movement after fight-club.dev + placement ghost; Online Code
diagnosis (PeerJS relays dead) + connection report; Cloudflare TURN relay built but OFF until the
owner's setup (relay/README.md, app/main/relay.json); 13 engine gaps (all G-EB02 scripted); Android
portrait battles (docs/android/PORTRAIT_PLAN.md); deck builder format dropdown.

**Card art:** the installed copy had no art after G-BT10 (download never re-run). Downloaded 1,677
images with the Artwork Manager's service (34 sets) and pushed them to the phone (`artwork:phone
--only …`). The stored English S3 image addresses are dead (404); the downloader falls back to the
Japanese image path, which works.

**Next:** (2) portrait polish: top cutout strip, empty space around the board, card motion and
ability callout on a device. Then Touken Ranbu, PR cards/Special Half Decks, Final Turn animation,
AI. Waiting on the owner: the OG Expanded workbook, the Cloudflare setup.

## ▶ HANDOVER 2026-11-16 — v0.45.0-alpha published; G boosters done

The owner asked to keep adding the remaining sets, then (evening) to finish what the helper
session could, publish and shut the PC down. A helper Claude session worked in its own worktrees
from `docs/HELPER_QUEUE.md` (sets2 worktree, untracked; read it for its notes).

**Published:** v0.45.0-alpha — dev master 7826efe (tag v0.45.0-alpha; `sets/g-era-rest`
fast-forwarded into it), public 14e727f + tag, GitHub pre-release with zip, portable exe, signed
update files and APK. `dist:smoke` and `release:verify` passed ("can be installed from inside the
game"). Full suite: 3958/3960 with the two load-sensitive updater tests timing out (both pass when
run alone). The installed Windows copy was updated in place (art kept); the phone can update in
the app.

**Done (all on `sets/g-era-rest`, fast-forwarded into master for the release):**

| Set                            | By     | Notes                                                                                  |
| ------------------------------ | ------ | -------------------------------------------------------------------------------------- |
| G-CB02, G-CB03, G-CB04, G-CB07 | main   | wave; harmony/Raindear trigger grade; time-leap calls; Chouchou, Sandy heal substitute |
| G-CB05, G-CB06                 | helper | merged a312bf3, d55ba97                                                                |
| G-CHB01, G-CHB02, G-CHB03      | main   | brave/bloom; oracle/burst/success; magia/hollow                                        |
| G-EB01, G-EB02                 | helper | merged add6c21, 04efa23                                                                |
| G-EB03                         | main   | Stark attacks three times without resting                                              |
| validator reprint fix          | helper | merged e28412f                                                                         |

Engine pieces added: `byTimeLeap` on placed triggers, `put_into_bind` `fromDrop`,
`drive_trigger_this_turn`, `copy_abilities onlyAuto`, `stride_self` with a target,
`heal_for_g_guardian`, restrictions `cannot_be_put_into_deck`, `no_retire_when_hit`,
`cannot_be_put_into_soul`, step `become_successful`, permission `attack_three_times_standing`,
`put_into_drop` from `hand`, trigger `power_increased` (helper). Importer: product names with a
leading space, `nnn B` art printings. Each set has a "notes" table in UNRESOLVED_RULINGS.

**Still to do, in order:**

1. Engine gaps (HELPER_QUEUE Task 6 and the "not modelled" rows in UNRESOLVED_RULINGS): G-CB05
   Shizuku granted deck grade; G-CB06 Glendios self-damage, Zakuelad stride lock; G-CHB01 Smart
   Fender grade +1 on (RC); G-CB07 Aqua "up to six"; G-EB02 Silk Sleeper, Trickle British, Rachele,
   Gredora line 1, Rozeeta line 2; G-EB03 Gaoield free stride, Grandgallop normal-call ban, Vela
   Junior's column intercept ban.
2. Touken Ranbu (G-TB01/02, G-TTD01, G-THD01/02; a separate title, check its rules first) and
   G-RC01/02 (find out whether English-only).
3. Prompt pack: Android portrait mode (2D), Final Turn animation (3.2), monthly PR cards and
   Special Half Decks (3.5).
4. The owner's new Desktop file "Cardfight_Simulator_New_Issues_and_Expanded_Era_Update (1).docx"
   — NOT started: read it first and plan with the owner.

Release notes for the next version: download 0.45's manifest into release/prev first
(`gh release download v0.45.0-alpha -p manifest.json -D release/prev`).

## ▶ HANDOVER 2026-11-15 (unattended evening session) — v0.44.0-alpha published

The owner asked to finish as much as possible, publish everything near the end, write a handover
and shut the PC down; before leaving they chose: **0.44.0-alpha with Windows + Android**, **card
sets before Android portrait mode**, and **keep** the Negromarl (VC)+(RC) and OG-assist "no card
one grade higher" details as built.

**Published:** dev master 91f41d0 (tag v0.44.0-alpha; `sets/g-era-rest` fast-forwarded into it),
public 2a8ea84 + tag, GitHub pre-release with zip, portable exe, signed update files and APK;
`dist:smoke` and `release:verify` passed ("can be installed from inside the game"). release/prev in
the **sets2 worktree** holds 0.43's manifest; for the next release download 0.44's
(`gh release download v0.44.0-alpha -p manifest.json -D release/prev`). The installed Windows copy
was updated in place (card art kept). The phone was not updated from the PC: it can update in the app.
Full suite before release: 3884/3884, typecheck/lint/format clean.

**Done in 0.44 (this session and the previous night):**

| Area                   | What                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sets                   | G-BT14, G-FTD01, G-FC03, G-FC04, G-CMB01 (night of 11-14); **G-DG01** (JP-only, unofficial English), **G-TCB01**, **G-TCB02**, **G-CB01** (11-15)                                                                                                                                                                                                                                                                |
| Engine                 | `engorgeRetired` (units retired by a unit's engorge this turn); **Success n** (`ce: 'success'`, checked at check timing in `game/ruleActions.ts`, `successful` filter, `becomes_successful`); **Dark Device** (condition: no standing opponent unit in the column); `forbidRCCalls` (Obtirandus, `PlayerState.noRCCallsThrough`); **Harmony** (`ab.harmonyKeyword`, `inHarmony`, `becomes_harmony`)              |
| Prompt pack 2026-11-15 | 2A High Flame free stride, 2B/2C Legion layout + LEGION chip, 3.1 Break Ride + LB enabler, 3.2 Final Turn once a game, 3.3 Negromarl rule, 3.4 PR14 GB cards → G-PR, 3.6 lock prompts name card/unit, 3.7 ready-built deck List + "Copy to my decks", 3.8 art at 350×511 (investigation in the tracker), 3.9 hit shake, 3.10/4 Guardian Circle, 5 OG-assist rule. Tracker: docs/design/PROMPT_PACK_2026-11-15.md |
| Data                   | English for G-TCB01/02 and G-CB01 cards with no official page from archived card-wiki pages (`tools/cardgen/wiki_english.py`, scripts/cards/wiki-english.json); G-CB01's six "Duo" cards and all of G-DG01 in data/translations/unofficial.json                                                                                                                                                                  |

**Still to do, in order:**

1. **Remaining G products:** G-CB02 to G-CB07, G-CHB01 to G-CHB03, G-EB01 to G-EB03, Touken Ranbu
   (G-TB01/02, G-TTD01, G-THD01/02: a separate title, check its rules first); G-RC01/02 (not in the
   JP list: find out whether English-only). Per set: `npm run cards:import -- <SET>`; for cards with
   no English, `python tools/cardgen/wiki_english.py . <SET> "<wiki set page>"` (archived page names
   for G-CB02–07 are listed in docs/design/PROMPT_PACK_2026-11-15.md → "Wiki pages"), re-import,
   else unofficial.json; `npm run cards:reprints -- <SET>` and `python tools/cardgen/newtexts.py . <SET>`;
   write src/cards/<SET>.ts, register in src/cards/index.ts + `G_SETS` (src/engine/rules/format.ts),
   bump CARD_DATA_VERSION, tests/cards/<SET>.test.ts, prettier the new data files, CHANGELOG and
   UNRESOLVED_RULINGS notes. Keyword check first: grep src/engine for the set's new keywords.
2. **Prompt pack 2D: Android portrait mode** (a real portrait layout, not a rotation;
   AndroidManifest has `sensorLandscape`). Big job: plan it before building.
3. **Prompt pack 3.2:** the Final Turn animation (Psyqualia-style) needs a proposal + screenshots.
4. **Prompt pack 3.5:** monthly PR cards and Special Half Decks still missing.
5. Gaps listed in UNRESOLVED_RULINGS "G-TCB01/G-TCB02/G-CB01 notes" (e.g. "cannot be chosen by
   your card effects", Leyte's normal-call limit, Waspy Tail's row).
6. The validator reports "not the same card" for Japanese-only reprints (it compares a Japanese name
   with an English one): known noise since G-FTD01, worth fixing in scripts/cards/validate.ts.

## ▶ HANDOVER 2026-11-14 (night, unattended session) — G-BT14 done, G-FTD01/G-FC03/G-FC04 added

The owner asked for an unattended session: "finish everything on the list and all the sets that are
left (TDs, G-FC, special/character sets, clan/technical/character/extra boosters, comic and revival
collections, collaboration/title boosters), then hand over and shut down". Nothing was published.

**Branches (worktree VanguardSim-sets2, master NOT updated — fast-forward it from the main checkout):**

- Final check on `sets/g-era-rest`: typecheck, lint, format clean; **3816/3816 tests** (207 files).
- `sets/g-bt14` → f7d5e6e "G-BT14 complete" (full suite 3794/3794 at that commit).
- `sets/g-era-rest` (from f7d5e6e): 3b98bc8 G-FTD01, bb26d3f G-FC03, f2c5c78 G-FC04, 95cd409
  data formatting, db238e7 G-CMB01, then an importer race fix and this handover. To merge: in the main checkout run
  `git merge --ff-only sets/g-era-rest` (it contains sets/g-bt14).

**Done this session**

- G-BT14 finished: Nubatama, Dark Irregulars, Gear Chronicle, Ultima, Dust, Bikkun, Neon Gyze/Gyze.
  New engine pieces: `call` `byOwner` (opponent calls to their own field), `lose` `{autos}`/`{all}`,
  `copy_abilities` (Gastille), `g_face_down` cost + extra-turn stride (Chronovisor Heritage),
  `stride_drop_bind_cost` (Chronojet Dragon Z, shown through `ritualCost.bind`), `trigger_all_units`
  (Ultima), `power_to` `stat: 'grade'` (Dust), `vanguard_attacks` condition (Bikkun), the `gyze`
  continuous effect family + `cannot_be_attacked` restriction (Neon Gyze → Gyze flips the card's
  definition to G-BT14-001F). Gyze needs five different Zeroth Dragons in bind: only four exist so
  far (G-BT13-001/002, G-BT14-002/003), so it is not reachable until later sets add more.
- G-FTD01 "Knight of the Sun" (Japanese-only, unofficial English for 14 cards; reprints use sameAs).
  Its deck list counts are not verified, so it is not a preconstructed deck.
- G-FC03 (51 G units). Engine: `stride_self` (Sebreeze).
- G-FC04 (75 cards). Engine: `extra_phases` (Beyond Order Dragon), `g_guardian_discarded.called`,
  `gGuardian` card filter.
- G-CMB01 "Vanguard & Deletor" (45 cards; five Japanese-only Deletors in unofficial English;
  Larousse's lost "<High Beast>" repaired in EN_TEXT_FIXES).
- Importer: English races drop a Japanese note in full-width brackets ("Gear Dragon（人型）").
- Rulings: UNRESOLVED_RULINGS "G-BT14 notes", "G-FC03 notes", "G-FC04 notes", "G-CMB01 notes" (approximations listed
  there: e.g. Tyrantis's continuous [AUTO] loss, Mandala Ryuou's granted shadowstitch, Ellise's
  move-to-(RC) grant are not modelled).

**Still to do (the owner's list), in this order**

1. G-DG01 (Daigo special set), G-TCB01–02, G-CB01–07, G-CHB01–03,
   G-EB01–03, and the Touken Ranbu products G-TB01, G-TB02, G-TTD01, G-THD01/02. Import with
   `npm run cards:import -- <SET>`; Japanese-only cards need unofficial English
   (data/translations/unofficial.json); write src/cards/<SET>.ts, register in src/cards/index.ts
   and `G_SETS` (src/engine/rules/format.ts), bump CARD_DATA_VERSION, add tests/cards/<SET>.test.ts
   ("every card scripted" + AI play-outs). Newly imported data/cards/*.json must be run through
   prettier (format:check fails otherwise). Helper scripts used this session (recreate in %TEMP%):
   a JP-name reprint matcher and a text dumper over data/cards/<SET>.json.
2. "Revival Collection" (G-RC01/02) is not in the Japanese card list (checked the JP API products):
   find out whether it was an English-only product before importing.
3. Touken Ranbu is a separate title with its own rules: check the rules before scripting.
4. Then: full `npm run check`, CHANGELOG, merge to master, publish only when the owner asks.

## ▶ PAUSED 2026-11-14 (evening) — G-BT14 Genesis scripted; pick up with Nubatama

Owner asked to put G-BT14 on hold and hand over. Branch `sets/g-bt14` (worktree VanguardSim-sets2),
WIP commit "G-BT14: Genesis scripted (WIP)". Not merged, not in `G_SETS`.

- **Done this session:** all 20 Genesis cards in src/cards/G-BT14.ts (009, 019–021, 035–040, 064–072,
  074), with helpers `differentGrades`, `driveFor`, `fodder`, `restedByRevelation`; `revelation`
  imported from G-BT11. Engine: `may` step got an optional `else` branch + builder `ab.either`
  ("draw a card or [Counter-Charge 1]", Muspell). New tests/cards/G-BT14.test.ts: Muspell, Eir,
  Inanna — 3/3 pass. Typecheck clean. **Full suite, lint and format NOT run yet.**
- **Rulings to log** in UNRESOLVED_RULINGS "G-BT14 notes": "rested by the revelation ability of your
  other unit" = rested by any effect of your other cards (068, 072); Expel Angel's "different card
  names" among the three is not checked (069); Ningal's "put into your soul due to card effects" uses
  the `darkness` condition (037); reveal costs reveal every matching hand card (existing behaviour).
- **Next, in order:** Nubatama (010, 011, 041, 042, 075–082; Rinne = opponent calls two from hand
  then dominate), Dark Irregulars (012, 013, 024, 025, 043–046, 083–089, 091, 092; Gastille copies
  abilities), Gear Chronicle (005 extra turn, 014, 047–051, 093–099), 002/003/100, Neon Gyze/Gyze
  (001/001F) last. Remaining card texts: run a throwaway dump of data/cards/G-BT14.json + unofficial.json
  for ids not yet in G-BT14.ts. Then G_SETS + CARD_DATA_VERSION, "every card scripted" test, AI deck
  play-outs, `npm run check`, CHANGELOG, merge to master. Publish only when the owner asks.

## ▶ In progress: G-BT14 "Divine Dragon Apocrypha" (branch `sets/g-bt14`, worktree VanguardSim-sets2)

Owner: "lets add in 14 for now". Data committed (17cd12e): 101 records = 100 cards + **G-BT14-001F**,
the other face of Neon Gyze (importer: numbers like "G-BT14/001「…面」" become <nnn>F). English:
archive 106 printings, wiki 6, unofficial 5 (001 Neon Gyze, 065, 083, 088, 095). Texts dump: run a
throwaway tsx over data/cards/G-BT14.json + unofficial.json.
**To do, in order:** (1) EN_TEXT_FIXES for lost race names (" " gaps: <Zeroth Dragon> in 001F,
<Zodiac Time Beast> in 005, 014, 048, 049, 050, 094, 097, 098, 099 — check the JP text); (2) keep
001F out of decks (it is not a deck card); (3) script clans: Royal Paladin brave (Altmile), Shadow
Paladin ritual (Luard; Dragfall's reduced Counter-Blast stride cost), Genesis Regalia/revelation,
Nubatama dominate (Rinne: opponent calls two from hand), Dark Irregulars darkness (Gastille copies
abilities), Gear Chronicle Pulsar/bind zone (Chronovisor Heritage: extra turn, stride at main),
heals (g_guardian_discarded), Ultima/Dust (Ultimate Stride exists; Dust: lose abilities,
grade/power 1; Ultima: triggers choose all units), Bikkun; (4) Neon Gyze/Gyze subsystem last
(Neon Gyze to G zone when ridden, trigger power → bind Zeroth Dragon, Gyze ultimate stride with 5
different Zeroth Dragons in bind, Gyze face). Then G_SETS, tests, full suite, merge to master.
**Progress (paused 2026-11-13 at the owner's request):** done (1) text fixes (a301ac9), (2) 001F not a
deck card (a301ac9; artwork imagePath knows the F suffix), engine for Fides/Gyoonmy/Dragfall
(b07c3f3), heals + Royal Paladin + Shadow Paladin scripted (4a7bdbd), deck_grade alsoDrop,
look_bottom step, G-BT11 `revelation` exported for reuse. **Next:** Genesis (009, 019–021, 035–040,
064–072, 074; use `revelation` from G-BT11, soul_charge `as` for Inanna, look_bottom for
Ereshkigal, rests byYourEffect+otherCause for "rested by revelation"), then Nubatama, Dark
Irregulars, Gear Chronicle, 002/003/100, Neon Gyze/Gyze; then G_SETS, tests, merge. G-BT14 is
registered in index.ts but NOT in G_SETS (not playable yet).

## ▶ Published v0.43.0-alpha (2026-11-14)

Dev master 935348a (tag v0.43.0-alpha), public 8d770ac + tag, GitHub pre-release with zip, portable
exe, signed update files and APK; dist:smoke and `release:verify` passed. release/prev holds 0.43's manifest for the next release. Installed copy updated in place (robocopy, art
kept). Phone not updated from the PC (no adb in that session): it can update in the app.
Contents: G-BT13, stronger card effects, and the guard hint (96eef7d): the user's "Grade 2 cannot
guard" report was audited; the engine was already right (grade ≤ vanguard, CR 8.5.2.1.1.2), so only
regression tests and a hint toast (`guardRefusal` in app/renderer/game/guardStaging.ts) were added.
Possible follow-up: the Hard AI caps guard pieces at 10 without sorting by cost first
(smartController `pieces.slice(0, 10)`). **Next:** G-BT14 on `sets/g-bt14` (worktree
VanguardSim-sets2, in progress, not merged).

## ▶ G-BT13 done (2026-11-13, late) — merged to master, not published

G-BT13 "Ultimate Stride" fully scripted (110 cards), in G_SETS, CARD_DATA_VERSION g-bt13-1.0.0,
commits 8eaf30a…ad64268, fast-forwarded into master. 3781/3781 tests, typecheck/lint/format clean.
Card effects (stronger) are on master too. CHANGELOG "Unreleased" lists both. New engine pieces:
g_guardian_discarded trigger, wasCharging, notGrade/mine filters, discard cost by grade total,
free stride limited by name, Counter-Blast stride cost (strideCbCost), damage_to_drop_this_turn,
fix_power, Ultimate Stride (isUltimate, ultimateDiscard, discardFor in the stride offer).
Rulings: UNRESOLVED_RULINGS "G-BT13 notes".
**Next (owner):** more sets — G-BT14 onward and other G products; publish when the owner asks.

## ▶ Published v0.42.0-alpha (2026-11-13, evening)

Dev master 5755890 (tag v0.42.0-alpha), public a592e89 + tag, GitHub pre-release with the zip,
portable exe, signed update files and APK; `release:verify` OK; release/prev holds 0.42's manifest.
Contents: UI kit (approved; six themes), G-BT12, G-TD09–15, G-LD01–03, G-BT01 OG Expanded playtest.
The "Release build" workflow may leave a draft release on GitHub: it can be deleted.
**Owner's next queue:** stronger card effects (branch `polish/card-motion`, screenshots for
approval), then more sets (G-BT13 onward).

## ▶ Status 2026-11-13, late (branch `sets/g-bt12`)

- Items 1–3 below are **done**: full verification green; G-TD09–G-TD15 scripted (43aeaa2); Legend
  Decks G-LD01–G-LD03 scripted (2cffd8b, 3743/3743 tests at that commit).
- Item 4 **started** (ffbba05): OU list v1.1 (42 approved, 7 `held`), four playtest decks in a
  "G-BT01 PLAYTEST" section of Original Era — Expanded, `npm run og:playtest`, notes in
  docs/playtest/GBT01_OG_EXPANDED.md. 3756/3756 tests at ffbba05. **Owner decision pending:** Gear
  Chronicle cannot make a legal 50-card deck from its seven approved cards. Hard AI metrics and the
  held-sentinel run are in (77e0fed); the owner said to leave the playtest there.
- Item 5 **showcase built, awaiting approval**: UI kit (Radix UI + Lucide + own CSS tokens) in
  app/renderer/ui/kit/, showcase in Settings → "UI Showcase (preview)", docs/design/UI_COMPONENT_SYSTEM.md
  (audit, choices, questions). No game control replaced yet. 3762/3762 tests.

## ▶ USER'S WORK QUEUE (2026-11-13, evening) — do in this order, easiest first, one at a time

The user: "note everything down and start with the easiest thing and then once that's done move on to
the next … any questions please ask". **Publish nothing until all the card work is in** ("lets wait
until we get all the other cards then we will publish everything").

1. **Verify:** rerun the FULL suite + typecheck + lint + format on `sets/g-bt12` after the last fixes
   and record the exact totals (the user's brief asks for this explicitly).
2. **G-TD09–G-TD15** (user approved archive fetching 2026-11-13): fetch only the seven archived wiki
   pages listed below, cache them under data/raw/ (git-ignored) with original URL, archived URL,
   capture timestamp, retrieval date and SHA-256; add the counts to `PRODUCT_LISTS` in
   scripts/cards/import.ts; import each set (English text also comes from the Archive); script the new
   cards; add the decks as official preconstructed decks. A list that cannot be fully verified is
   PARTIAL / NOT SELECTABLE. Never guess counts or text. TD15 (Classic, Japanese only) is not in scope.
3. **Legend Decks:** enumerate the G-era Legend Deck products (G-LD01–G-LD03), show the list, import
   the missing ones the same way.
4. **G-BT01 "OG Expanded" playtest** (Desktop: `Vanguard_OG_Expanded_GBT01_Playtest_and_Claude_Code_Prompt.docx`
   and `Vanguard_GBT01_Playtest_and_Official_Trial_Legend_Decks_Claude_Code_Prompt.docx`): 42 G-BT01
   cards marked Yes (list in the first docx; the workbook "OG expanded list G-Booster.xlsx" itself is
   not on this PC), 7 marked No kept out (the five CC sentinels, Aethonic, Perdition Dancer Anna).
   Classic stays untouched. The existing **Original Era — Expanded** format with the OU list
   (src/engine/rules/format.ts `originalExpandedFormat`, data/ou/ou-list.json,
   docs/design/OU_CANDIDATES.md) is the equivalent of the brief's `og_expanded_gbt01_test`: asked the
   user whether to use it. Then: one validated playtest deck per clan (Gear Chronicle, Royal Paladin,
   Oracle Think Tank, Kagero, Nova Grappler) in a "G-BT01 Playtest" category with provenance and a
   strategy line; AI-vs-AI metrics; no rebalancing without asking.
5. **UI component system** (user's pasted brief, 2026-11-13): audit first (React/Electron deps, CSS
   architecture, every dropdown/button/tab/selector/switch/slider/dialog, duplicates, phone layouts),
   then choose libraries (shadcn/ui, Radix or Base UI, React Aria, Motion, Lucide: no competing
   libraries; no Tailwind just for shadcn without weighing it), design tokens (deep navy/charcoal,
   electric blue/cyan, metallic borders, restrained glow), and **first a UI Component Showcase screen**
   in the simulator with every variant, for the user to approve the look **before** any control in the
   game is replaced. Then integrate in the brief's order (main menu, deck builder, deck selection,
   match settings, collection, card search, settings, profiles, online). Never change rules, save data
   or event handlers. Deliverables: library, tokens, docs per component, changed files, test results.
6. **Card-effects polish** (on hold): branch `polish/card-motion` 4141fe0, docs/design/CARD_MOTION_POLISH.md.
7. **Publish** everything as one release when the card work is done.

## ▶ Pick up here (2026-11-13, evening) — G-BT12 complete on `sets/g-bt12`; next G trial decks, then Legend Decks

Worktree `source\VanguardSim-sets2`, branch **`sets/g-bt12`** (from master 0832a96). Not merged,
not released. **G-BT12 is fully scripted** (one commit per clan), in `G_SETS`,
`CARD_DATA_VERSION` = `g-bt12-1.0.0`, CHANGELOG "Unreleased". Rulings: UNRESOLVED_RULINGS
"G-BT12 notes". Data: seven English texts repaired (scripts/cards/import.ts `EN_TEXT_FIXES`, kept by
re-imports), two unofficial translations (G-BT12-043 Adad-apla, G-BT12-097 Ritel Benefit Dragon).

- Engine added: `chosen_by_opponent` + CHOSEN event, `battle_also`, `notSameGradeAsBound`,
  `dominate_attack` `vanguards` / `all_rear_guards`, `bound_to_hand` (afterimage), `power_to`,
  `reveal_until`, `deck_grade` `generationBreak` / `vanguardMinGrade`, `stride_retire_cost` (Blue
  Espada; STRIDE `retireCost`, stride prompt), G guardians obey `forbid_guard`, `put_into_bind`
  `notFromDeck`, `also_named_as` copies every selected name, `put_into_gzone` `from: 'GC'`,
  `chosen_five_times`, DECK_SHUFFLED `by` + `opponent_shuffles`.
- **User's queue (2026-11-13):** (1) the G trial decks G-TD09–G-TD15 ("add in the G TD"). Their
  deck lists come from archived Cardfight wiki pages. Found: G-TD09 True_Zodiac_Time_Beasts
  oldid=2177482 @20170917104132; G-TD10 Ritual_of_Dragon_Sorcery oldid=2179540 @20170917082943 (read:
  001–018 = 2,4,2,2,2,4,2,2,4,3,4,4,1,4,2,4,4,2 = 52); G-TD11 Divine_Knight_of_Heavenly_Decree
  oldid=2243934 @20170918105350; G-TD12 Flower_Princess_of_Abundant_Blooming oldid=2320593
  @20170919071407; G-TD13 Evil_Eye_Sovereign @20170525094542; G-TD14 Debut_of_the_Divas
  oldid=2327715 @20170620081256; G-TD15 Messiah_Dragon_of_Rebirth @20170822053721. **Fetching
  web.archive.org was refused by the permission system** (WebFetch cannot reach it; a curl script
  was blocked): the user must allow it or paste the lists. TD15 (Classic, Japanese only) was not
  requested. (2) Then the Legend Decks ("look into adding the legend decks once you have finished
  with the current ones").
- The card-effects polish is on hold on branch `polish/card-motion` (4141fe0) in the main tree.

## ▶ Pick up here (2026-11-13, later afternoon) — v0.41.0-alpha published; next: animation polish proposal

**Released:** v0.41.0-alpha (dev tag at 0aac8ea on master; public mirror 347d61c pushed with the
tag; GitHub pre-release with zip, portable exe, signed update files and the APK; dist:smoke and
release:verify passed; release/prev holds 0.41's manifest). Contents: G-BT11 and the two-race fix.
Next: the user asked for game polish (draw and placement animations, find assets): proposal in
docs/design/CARD_MOTION_POLISH.md, waiting for the user's approval. Then G-BT12.

## ▶ Pick up here (2026-11-13, afternoon) — G-BT11 complete on `sets/g-bt11`; next G-BT12

Worktree `source\VanguardSim-sets2`, branch **`sets/g-bt11`** (from master f8df856). Not merged,
not released. **G-BT11 is fully scripted** (104 cards, one commit per clan) and is in `G_SETS`;
`CARD_DATA_VERSION` = `g-bt11-1.0.0`; CHANGELOG "Unreleased" lists it. Rulings: UNRESOLVED_RULINGS
"G-BT11 notes".

- Engine added on this branch: Dominate (CR 1.48.1 10.35: `dominate_attack`, `dominate_to_guardian`,
  `effect_attack` battles, guard commands `unshift`, `runTasks` stops at the guard step), `open_rc`,
  placed `byYourCard`, stands `byEffect`, `attack_not_hit`, `soul_charge` `as`, `stride_grade`
  `soulWithAbility`, `stride_soul_cost` (Amaruda; STRIDE legal action `soulCost`, stride prompt and
  AIs), `vanguard_copies_opponent` (Tenrei), `must_be_chosen` (Connell), `nameIncludes` /
  `heart_named` / `race` lists, zone filter `circle`.
- **Bug fix that also affects released sets:** race filters compared the whole race string, so the
  G-BT09 <Zodiac Time Beast> abilities never matched ("Gear Beast/Zodiac Time Beast"). `hasRace`
  in evaluate.ts splits on "/".
- Not tested yet: Tenrei's name copy (needs a "Shiranui" vanguard: G-BT12-002), Mystery-freeze's
  guard lock. The stride prompt's soul option was not looked at in the app.
- **Next:** merge `sets/g-bt11` into master (fast-forward from f8df856 unless master moved), release
  0.41.0-alpha with G-BT11, then G-BT12 (G-BT12-045 = `{ sameAs: 'G-FC02-024' }`; add a Tenrei test
  with Shiranui "Mukuro").

## ▶ Pick up here (2026-11-13, morning) — v0.40.0-alpha published; next: Dominate (G-BT11)

**Released:** v0.40.0-alpha (dev tag at f5585b9 on master; public mirror 3307a1c pushed with the tag;
GitHub pre-release with the zip, portable exe, signed update files and the APK). Full suite 3653
green, `dist:smoke` passed, `release:verify` passed, ui:shots checked (DECK tile clear of DROP and
G ZONE). `release/prev/manifest.json` now holds 0.40's manifest for the next release.
The interrupted build had left a truncated 86 MB zip: always compare sizes with the last release.
The public mirror's `git add` hit the permission glitch once; a retry worked.

Not yet checked by a human: the APK on the Pixel (install or update in the app), the draw animation.
Old drafts on GitHub (0.38, 0.39 duplicates from the Actions workflow) can be deleted.
Next: finish Dominate on `wip/dominate` (7fbb506), then script G-BT11.

## ▶ Pick up here (2026-11-12, later) — G Era AI audit: two AI fixes on `ai/g-era`, ready to merge

The user asked for a G Era audit of the Hard AI, then: "everything you have found so far that is worth
adding i would add and do a hand over so the other session can update the game". Branch **`ai/g-era`**
(worktree `source\VanguardSim-ai`, node_modules is a junction: remove it with `cmd /c rmdir`, never
rm -rf), rebased onto master 12d42f9; merge it (fast-forward) and release as 0.40.0-alpha.

- Already in v0.39.0-alpha: the engine fix "G guardians were offered for [Stride]" (563ac26).
- **On now** (`SMART_DEFAULTS`; off in `SMART_V29`): `alwaysGAssist` (the lookahead declined G Assist or
  took nothing, staying a grade behind) and `valueStrideDiscard` (`src/ai/strideDiscard.ts`: the stride
  cost could throw away a perfect guard or heal). Plainly wrong plays, switched on without a long
  benchmark; see docs/ai/AI_AUDIT_AND_PLAN.md **4c** (a short paired check is recorded there if it ran).
- Tools: `ai:watch --g [--explain] [--trial]`, `ai:bench --g`, `scripts/g-audit-decks.ts`.
- Checked, not a problem: unused G unit [ACT]s (their conditions are not met in the playout).
- Open: rear-guard attacks, guards on stopped attacks, the one-turn lookahead (stage 6 search; AI off
  the UI thread first). Keep benchmarks to one process while builds run (memory).

## ▶ Pick up here (2026-11-13) — v0.40.0-alpha built but NOT published (session cut off)

Master 0a562ab = "Release 0.40.0-alpha" commit (version bumped, CHANGELOG dated, RELEASING.md line).
Contents: Hard AI G Era fixes (merge ebd72bb of `ai/g-era`), the draw animation and bigger deck pile
(user's request), animated numbers polish. Full suite was green at ebd72bb (3652 tests); the draw /
deck change passed motion, battleRow and tableView tests; the build chain
(typecheck + lint + format + dist:win + dist:android --release + ui:shots 12) was started and its log
is in the session scratchpad only, so **check `release/` for `VanguardSim-0.40.0-alpha-*` files**.

**To publish 0.40 (user approved "publish 0.40 once the tests pass"):**

1. `npm run check` (or at least `npx vitest run --maxWorkers=2`) on 0a562ab.
2. If `release/VanguardSim-0.40.0-alpha-win-x64.zip`, `-portable.exe` and
   `release/android/VanguardSim-0.40.0-alpha-android.apk` are missing or older than 0a562ab:
   `npm run dist:win && npm run dist:android -- --release`.
3. Look at `bench-results/ui-shots/*battle*.png`: the DECK tile (bottom right of my piles) must not
   overlap DROP (left) or G ZONE (above).
4. `npm run dist:smoke`; `npm run release:manifest -- --previous release/prev/manifest.json`
   (release/prev already holds 0.39's manifest).
5. `git tag v0.40.0-alpha`; mirror into `..\VanguardSim-public` (git rm -rq ., git -C ..\VanguardSim
   archive --format=tar HEAD | tar -x, git add -A, commit, tag, push with
   `-c credential.helper= -c "credential.helper=!gh auth git-credential"`).
6. `gh release create v0.40.0-alpha --prerelease --title "Vanguard Sim v0.40.0-alpha" --notes-file <notes>`
   with the six files; the notes draft text is in the Desktop handover
   "VanguardSim HANDOVER 2026-11-13 (v0.39-0.40, controller, numbers).md" section headings and
   CHANGELOG 0.40.0-alpha. Then `npm run release:verify 0.40.0-alpha`.

Handover: OneDrive Desktop "VanguardSim HANDOVER 2026-11-13 (v0.39-0.40, controller, numbers).md".

## ▶ Pick up here (2026-11-12, night) — v0.39.0-alpha published

**Released:** v0.39.0-alpha (dev tag at 12d42f9 on master; public mirror c189223 pushed with the tag;
GitHub pre-release with the zip, portable exe, signed update files and the APK; `dist:smoke` and
`release:verify` passed). Contents: G zone viewer fix, Blaster Blade Seeker art fix, **controller
support on Windows** (docs/CONTROLLER.md), **animated numbers** (NumberFlow, `ui/Num.tsx`,
docs/design/NUMBERFLOW_AUDIT.md §7), the five polish items, the card-sets session's G-BT10 /
G-FC01 / G-FC02 (merge 04de148), and the stride fix 563ac26 (cherry-picked from `ai/g-era`
4a75214: that branch must be rebased onto master before merging).

**Not yet checked by a human:** a real controller on Windows (home screen, a CPU game, the Deck
Builder, Settings → Controller rebinding), the rolling digits by eye on Windows and the phone, the
APK on the Pixel (adb was not reachable from this session: install
`release/android/VanguardSim-0.39.0-alpha-android.apk` or update from inside the app). The phone
still has the old Blaster Blade Seeker stand-in until Settings → Download card art runs for BT16.

**Other sessions:** `ai/g-era` (worktree `..\VanguardSim-ai`): Hard AI G-era audit, for 0.40.
`sets/g-bt10` is merged; G-BT11/G-BT12 data imported but not scripted; `wip/dominate` untested.

**Next ideas:** controller on Android (native key-event plugin, see CONTROLLER_SEEKER_GZONE_AUDIT.md),
NumberFlow on the hand shield tags if wanted, G-BT11 (Dominate) scripting.

## ▶ Pick up here (2026-11-12) — G zone, Blaster Blade Seeker, controller done; NumberFlow awaits approval

Done on master (unreleased, next version 0.39.0-alpha; full suite 3552 green, `npm run check` clean
apart from the known intermittent updater-build lock):

- 19305d0 **G zone viewer**: your own G zone shows every G unit face up with a FACE DOWN tag
  (`ZoneViewer revealFaceDown`, CR 1.48.1 4.11.2); the opponent's shows only face-up ones.
- 2340435 **Blaster Blade Seeker**: BT16-009's English image was the official "? SECRET" stand-in
  (`vg_00.jpg`, Legion Rare BT16/L02EN); English image cleared, manifest ignores the stand-in,
  `checkImage` rejects it by fingerprint so "Download missing images" replaces it. Repaired in
  `assets/cards` and in the user's installed copy (both have the real art now). **The phone still
  has the stand-in** (its download skips files that exist): Settings → Download card art → BT16
  after deleting it, or add a fingerprint check there (polish item 2 in NUMBERFLOW_AUDIT.md).
  Shown card numbers are now the base printing (`metaOf` / `displayNumber`).
- 678f8ba **Controller support (Windows only, user's choice)**: `app/renderer/input/`,
  `docs/CONTROLLER.md`, Settings → Controller. Not yet tried with a real pad: ask the user to
  plug one in and check the home screen, a CPU game and the Deck Builder. Android inert.
- Audit docs: `docs/design/CONTROLLER_SEEKER_GZONE_AUDIT.md`,
  `docs/design/NUMBERFLOW_AUDIT.md` (NumberFlow audit + plan, **waiting for the user's approval**;
  `@number-flow/react` 0.6.2 is compatible, nothing installed yet).

The card-sets session works in `..\VanguardSim-sets2` on `sets/g-bt10` (G-FC01/02, G-BT11+): merge
when it reports done, before releasing 0.39.

## ▶ Pick up here (2026-11-11, late night) — v0.38.0-alpha published (Player Profile, EXP, Sync)

**Released:** v0.38.0-alpha (dev tag `v0.38.0-alpha` at 3b305e9 on master — builds were made from
f11de36, the tag moved one commit for a test-only change (a sample name); public mirror 7eddf22
pushed with the tag; GitHub pre-release with the zip, portable exe, signed update files and the APK;
`dist:smoke` passed; `release:verify` passed; installed on the user's Pixel, versionName
0.38.0-alpha). Release notes: CHANGELOG.md. Note: the public mirror's `git add` hit the
permission glitch mid-way and left everything staged as deleted — always check
`git status --porcelain | cut -c1-2 | sort | uniq -c` there before committing.

**What 0.38 has** (design: `docs/design/PLAYER_PROFILE_AUDIT.md`, incl. the 2026-11-11 update):

- Player Profile (`app/renderer/profile/`): name, avatar, nine fixed titles, banners (five pack
  WebPs or any playmat), Statistics per mode/format, Match History, honest Friends page, Local ID.
  History is the single source of statistics/EXP/level (each game once by id, max 10,000).
- EXP (user's choices): 25 per counted game, +50 for a win on a turn the player declared Final Turn
  (`useBattleController` `myFinalTurn` → `finalTurnDeclared` → `finalTurnWin`); 100 EXP a level,
  1–50; older games count without the bonus.
- Sync devices (Profile → Sync devices; `profile/sync.ts`, `profile/SyncPanel.tsx`): live via
  PeerJS room code (room `SYNC`+code, 32 KB chunks, `sync-done` handshake) or a sync file. Union of
  games/decks, newest look, symmetric tie-breaks. **Limit:** deletions are not synced (deck comes
  back) — a tombstone list would fix it if the user wants.
- Tests: `app/tests/playerProfile.test.tsx`, `app/tests/profileSync.test.tsx`; full suite 3569 green.

**Not yet checked on a real device:** the Profile screens and a live phone↔PC sync (the phone was
not unlocked by us). Ask the user to try: Profile → Sync devices → Start sync on the PC, Join sync on
the phone; and a CPU game with Final Turn declared (should show "+75 EXP · Final Turn").

**Next, in order:**

1. **Merge G-BT10** from the card-sets session: branch `sets/g-bt10`, commit cd61b79 (worktree
   `..\VanguardSim-sets2`, based on master b721b3e; master has moved since — expect to merge, not
   fast-forward). It adds Engorge, cannot_attack_vanguard, intercept_from_back_row, put_into_gzone
   trigger, stride_grade.soulGrade3NameIncludes, rests trigger with byYourEffect/otherCause
   (UNIT_RESTED by/cause); fixes printed "also_named" CONTs (G-BT07-075/077, G-BT08-043) and drops
   attack options with no legal target (crashed BasicController). Its suite: 3561 passed (2 updater
   timeouts under load). G-BT11/G-BT12 data imported but not scripted/registered. Its notes are at
   the top of NEXT_SESSION.md on that branch — merge them into this file. Then full check, release
   0.39.0-alpha.
2. User phone checks: Profile/Sync (above), Music manager import with a real song.
3. Still ON HOLD (user): OU approvals, Granblue G3 decision. No server / no money.
4. Known: online host/guest stepping difference (F3, KNOWN_ISSUES); ranked needs a server.

## ▶ Pick up here (2026-11-12) — card sets: G-FC01, G-FC02 done; next G-BT11 with Dominate

Same worktree/branch (`source\VanguardSim-sets2`, `sets/g-bt10`), not merged or released. The user
asked for "FC sets 1 and 2, then carry on with the G-BT sets" (FC01/FC02 of 2012/13 were already in,
so this is G-FC01/G-FC02).

- **G-FC01** (c55007a, 50 cards) and **G-FC02** (0d3e63a, 48 cards) scripted and tested, in G Era
  (format.ts after G-BT03 / G-BT05). Full suite 3589 green. Engine added: `hearts` area,
  `attack_three_per_heart`, call `occupied`, `grant` `freeze` + `ids` selector, filters
  `originalPower`/`notBound`/`isSource`/`originalNameIncludes`, `original_power_sum`, trigger-zone
  `deck_grade` (`zone: 'trigger'`). Importer fixes archived "PR?ISM" → "PR♥ISM".
- G-BT12-045 = G-FC02-024 (script it as `{ sameAs: 'G-FC02-024' }`).
- "Kaiser" in G-FC02 matches 'aiser' (Daikaiser, Meteokaiser: Japanese カイザー).
- **User decision 2026-11-12: build Dominate properly** (CR 1.48.1 10.35) for G-BT11. Plan:
  `CardState.dominatedBy`; `controllerOf()` used for trigger/continuous masters and `cardsIn`
  (dominated units count as the dominating player's rear-guards); filter `dominated`; step
  `dominate_attack` (modes: vanguard / back-row rear-guard / other unit, optional retire after)
  that queues `effect_attack` tasks + `end_domination`; `BattleState.byEffect` (end_battle does not
  queue start_step); task runner stops while `battle.step === 'guard'`; callGuardian/intercept/
  passGuard/G guardian must `unshift` (not push) their tasks; dominated units cannot intercept/boost;
  guardians retire to their owner's drop. Gehourakan: dominate + move to your (GC).
- Then G-BT11 scripts (95 new texts: Revelation, Brave, Darkness, Blaze, Legion 20000, Zodiac Time
  Beast binds), then G-BT12. The game was opened for G-FC01 but closed by the system (low memory).

## ▶ Pick up here (2026-11-11, late night) — card sets: G-BT10 done; G-BT11/G-BT12 imported

Card-sets session, worktree `source\VanguardSim-sets2`, branch **`sets/g-bt10`** (from master b721b3e;
git there needs `git -c core.fscache=false`). Not merged, not released.

- **G-BT10 done:** `src/cards/G-BT10.ts`, `tests/cards/G-BT10.test.ts` (21 pass), legal in G Era.
  Engine: Engorge (`ab.engorgeKeyword`, `ab.engorge`, `engorged` filter, `becomes_engorged`,
  `byEngorge`/`wasEngorged`/`bySource` on put_into_drop), `cannot_attack_vanguard`,
  `intercept_from_back_row`, `put_into_gzone` trigger, `stride_grade.soulGrade3NameIncludes`, printed
  `also_named` in its zones (incl. `deck`), `rests` trigger `byYourEffect`/`otherCause`. Full suite:
  3561 pass; 2 updater tests timed out under load (retest alone).
- **G-BT11 and G-BT12:** card data imported with English (`data/cards/G-BT11.json`, `G-BT12.json`;
  G-BT11's five never-archived cards have unofficial translations and reviewed entries). **Not
  scripted, not in the index.** G-BT11's script design is ready in my notes: Revelation (helper:
  look at top, may soul it, then rest a standing rear-guard), Blaze reused from G-BT07, Darkness; reprints
  074 = BT11-074, 079 = BT13-053, 091 = BT07-092.
- **Decision for the user:** G-BT11's **Dominate** (Nubatama: you take control of an opponent's
  rear-guard and it attacks for you, CR 1.48.1 10.35) needs a real engine change. Proposal: script
  those cards (G-BT11-008, 017, 018, 077's first ability, 020/078/080 parts) as "does nothing" for
  now, or build Dominate first.
- Next: G-BT11 scripts + tests, then G-BT12 (wiki page title is "Dragon King's Awakening";
  G-BT12-043 and -097 still need unofficial translations), docs, commit, ask the Battlefield 2.0
  session to merge.

## ▶ Pick up here (2026-11-11, night) — v0.37.0-alpha published; next: the hybrid player profile

v0.37.0-alpha (dev tag 5c120e4, public 0134085, pushed with the tag; GitHub pre-release with the zip,
portable exe, signed update files and the Android APK; `release:verify` passed; smoke checks run by
hand and passed; installed on the user's Pixel). Contents: the six-workstream work (formats, OU list,
online formats, house rules everywhere, Music manager), the Hollow fix, G-BT07–G-BT09 (merged from the
card-sets session's `sets/g-td09`), G-BT08-083 race "Dark Elf".

**Next (user, 2026-11-11):** the **Hybrid Player Profile System** from the user's Desktop document
"Vanguard_Hybrid_Player_Profile_System_Architecture_and_Claude_Code_Prompt (1).docx" — start with its
phase 0 audit (read-only). Open questions for the user: titles (none exist; the brief says not to
invent), banners (no art; playmats?), which games count for local stats (suggested: vs CPU and
online, not CPU demonstrations).

**Server:** none, and no money spent (user's decision); notes and free alternatives in
`docs/design/SERVER_IDEAS.md`. Focus on the offline experience.

**Still on hold:** OU approvals and the Granblue G3 decision (see below).

## ▶ Pick up here (2026-11-11, later) — six-workstream brief: built on `six-workstreams`, to sort soon

The user's "major development update" brief (OU cards, Original Era Strict / Expanded, online format
validation, house rules everywhere, Android music manager, the 8000-power Granblue grade 3). Audit,
plan and progress: `docs/design/SIX_WORKSTREAMS_AUDIT.md` (section 12). Branch `six-workstreams`
(from master 539b450), full check green (3470 tests), **not merged, not released**.

Done: W4 house rules in New Game / CPU demonstration / online (protocol 3); W1+W2 OU list v1.0
(`data/ou/ou-list.json`, `npm run ou`), formats **Original Era — Strict / — Expanded / G Era**
(was "Expanded Era"); W3 online rooms carry their format and OU list version, the host validates;
W5 Music manager (Settings → Audio); W6 report `docs/design/GRANBLUE_8000_G3.md`.

**Still to sort (the user asked for this to be noted and done soon):**

1. **ON HOLD (user, 2026-11-11: "leave both of these decisions alone for now"): OU approvals (owner):** list v1.0 has no approved cards; three proposed (G-BT04-020,
   G-BT03-001, G-BT10-022 — not in the pool yet). The parallel session is writing
   `docs/design/OU_CANDIDATES.md` with recommendations. Approve with `npm run ou -- set <id> approved`.
2. **ON HOLD (same): Granblue decision (owner):** recommendation is an off-by-default Original Era house rule,
   +2000 on (VC) for a printed-8000 grade 3 (only BT02-012 Negromarl); nothing built.
3. **Phone test of the Music manager:** opened on the Pixel; Import opens Android's system picker
   (no permission) and cancelling returns cleanly. Not yet tried with a real music file (the only
   one on the phone is the user's own audiobook, left alone): ask the user to import a song and
   check playlists / menu and battle music.
4. **Merge** `six-workstreams` and the parallel session's G-BT07–G-BT09 (`sets/g-td09`, engine
   additions listed in its messages) into master, then a release (0.37.0-alpha).
5. **Not built (needs a server):** ranked play / matchmaking with server-controlled formats.

## ▶ Pick up here (2026-11-11, release) — v0.36.0-alpha published

v0.36.0-alpha (dev tag at d831edf, public main ce95e17, pushed with the tag; GitHub pre-release with
the zip, portable exe, signed update files and the Android APK; `release:verify` passed). The
smoke test's first launch from a fresh unzip took 2 min 15 s on the loaded PC (its limit is 3 min
including the unzip), so `dist:smoke` failed on time; its three checks were run by hand and passed.
The user's phone was offline for adb at the end: it can update in-app (Settings → Updates).
**Next:** the six-workstream brief (OU, Original Era Strict/Expanded, online validation, house rules,
Android music, Granblue G3): docs/design/SIX_WORKSTREAMS_AUDIT.md. The parallel session is adding
G-BT07–G-BT09 on `sets/g-td09` (merge when it says so).

## ▶ Pick up here (2026-11-11, later) — G-BT07, G-BT08, G-BT09 done (branch `sets/g-td09`)

The card-sets session (worktree `~/source/VanguardSim-sets2`, branch `sets/g-td09` from master d831edf)
imported, scripted and tested G-BT07 to G-BT09 (`tests/cards/G-BT07.test.ts` … `G-BT09.test.ts`).
New engine pieces: G guardians flagged in `src/cards/load.ts`; Unite, Darkness, Blaze, Rescue
(`ab.rescue`, the `heal` step), Charge (`ab.charge`), heart race, damage this turn, "without X in its
name", `put_into_soul` cause filters, `put_into_drop` from the damage zone or deck, and turn flags
counted in `zones.ts` moveCard (calls, soul additions, rescued, damage). Importer: post-G-era
"updated" Japanese cards pair with the G-era English card automatically, "Re:" printings are skipped,
and `tools/cardgen/wiki_english.py <repo> <SET> <wiki set page>` fills English text for cards never
archived (run it after the first import, then import again; find the wiki page name with the
Internet Archive CDX search). Approximations: docs/UNRESOLVED_RULINGS.md. Next: G-BT10 onward the same way.

## ▶ Pick up here (2026-11-11, end) — Battlefield 2.0 and the new G sets merged into master (not released)

At the user's request both branches are merged into master: `battlefield-2` (Battlefield 2.0,
phases 0–7, F1/F2 fixed) and `sets/g-td06` (G-TD06, G-TD07, G-TD08, G-BT06 and their engine
additions). Nothing is released or pushed; the version is still 0.35.0. **Next:** the user's
playtest of the test APK on the phone, then a release (0.36.0-alpha suggested; CHANGELOG
"Unreleased" has both). The two sections below are the details.

Fixed after the merge (108b893, 9165480): on the phone, cards, panels and dialogs vanished or flickered
and black boxes appeared. Cause: phase 6 put the playmat on a separate layer behind the transparent
phone grid, under the blurred (backdrop-filter) panels, which Android's renderer could not draw. The
grid paints the playmat itself again (no moving background on the phone). Verified by screen
recordings on the user's Pixel 10 with step-by-step on and off; the fixed APK is installed.

## ▶ Battlefield 2.0 (2026-11-11)

The user's Battlefield 2.0 brief (Desktop = Dear Days-inspired, Mobile = Zero-inspired presentation
profiles over the same engine) is built, phases 0–7: read `docs/design/BATTLEFIELD_2_AUDIT.md`
(decisions in section 9, progress in section 10) and `docs/design/BATTLEFIELD_2_TESTPASS.md`.
A signed test APK (version still 0.35.0, `VanguardSim-android/release/android/VanguardSim-battlefield2-test-android.apk`)
is installed on the user's Pixel 10 (wireless adb, `adb mdns services` then `adb connect`).
**Next:** the user's playtest; then merge `battlefield-2` into master and release (agree the version
with the card-sets session; its G-TD06/07/08 + G-BT06 work on `sets/g-td06` in ../VanguardSim-sets2
is uncommitted and has engine changes: Hollow, deck_grade, stride_grade, to_guardian, call options,
placedOnVCInRidePhase). Known: F1/F3 in KNOWN_ISSUES.md. The local copy of the published v0.35.0 APK
was overwritten by the test build (GitHub has the original). git add/commit here: write loose
objects with a small Python script first (CLAUDE.md gotcha) when "Permission denied".

## ▶ Pick up here (2026-11-11, later) — G-BT06 done too (same branch, not committed by this session)

G-BT06 imported, scripted and tested (`tests/cards/G-BT06.test.ts`). The English site now loads cards
from an API, so `cards:import` reads English text for G-era sets not cached before 2026-11 from the
Internet Archive (`fetchEnArchive`, cached in `data/raw/archive/<SET>/`), and for cards never archived
there from archived card-wiki pages typed into `WIKI_ENGLISH` (user's choice, 2026-11-11). New engine
pieces: `deck_grade`, conditional `stride_grade`, `to_guardian`, the `stride_discarded` trigger, call
options `frontRow`/`notSourceCircle`, `placed_on_vc_in_ride_phase`. Trap: `ab.atStartOf(step)` defaults
to your own turn; pass 'opponent' for the guard step. Next sets: G-TD09 onward and G-BT07 the same way.
**This session could not write to the shared `.git`: the user commits.**

## ▶ Pick up here (2026-11-11) — G-TD06, G-TD07, G-TD08 done (branch `sets/g-td06`, not released)

Worked in the worktree `~/source/VanguardSim-sets2` (branch `sets/g-td06` from master 035a14a) while
another session builds Battlefield 2.0 on `battlefield-2`. Three G Trial Decks imported, scripted and
tested (`tests/cards/G-TD06-08.test.ts`), each a legal 52-card deck as sold. New engine piece:
**Hollow** (CR 1.48.1 11.33, `ab.hollow`, a `hollowed` unit flag and card filter). Product lists from
2017 wiki snapshots (the official pages have none). Traps: the English card pages now come back with
no card details (2026-11-11), so the importer worked only from the cached pages copied from the main
tree's `data/raw` (git-ignored); WebFetch cannot reach web.archive.org, but `curl` can; the worktree
needs `node_modules` and `assets` junctions to the main tree, or `cards:report` marks all art missing.
Next sets: G-BT06 onward, G-CB sets, the three G-era PR cards (English site import needs a fix first).

## ▶ Pick up here (2026-11-09, late) — v0.35.0-alpha published (release created after the user asked)

v0.35 (tag v0.35.0-alpha = 235fd53, public main ddf67de, already pushed): **Play Online on Android by
room code** (tested phone ↔ PC both ways; one phone-as-guest attempt hung at "Waiting for the host",
the retry worked) and **updating the Android app from inside it** (Settings → Updates;
ApkUpdatePlugin.java: official hosts only, SHA-256 from GitHub's asset digest, same package, newer,
same key; REQUEST_INSTALL_PACKAGES). Not tested end to end: Android's own Update screen (needs a
release newer than the installed one). **The GitHub release was blocked by the permission system**:
the files are built and signed in `release/` and `../VanguardSim-android/release/android/`; the
README already links v0.35 downloads, so create the release (gh release create, as for v0.34) and run
`npm run release:verify 0.35.0-alpha`.

## ▶ Pick up here (2026-11-09) — v0.34.0-alpha published: card art download on Android

Settings → Card artwork → Download card art (android/artDownload.ts, PhoneArtDownload.tsx): the
phone fetches pictures from the official card list with native HTTP (CapacitorHttp). The manifest
now has INTERNET (it had none, so the first try failed for every card; regression test
tests/android/manifest.test.ts). Tested on the user's phone; public 447e0b7. To probe the phone app
from the PC: a debug build with `applicationIdSuffix '.arttest'` installs beside the release app,
then Chrome DevTools via `adb forward tcp:N localabstract:webview_devtools_remote_<pid>`.

## ▶ Pick up here (2026-11-08, late) — v0.33.0-alpha published, first Android APK

v0.33.0-alpha (public dec19b5): the new home screen (docs/design/HOME_SCREEN_PLAN.md, art cropped
from the user's `Vanguard_Art_Assets` pack), Card Database, phone feedback (bigger card details
text, no Card Info column, bigger field, piles and hand, Game Setup scrolls) and the **first signed
Android APK** on the release (player guide docs/INSTALL_ANDROID.md). The Android release key is
`%USERPROFILE%\.vanguardsimndroid-release.jks` + `.properties`, locked to the user's account;
**it needs a backup** (docs/RELEASING.md step 5). The main tree has no Capacitor packages: build
APKs in the `VanguardSim-android` worktree (detached at the release commit). The user's phone still
has the debug build: moving to the release APK needs an uninstall first (decks and copied art on the
phone are lost). Open: the user's playtest, the right phone column (empty except prompts).

## ▶ Pick up here (2026-11-08, end) — v0.32.0-alpha published

Everything of 2026-11-08 is in master (fast-forward from `android-port`) and published as v0.32.0-alpha
(public 7711e51, `release:verify` passed). Handover: OneDrive Desktop "VanguardSim HANDOVER 2026-11-08
(v0.32, phone UI, audio).md". Contents:
the phone layout (docs/android/MOBILE_UI_PLAN.md, all six phases), the audio system and battle
music (docs/audio/AUDIO_PLAN.md), themes, the house rules C1/C2 (D-040, D-041), the house rules
panel (B12) and B3, B5, B6, B7, B8, B9, B11, B13 (docs/design/V032_FEEDBACK_AUDIT.md, Progress).
**Open:** B10 panel layout (waiting for the user's screenshots), the user's ear test of the sounds
and music on Windows and the phone, a signed Android release (only debug builds so far), online
play for the two new house rules (the protocol does not carry them), A2–A4, more G sets, Deck
Intelligence stage 7.

## ▶ Pick up here (2026-11-08) — consolidated feedback brief

Read `docs/design/V032_FEEDBACK_AUDIT.md` (audit, staged plan, the user's answers) and the OneDrive
Desktop "VanguardSim HANDOVER 2026-11-08 (feedback brief, phone layout, icons).md". Done: the
Android phone layout (branch `android-port`, installed on the phone), selectable app icons (both
platforms), B3 guard marking (master, not playtested). Next: rest of stage 1 (B5, B9, B12, A1, D1),
then the house rules C1/C2, then the Windows UI items and v0.32.0.

## ▶ Pick up here (2026-11-06, final) — AI handover

**Released:** v0.30.0-alpha (Hard AI fixes, the looked-at card shown, deck pictures, G-BT02 shields) and
v0.31.0-alpha (sets, below). **On master and the public repository, not in a release:** the win condition plan,
switched off, and paired benchmark games; nothing a player sees. The next version is 0.32.0.

**The AI:** about 57.5% against v0.29 in the best measurement (paired, 240 games; 54.8% over 1,260 unpaired
games), and no gain shown against Normal. The user's goal was a marked improvement, with a winning game plan and
the best plays with what it has; the working target of about 65% **is not reached**. Read
`docs/ai/AI_AUDIT_AND_PLAN.md` section 4b, which ends with the next steps. Their idea, the main card as win
condition, is built as `winConPlan`; the first version showed no gain, but reaching the main card does look
like it matters, so continue it.

**Working rules learned:** confirm any gain on fresh seeds, because an early 59.2% did not repeat; use
`ai:bench --paired`; keep to 4 benchmark processes, because 8 plus another session's test run ran the PC out of
memory; `npm run ai:watch` logs are where the real bugs were found. Benchmarks from before the merge of the new
sets ran on a smaller card pool, so compare new runs with each other.

**Unconfirmed in real play:** the deck pictures were seen on the battle screen only by forcing them on, and the
looked-at card is only covered by tests. Ask how they looked.

**Signing key:** the backup moved off the OneDrive Desktop on 2026-11-06 to a folder outside OneDrive. The user
still has to clear it from OneDrive's recycle bin and put a copy on a USB stick, since both copies are on one drive.

## ▶ Pick up here (2026-11-06, end) — v0.31.0-alpha published

The batch below was playtested by the user and released as v0.31.0-alpha. Next sets when asked: G-TD06, G-TD07, G-BT06 onward, and the three G-era PR cards.

## ▶ 2026-11-06 — the user's set batch is done

PR 2013, PR 2014, G-BT03 to G-BT05, G-TD03 to G-TD05 and eleven G starter decks (`src/decks/gStarters.ts`, our own
builds; regenerate with `tools/cardgen/g_starters.py`) are done, not released. Next: the user's playtest, then a
release if they want one (agree the version number with any other session first). G-TD06 and G-TD07 came just after
G-BT05 and are not in. Test runs next to AI benchmarks: `npx vitest run --maxWorkers=2`.

## ▶ Update 2026-11-06 — G-BT03, G-BT04, G-BT05 done, G trial decks next

Committed on branch `sets/pr13`, not released. The user confirmed "set 5" is G-BT05. Next: the G trial decks
and their starter decks. Shared test scenes: `tests/fixtures/gSets.ts`. Many cards in these three sets are only
checked for having a script and matching text; the new mechanics have real tests. Traps: never export a function
named `then` from a module (it makes the module a thenable); `settle` takes the first circle and "up to" minimums;
with an empty defending hand a whole battle resolves in one command.

## ▶ Update 2026-11-06 — PR 2014 done, G-BT03 next

`PR14` is imported, scripted and tested, not released. The user asked (2026-11-06) to go up to "set 5" (read as
G-BT05: G-BT03, G-BT04, G-BT05), then the G trial decks and starter decks. Its three G-era PR cards are left out
(`G_ERA_ON_PR_LIST` in the importer). Trap: an English name found by search can be a different card: read the
pairing line and the stat differences it prints.

## ▶ Update 2026-11-06 — PR 2013 done, PR 2014 next

`PR13` is imported, scripted and tested (`tools/cardgen/specs/PR13.py`, `tests/cards/PR13.test.ts`), not
released. Traps: an English A/B promo (`PR/0102EN-A`) is missed by the English PR scan, so it goes in
`EN_PRINTED_ELSEWHERE`, and its official image is missing, so the importer now falls back to the
Japanese art. Search the English site by name before writing an unofficial translation
(`/cardlist/cardsearch/?keyword=`): that found six more official cards. Check the name it pairs: one
guess was a different card. Set work now runs in a separate worktree while another session benches the AI.

## ▶ Pick up here (2026-11-06) — AI self-play

The user asked to make the AI play itself, watch the games and improve it. Read
`docs/ai/AI_AUDIT_AND_PLAN.md` section 4b. The fixes are on by default; the user said to ship what is an
improvement and keep working on the rest. Measured gain so far: about 54.8% pooled against `smart-v29`, not
the target of about 65%; an early 59.2% did not repeat, so confirm every gain on fresh seeds. **Next:**
re-run `attackPlanner` and `competentOpponent` against `smart`, then the untried ideas in 4b. Keep benchmarks to 4
processes: 8 plus another session's test run ran the PC out of memory. Set work (PR13, PR14, G-BT03 onward)
is on branch `sets/pr13` in the worktree `~/source/VanguardSim-sets`. Its session merges after the release,
and it fixes the shields of G-BT02-011 and G-BT02-016 (10000, not 15000).

## ▶ Pick up here (2026-11-04, final) — v0.29.1-alpha published

The user opened the game to try the in-game update from v0.29.0 and said "this works great". Everything
is committed; this handover commit is not pushed, the public repository is on v0.29.1. The signing key
was copied to the user's Desktop, which syncs to OneDrive; they were advised to move it somewhere offline.

**Next, in order:** the user's notes on bad AI plays; Deck Intelligence stage 7, the spectator arena
(`docs/deck-intelligence/PROGRESS.md`); controller support, with the button map approved first; more
clans for the library; PR 2013, PR 2014, then G-TD03 onward. English release dates are still not
researched. Profiles (50.0%, n=420) and next-turn lookahead (34.2%, n=424) stay off in the game.

**Rules learned:** gate commits on the exit code of `npm run check`, and run it in the commit's own tree;
check for a plan from another session before using a version number; the library holds no player names.

## ▶ Pick up here (2026-11-04, end) — Update Manager wrap-up

`npm run release:verify 0.29.0-alpha` passed on the real GitHub release: in-game updating is live from
v0.29. Full notes: OneDrive Desktop "VanguardSim HANDOVER 2026-11-04 (Update Manager, feedback, PR 2012).md".

**Done in v0.29.1:** all three fixes below this handover's plan: the missed abort in `fetchBytes`, a retry
on copying `VanguardUpdater.exe` (the lock itself is still not confirmed: `KNOWN_ISSUES.md`), and more time
for the chain test's hook.

v0.29.1 is also the first real update through the game: the user's copy has v0.29.0, and has to press Update. The user
must also back up `%USERPROFILE%\.vanguardsim\update-signing-key.pem`. Then the list below.

## ▶ Update 2026-11-04 — v0.29.0-alpha published

Work from both sessions is released: tournament decks (`docs/deck-intelligence/PROGRESS.md`), profiles,
G-BT02, PR 2011 and 2012, VZ01, the Update Manager. **Next:** the user's playtest notes on the AI;
Deck Intelligence stage 7 (spectator arena); PR 2013, PR 2014, then G-TD03 onward.

## ▶ Update 2026-11-04 — Update Manager stage 2 (D-037)

Signed manifest done: `npm run release:keygen`, `npm run release:manifest`,
`app/main/updateManifest.cjs`; design and measurements in `docs/design/UPDATE_MANAGER.md`. A normal
update is the 1.4 MB app package: the exe only differs by 65 unused bytes between builds. Stage 3
(download + verify) is also built: `app/main/updateDownload.cjs`, staged in
`%LOCALAPPDATA%\VanguardSim\updates\<v>\`. Stage 4 (updater program) is built too and tested with
two real packaged builds: `packaging/updater/VanguardUpdater.cs`, `app/main/updateInstall.cjs`. Next:
stage 5 is done too, so D-037 is finished apart from a real release: the first one needs the steps in
`docs/RELEASING.md` ("Updating from inside the game"), then `npm run release:verify`. The feedback button is a link to GitHub's new-issue page, the user's
choice over an in-game box; direct posting without an account would need a hosted relay. The first release with a manifest also needs the steps in
`docs/RELEASING.md`. Signing key: `%USERPROFILE%\.vanguardsim\update-signing-key.pem`, needs a backup.

## ▶ Update 2026-11-04 — PR 2012 done, PR 2013 next

`PR12` is imported, scripted and tested (`tools/cardgen/specs/PR12.py`, `tests/cards/PR12.test.ts`). The
user asked for the next sets in order: **PR 2013, PR 2014, then G-TD03 onward.** Traps: `gen_index.py`
drops G, PR and VZ sets, so add those to `src/cards/index.ts` by hand; `cards:reprints` does not read
PR sets, because the importer records their reprints itself. In tests: a scene already has a card in the
soul, decks cap at four copies, a vanguard with no legal attack skips the battle phase when the scene
is made, and with an empty defending hand a whole battle resolves in one command.

## ▶ Update 2026-11-04 — PR 2011 done, PR 2012 next

`PR11` is imported, scripted and tested (`tools/cardgen/specs/PR11.py`, `tests/cards/PR11.test.ts`).
Importer: `npm run cards:import -- PR12` lists English candidates, but **a pair only counts when it
is in `PR_PAIRS` or `EN_PRINTED_ELSEWHERE`**, checked by name (`PR_DUMP_EN=1` prints every English
PR). Look in the sets' `enOnly` lists too: many PR cards were printed in English boosters. Then add
the set to `SIDE_SETS` in `rules/format.ts`, `src/cards/index.ts`, and the regexes already accept
PR11–PR14. PR/0262 and PR/0263 are reprints of G-BT01 cards; the Gear Chronicle and no-clan cards go
with the Expanded Era.

**Blaster Blade Burst done (D-038):** set `VZ01`, the user confirmed it is the deck they meant. The
user also confirmed Bigbelly's two draws. PR/0197 くらうでぃあ (PR 2013) is VZ01-015. Next the user
asked to **improve the AI**; PR 2012 waits until they say so.

## ▶ Update 2026-11-04 — G-BT02 done, PR cards next

G-BT02 is scripted and tested (`src/cards/G-BT02.ts`, `tests/cards/G-BT02.test.ts`, shapes in
`gShapes.ts`). Open question for the user: Bigbelly's two draws (UNRESOLVED_RULINGS "G era notes").
The user chose G-BT02, then **PR batch 2011** (`docs/design/ORIGINAL_ERA_ROADMAP.md`) and asked for
all images to be downloaded. Test quirks: `settle` takes the first circle, which replaces a unit
(use `settleOpen`), and `min` of an "up to" choice unless `most`; a defender with no legal guard
skips the guard step; a damage trigger can pump the defender before a later attack.

## ▶ Pick up here (2026-11-03, end) — v0.28.0-alpha published

The user's v0.28 spec (player feedback on v0.27) is done except content, and released as
**v0.28.0-alpha** together with G-BT01, G art and the new Deck Builder. Audit and status:
`docs/design/V028_AUDIT.md`. What was built: Overhead (90°) default view + Tilted, screen shake
setting (off), scrolling Settings, decision panels centred when free (`prompts/placement.ts`,
`DockedPrompt`), phase guide on the rail, thinking badge over the hand, hover preview lower left,
call map in the card menu, no REAR-GUARD labels, Original Era / Expanded Era names, seed help
(`game/seed.ts`), **CPU demonstration** (`screens/DemoSetup.tsx`, `DemoSummary.tsx`,
`GameSession` `config.demo`).

**Next (in this order):**

1. **PR cards** in four yearly batches (2011: 40, 2012: 38, 2013: 58, 2014: 79 new cards):
   extend the importer for the 【20xx年度】PRカード products first. Inventory and plan:
   `docs/design/ORIGINAL_ERA_ROADMAP.md`.
2. **"Blaster Blade Burst" deck**: ask the user which product/list they mean (none found by that
   name); never guess the list or text.
3. Custom rulings found while scripting PRs: propose to the user, then add as off-by-default
   house rules (D-030 pattern).
4. Earlier list: controller support, G decks UI polish, online G games, G-BT02.

Dev aids added: `ui:shots` writes `rects.json` (board boxes in stage px) and accepts
`VANGUARD_SHOTS_VIEW=overhead|tilted` and `VANGUARD_SHOTS_DEMO=1`; `online:probe` accepts
`VANGUARD_ONLINE_SECONDS=200` (plays turns with attacks, watches for errors / a blank window).

## ▶ Pick up here (2026-11-03) — G-era card art and G-BT01

User asked for: G-era card art, "a first few sets", and the Artwork Manager getting the art; chose
**MBT01 + G-BT01** (recommended). Done (committed, not pushed or released):

- **Art:** the manager's real download path (`ArtworkService.downloadSets`, official source)
  fetched all G-TD01/G-TD02 (38) and G-BT01 (103) images, 0 failures; checked on screen in a G
  game. The user's installed copy got the G-TD01/02 art (2509/2509); it needs a release to know
  G-BT01. Test: `tests/artwork/artwork.test.ts` "lists the G-era sets last …".
- **MBT01:** nothing to add (its 50 cards = the English-only BT16/BT17 cards, D-031); Harmonics
  Messiah left out (UNRESOLVED_RULINGS "G era notes").
- **G-BT01:** `data/cards/G-BT01.json`, `src/cards/G-BT01.ts` (texts read from the data with
  `text(id, line)`), `G_SETS` in `rules/format.ts`, tests `tests/cards/G-BT01.test.ts` (62 tests,
  103/103 complete; `clanDeck`/`scene` build legal one-clan G decks). Engine additions: area
  `gzone`, cost `g_face_up`, CONT `stride_grade` / `all_clans` / `drive`, triggers `stands
{byYourEffect}` (UNIT_STOOD `by`), `put_into_deck`, `otherCause`, filters `gUnit`,
  `powerAtMostOf`; STRIDE legal action has `discardGrades` (used by `GPrompts.tsx`).
- `tests/sim/gEraGames.test.ts`: the smart-AI G game now checks seeds 5–7 (the smart AI samples
  hidden cards from the pool, so adding a set changed seed 5's game).

**Then (same day): Dear Days–style Deck Builder (D-036)**, user's design: deck as cards left
(G deck row in the G era), pool right, instant search (`app/renderer/decks/search.ts`), Classic /
G era switch saved per deck (`SavedDeck.format`, `formatOfSaved`), G deck in import/export.
Tests `app/tests/deckBuilder.test.tsx`. Screenshots: `VANGUARD_SHOTS_SCREEN=decks` with
`VANGUARD_SHOTS=<dir>`. G-BT01 decks can now be built and played in G-era games.

**Next (old note, Deck Builder part done):** G decks in the Deck Builder (without it G-BT01 cannot be played from the app; ask the
user how it should look), then G-BT02 (G guardian cost note in UNRESOLVED_RULINGS), G-TD03/04 in
release order; controller support is still on the list. Release when the user asks.

## ▶ Update 2026-11-03 — v0.27.0-alpha published

At the user's request the work below (Dear Days battle screen + G era in testing) was released as
the **v0.27.0-alpha** pre-release (exe + zip, `dist:smoke` passed, 2281 tests) and the user's
installed copy was updated to 0.27.0. Online is unchanged (protocol 2, Classic only), so 0.26.0
and 0.27.0 players can still play each other. Next steps are unchanged: see the list below.

## ▶ Pick up here (2026-11-02, end) — Dear Days battle screen + G era in testing, all pushed

**State:** everything is committed on `master` (dev `40a6f81` + this handover) and pushed to the
public repository (`..\VanguardSim-public`, `594e310` + this handover; GitHub CI green). **No
release yet** (still v0.26.0-alpha in `package.json`; the user's installed copy is 0.26.0). The
user played and said "the game worked fine, keep things as they are".

**Done today (two sessions, one tree):**

- **Dear Days–style battle screen (D-035):** tilted 3D table (`board/layout.ts` `TABLE`,
  `tableCss`, `toScreen` for flat overlays), zone tiles like a real mat (`pileBox`), moving cards
  fly as flat ghosts over the stage (`board/motion.ts`), cut-ins for ride / legion / attack /
  checks / hit (`combat/Combat.tsx` `FxLayer`, `HOLD` per mode; Settings → **Battle cut-ins: Full
  / Short / Off**, independent of Reduced motion), ATTACK vs DEFENCE display on the centre line,
  standing power plates, fighter banners with damage pips, brighter theme and the new default
  playmat **Daybreak Arena**. Tests: `app/tests/cutins.test.tsx`, `app/tests/motion.test.tsx`.
- **G era (D-034):** engine, G-TD01/G-TD02, AIs (see the section below), and now **in the app,
  marked IN TESTING**: Game Setup → Format → G era (G Trial Decks first, Classic decks legal too);
  `engine.ts` `setPlayFormat` switches the shared `ctx` per game (GameSession sets it; menus and
  online reset to Classic); G zone tiles; STRIDE on the phase rail; **Stride** and **G Guardian**
  prompts (`prompts/GPrompts.tsx`). Tests: `app/tests/gPrompts.test.tsx`. 2281 tests pass.

**Next (user's notes for the next session):**

1. **Controller support** (user's request): play with a gamepad (e.g. Xbox / PlayStation via the
   browser Gamepad API in the renderer). Needs a focus model for the board (circles, hand, zone
   tiles, action bar, prompts), D-pad/stick to move, A = select/confirm, B = cancel/back,
   shoulder buttons for hand / card details, and button hints on screen. Propose the button map
   and scope to the user first (design decision).
2. **Card art for the G era** (user's request): G-TD01/G-TD02 show text placeholders because no G
   art is downloaded. The Artwork Manager already understands G file names (`cardIdFromFileName`:
   `G-TD01_001EN`) and folders (`app/main/artPath.cjs`: `G-TD01/G-TD01-001.png`) and sorts G sets
   last (`src/artwork/manifest.ts`), but downloading G sets from the official source has **not
   been tried**: check that the manifest has image URLs for the G cards, download G-TD01/02, and
   look at them in a game.
3. G-era UI still missing: G decks in the Deck Builder, hearts drawn under a strided G unit, a
   clearer G Assist prompt if the generic choice is confusing, online G games (protocol bump).
   Then MBT01, then G-BT01 (D-034 order).
4. When the user asks for a release: v0.27.0-alpha per `docs/RELEASING.md`.

**Publishing (important):** the dev repository's `origin` points at the public GitHub repository,
but its history contains a personal e-mail address (D-025): **never push from the dev repo.**
Publish by mirroring the committed tree into `..\VanguardSim-public` (`git rm -rq .`, then
`git -C ..\VanguardSim archive --format=tar HEAD | tar -x`, `git add -A`), commit there (its
identity is the no-reply address), push with
`git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main`.
Screenshots of a fresh profile: `VANGUARD_SHOTS=bench-results/ui-shots VANGUARD_SHOTS_STEPS=30
node_modules/electron/dist/electron.exe . --user-data-dir=<temp dir>` (add
`VANGUARD_SHOTS_FORMAT=g` for a G-era game). The user's own profile has Reduced motion on.

## ▶ Pick up here (session 2026-11-02, G era) — G era part 1 done, UI next

_Superseded by the section above: the G-era UI it describes as uncommitted is now committed._

**Status at wrap-up (2026-11-02, ~22:45):** G era part 1 is committed as `fee454b` on `master`
(committed at the user's request, **not pushed or published**). The **other session** (the Dear
Days battle screen, D-035) has **started the G-era UI itself** and had it uncommitted at wrap-up:
`app/renderer/prompts/GPrompts.tsx` (stride and G guardian pickers), `app/tests/gPrompts.test.tsx`,
and changes to `App.tsx`, `deckChoice.tsx`, `game/session.ts`, `game/interaction.ts`,
`BattleScreen.tsx`, `board/Panels.tsx`, `board/layout.ts`, `styles.css`, `app/main/main.cjs`,
`engine.ts`, `CHANGELOG.md`. **Before any UI work: run `git status` / `git log` and read what that
session committed or left; do not duplicate or overwrite it.** Both sessions share one working tree
on `master`: never `git add -A` another session's files, never switch branches.

The user asked for the **G era as an option** (D-034, all recommended choices): a selectable
**G format** (CR 1.48.1, 2 April 2018, in `docs/research/sources/`) next to unchanged Classic.
Order: engine + G-TD01/02 (**done**) → UI and AI (AI done) → MBT01 → G-BT01 → rest in release
order, checking in with the user after each milestone.

Done: `src/engine/game/generation.ts` (stride, hearts, G Assist, Generation Break, G guardian,
G units back to the G zone), `rules/formats.ts` (`PLAY_FORMATS`, `playFormatOf`), commands
`STRIDE` / `G_GUARD`, trigger `ab.strides()`, step `ab.extraTurn()`, condition `distinct_grades`,
`ActiveZone` `GZ`, `generationBreak` on abilities. Importer: `G-XX00` codes, G units, G trial deck
product pages (`/products/gtd01/`), "Updated: Text" cards take the archived pre-2020 English text.
G-TD01 and G-TD02 scripted and tested (`tests/cards/G-TD0*.test.ts`, fixtures `gEra.ts`,
`gShapes.ts`); `G_TRIAL_DECKS` (separate from `TRIAL_DECKS`, so the Classic menus do not show
them). AIs stride/G-guard/G Assist (`tests/sim/gEraGames.test.ts`). `npm run check`: 2278 tests.

**Next (UI, ask the user before touching the battle screen, which the Dear Days session (D-035)
is reworking):** format picker in Game Setup (Classic / G era) and context per game
(`app/renderer/engine.ts` uses a fixed Classic context), G deck in the Deck Builder, G zone pile
on the board (face-down count + face-up cards), stride step button with a discard picker
(default `suggestedDiscard`), G guardian button in the guard step, G Assist prompts, hearts drawn
under the G unit, online protocol bump (G games need both players on the G format). Then MBT01
(its G units in the G format only), then G-BT01.

## ▶ Pick up here (session 2026-10-30, end) — handover from both sessions

Two Claude sessions worked in this repository on 2026-10-30: one on cards, UI and sleeves (A), one
on Play Online (B). Everything is committed (dev `8042169`), pushed to the public repository
(`7278833`) and published as the **v0.26.0-alpha** pre-release (exe + zip, `dist:smoke` passed,
2223 tests). The user's installed game (`%LOCALAPPDATA%\Programs\Vanguard Sim`) is on 0.26.0; its
`cards\`, `sleeves\` and `playmats\` folders are the user's own and are never overwritten (robocopy
`/XD cards sleeves playmats`).

**Session A (cards, UI, sleeves):**

- EB07 art downloaded locally; art for the English-only BT16/BT17 cards (`…EN` ids) was not served
  by the desktop app: fixed (`app/main/artPath.cjs`).
- Ability box beside the G circle (`app/renderer/board/AbilityCallout.tsx`) and plain-English cost
  prompts (`costInstruction` / `costLabel` in `src/engine/abilities/runtime.ts`).
- EB11 (`call` step `circlesOf`) and EB12 (`search` `distinctNames`), each with a starter deck.
- Unofficial English for the five Japanese-only cards (`data/translations/unofficial.json`, used by
  the loader and the card generator; marked in Card details).
- Sleeves and playmats (D-033): built-in CSS designs + the player's own images handled like card art
  (`app/main/cosmetics.cjs`, `app/renderer/cosmetics.ts`, Artwork Manager "Sleeves & playmats" with
  import and **download from a link**); per deck (Deck Builder "Sleeve & mat…"), defaults in
  Settings. The game does not reproduce official Bushiroad designs; the user adds pictures they own.
- Bigger decks on the battle board (`Pile` `big`). Docs for the release, incl. the player guide
  `docs/PLAYING_ONLINE.md` and "In testing" on the menu button and online screen.
- Not verified on screen: a non-default sleeve/playmat and an own image (the screenshot game uses
  the defaults); the link download against a real official image (this PC's requests to the
  official site are blocked; tested with a stand-in).

**Session B (Play Online, now "in testing"):**

- Reconnect (protocol 2): `welcome.token` + `hello.resume`, `welcome.resumed`; guest `leave`, host
  `closed`; graceful socket end in `app/main/online.cjs`; `GameSession.forfeitRemote` /
  `HostLink.forfeitGuest`; `ConnectionBanner.tsx` (guest retries after 0.5 s then every 3 s for
  2 min, "Stop and leave"; host may "End the game as a win" after 60 s). Sleeves are sent
  (`hello.sleeve` / `welcome.hostSleeve`, built-in ids only via `shareableSleeve`).
- Room codes (user's choice "room code, no server"): `app/renderer/online/roomCode.ts` (normalise,
  ≥ 6 characters, New code `WORD-1234-WORD`, peer id `vgsim-` + SHA-256 of the code) and
  `peerBridge.ts` (PeerJS 1.5.5 WebRTC data channel, text only, 64 kB / 8 MB limits, newest
  connection wins on the host); `controller.ts` has a transport-agnostic `OnlineBridge` (peer or TCP);
  `main.cjs` lets `https`/`wss` to `0.peerjs.com` through only while `online:room-codes` is on;
  OnlineScreen shows ROOM CODE first, "Connect by address instead" below; `ONLINE_READY = true`.
- Tests: `app/tests/online.test.ts`, `app/tests/onlineReconnect.test.ts` (real sockets),
  `app/tests/roomCode.test.ts`. Probes: `npm run online:probe` (address, 127.0.0.1) and
  `npm run online:probe -- --code` (through the real PeerJS service, needs internet): both reached
  turn 1 on this PC.
- Not verified: a game between two machines or homes; reconnecting over WebRTC after a real network
  drop (tested over TCP only); strict NAT through the PeerJS TURN relay; PeerJS cloud being down.
- Risks: the free PeerJS service has no guarantee (fallback: connect by address); the host's PC runs
  the game, so a host could cheat; protocol 2 cannot play v0.25.

**Next:** the user's first two-machine online game (collect any lobby/banner errors); then, if
wanted, a turn timer and preset emotes, or our own small match server if PeerJS proves unreliable.
Cards: MBT01 only after the user decides about its G units; MTD01 and PR cards left out for now
(user). Then the AI plan (`docs/ai/AI_AUDIT_AND_PLAN.md`).

## ▶ Pick up here (session 2026-10-30)

The user plays the **installed copy** (`%LOCALAPPDATA%\Programs\Vanguard Sim`, art in its
`cards\`); `release\win-unpacked` has no art. Updated it in place to the current build
(robocopy from `release\win-unpacked`, excluding `cards`). Done this session: EB07 art
downloaded; **ability callout** beside the G circle and clearer cost prompts (user's request);
fix: art of the English-only BT16/BT17 cards (`…EN` ids) was not served by the desktop app;
**EB11 done** (35 cards, Fianna witch deck, `circlesOf` calls). Not published (no push/release).
Then the four Japanese-only FC01 cards got **unofficial English translations** (user's request;
`data/translations/unofficial.json`, `CardDefinition.unofficialTranslation`). BT11-055 Hazard Bob
too (user, same day). MBT01 contains G units (Stride, 「Gユニット」; the importer stops on them) and
MTD01's import fails on a card page: both need a look, and MBT01's G units a decision by the user.
**EB12 done** (35 cards, Yggdrasil Regalia deck; `search` `distinctNames`). The user then chose to
**leave out MTD01 and the PR cards for now** and do **sleeves/playmats** (D-033, built: built-in
CSS designs + the player's own images handled like card art, `app/renderer/cosmetics.ts`,
`app/main/cosmetics.cjs`, Deck Builder "Sleeve & mat…", Settings defaults, Artwork Manager
"Sleeves & playmats"; not reproducing official designs, the user adds pictures they own). Another
session was working on Play Online (reconnect) at the same time; BattleScreen.tsx and session.ts
hold both sessions' edits. **Next:** MBT01 only if the user wants it (it has G units: ask). **Next:** EB12, MBT01, MTD01, PR cards;
sleeves/playmats to scope.

## ▶ Pick up here (session 2026-10-29)

**v0.25.0-alpha published** (2026-10-29; public commit 67495c5, pre-release with exe/zip): EB10,
FC01, DG01, FC02, the artwork import and back-centre fixes. The user asked to **switch Play Online
off** until it is ready: the menu button is disabled ("Coming soon", `ONLINE_READY` in
`app/renderer/App.tsx`); set it to true to work on online play or run `npm run online:probe`.
**Next:** EB11, EB12, MBT01, MTD01, PR cards; sleeves/playmats to scope; online play when the user
wants it back.

The user reported art "crossing over" (BT17 folder: BT17-001 Prominence Core and BT17-001EN
Overlord). The installed art was right (`BT17-001` = Japanese BT17 001, whose English printing is
BT16/004EN; `BT17-001EN` = English-only Dragonic Overlord the Great), but the Artwork Manager's
**Import a folder** read English names by the Japanese number: fixed (`englishNumbers` and
`ManifestEntry.enNumber` in `src/artwork/manifest.ts`; 422 cards in BT03–BT06, BT16, BT17, EB03,
FC01 have different English numbers). **DG01 done** (17 cards; Japanese-only, its 7 new cards are
English MT01/001–013EN under the same numbers, `EN_PRINTED_ELSEWHERE`; tests
`tests/cards/DG01.test.ts`, Sanctuary Guard Dragon deck). Then (user's report) the card menu moved to the right column and hand cards lift less, so the
back-centre circle stays clear while calling. **FC02 done** (29 cards, `tests/cards/FC02.test.ts`;
new: `drivePlus`, permissions `boost`/`intercept`, `placedByYourEffect`, `EVENT_CARD`; gen_set
`BREAK_SPLIT`). Still not published (the user's hold).
**Next:** EB11, EB12, MBT01, MTD01, PR cards; sleeves/playmats to scope.

## ▶ Pick up here (session 2026-10-28, latest)

The user chose: FC01 with the recommended option (done: English where an English printing
exists, else Japanese, like BT11-055; also fixed Japanese clan names on Japanese-only cards) and
**online play, host-and-join** (D-032, built: `docs/ONLINE_PLAY.md` "Stage 1 as built";
`npm run online:probe` checks two real app copies into turn 1). The user also mentioned **card
sleeves and playmats**: not scoped yet; propose options (built-in designs and/or own images,
per-deck sleeve, whether the opponent sees your sleeve online) and ask. **Next:** DG01, FC02,
EB11, EB12, MBT01, MTD01, PR cards; online polish (reconnect, timer) when the user has played.

## ▶ Pick up here (session 2026-10-28, later)

The user asked to carry on with the side sets and to look into online play. **EB10 done** (35
cards, Bermuda Triangle "Duo Flower Girl, Lily" deck; tests `tests/cards/EB10.test.ts`). Importer:
EB10 has black/white twin printings (`EB10/001B`/`001W`, English `EB10/001EN-B`/`-W`;
`TWIN_PRINT_SETS` and `baseRe` in `scripts/cards/import.ts`), and `&hearts;` is decoded. Online
play research: `docs/ONLINE_PLAY.md`. The user then asked to check Limit Break, show the order of
cards put on the top/bottom of the deck, and Break Ride outside the ride phase: done (see
CHANGELOG "Unreleased"; LB and Break Ride were already correct, now tested). FC01 problem: it
has no English release; 18 of its 26 cards are reprints, 8 are new and their English printings
are scattered over EB12 and PR cards (some may have none), so FC01 needs either Japanese-only
cards (like BT11-055) or English text taken from those later printings. **Next:** FC01, DG01, FC02, EB11, EB12, MBT01, MTD01, PR cards.

## ▶ Pick up here (session 2026-10-28)

The user's answers this session: **add the English-only BT16/BT17 cards** (done, D-031: 85 cards,
ids like `BT16-001EN`, tests in `tests/cards/BT16EN.test.ts` / `BT17EN.test.ts`, a Deletor starter
deck), **BT03 regional triggers use the Japanese printing** (draw; this reverses D-020 for those
three cards; the earlier note here that "Japanese is current" was wrong), the Legion layout and
attack panel are fine, **the hand covered the back-centre circle** (fixed: back row higher, hand
lower), and **a foil effect by rarity** (done, Settings toggle, `ui/CardView.tsx` `foilOf`). New
engine piece: **Delete** (CR 1.36 10.1.25; `RuntimeCard.deleted`, `deleteCard`/`undeleteCard` in
`game/zones.ts`, step `delete` (`ab.del`), trigger `deleted`, filters `deleted` and `legionMate`).
New tool: `tools/cardgen/similar.py <repo> <SET> [--only-en]` prints the closest scripted card per
new card. **EB08 done** (35 cards, Galaxy Blaukluger deck). **EB09 done** (35 cards, Nouvelle Vague deck;
grade 4 supported, `ce: 'nullify_triggers'`, condition `critical`). The user also asked to move
everything that popped up over the back-centre circle: the hint line, docked prompts and check
pop-ups now live in the right column (done). The user asked to wrap up and commit after EB09.
**v0.24.0-alpha published** (2026-10-28; public commit ab1e1d8, pre-release with exe/zip).
**Next:** EB10, FC01, DG01, FC02, EB11, EB12, MBT01, MTD01, then PR cards. Release workflow note:
tag pushes start `release.yml` before a manually created release exists, so it leaves a duplicate
**draft** (the v0.23.0/v0.24.0 ones were deleted at the user's request); create the release first or let the workflow build it.

## ▶ Pick up here (session 2026-10-24)

**v0.23.0-alpha, published** (EB07 + the Delayed Legion house rule, D-030). The rule is a toggle
on Game Setup (`SessionConfig.delayedLegion` → `GameSetup.customRules`), stored in
`GameState.customRules`; Seek Mate branches on the `custom_rule` condition, step
`delay_legion_end` records the legion in `GameState.delayedLegions`, and task
`delayed_legion_end` (inserted at the start of that player's stand phase) asks `soul_or_drop`.
**Next:** EB08 onward, as below.

## ▶ Pick up here (session 2026-10-16)

**EB07 done** (committed, not yet published; CHANGELOG "Unreleased"). New engine pieces: step
`declare_reveal` (choice kind `name`, event `NAME_DECLARED`, AI `src/ai/declare.ts`, UI name
list in `Prompts.tsx`) and `topInOrder` (`bottom_in_order` with `top`). Handy helper used this
session: a script that finds the most similar already-scripted card text for each new card
(difflib over `tools/cardgen/specs/*.py`); worth adding to `tools/cardgen/` next time.

**Next:** EB08, EB09, EB10, FC01, DG01, FC02, EB11, EB12, MBT01, MTD01, then PR cards. Publish
(v0.23.0-alpha, see `docs/RELEASING.md`) when the user asks.

## ▶ Pick up here (session 2026-10-14, end)

**v0.22.0-alpha, published.** Done this session: hand-jitter fix; BT17 (the booster pool is
complete); importer ported to the redesigned Japanese site (JSON API, below); side sets **EB01–EB06**
(each with tests in `tests/cards/EB0n.test.ts` and one starter deck). Shared test helpers:
`tests/fixtures/setHelpers.ts` (`pull` moves real copies, `stock` renames, `settle`, `onField`).
The user asked to stop after EB06 and publish.

**Next:** the remaining side sets of D-029 in release order: EB07 (2013-08), EB08, EB09, EB10,
FC01, DG01, FC02, EB11, EB12, MBT01, MTD01, then PR cards 2011–2014. Per set: the import → script
→ tests → deck loop (`tools/cardgen/README.md`); importer notes: English numbering can differ
(EB03 needed PAIRING_OVERRIDES), English pages may lack a stat (EB06-008, REVIEWED_DIFFERENCES).
PR cards are numbered "PR/0001" and will need an id scheme decision.

## ▶ Pick up here (session 2026-10-14, earlier)

**Done (v0.21.0-alpha):** (1) the v0.19 hand-jitter bug is fixed (`app/renderer/board/motion.ts`,
`npm run ui:jitter` checks the real app; keep its window visible or it reports INCONCLUSIVE).
(2) **BT17 complete** (102/102, `tests/cards/BT17.test.ts`, four starter decks): the BT01–BT17
booster pool is done. New engine pieces: `limit_break_always` (CONT, read in `limitBreakMet`),
permission `attack_four_units` (task `choose_attack_targets`), `dealDamage(n, nullifyTriggers)`,
condition `distinct_names`, filter `sameColumnAsBound`; "same column" across players now follows
CR 4.6.2.1 (`sharedColumn` in `evaluate.ts`).

**Next: side sets (D-029)**, in Japanese release order: EB01 (2011-12), EB02, EB03, EB04, EB05,
EB06, FC01, DG01, EB07, EB08, EB09, EB10, FC02, EB11, EB12, MBT01, MTD01, then PR cards 2011–2014.
**The importer must be ported first:** the official sites were redesigned after 2026-10-09; card
pages are now empty shells filled by JavaScript from a JSON API (`PWOCG_CFG` in the page:
`apiBase` `https://cf-vanguard.com/manage`, endpoints `/card-list-user/products` (all products
with ids and release dates; EB01 = 12 … MBT01 = 63, MTD01 = 62), `/card-list-user/list` and
`/card-list-user/detail`, see `sys.cardlist.js` / `sys.carddetail.js` under
`wp-content/plugins/bushiroad-card-manager/assets/`). Check the English site the same way. The
raw cache for BT01–BT17/TDs still works offline. `scripts/cards/import.ts` also only accepts
`BT`/`TD` codes. Test quirk: renaming a card in a test does not give it abilities; move real
copies (BT17 test helper `pull`). Scenes start with one card in the soul.

## ▶ Pick up here (session 2026-10-10)

**Done this session (v0.20.0-alpha):** (1) Battle UI, the user's choices (D-028): the Legion
leader and mate are now side by side at full size, and an attack-power panel on the right during
your battle phase shows each column's attacker + booster = total vs the opponent's vanguard and
the shield needed. (2) **BT16 complete** (102/102, tests in `tests/cards/BT16.test.ts`, four
starter decks). (3) The importer handles the English "ver.E" BT16/BT17 reshuffle (see
UNRESOLVED_RULINGS "BT16 notes"). **BT17 data is already imported** (`data/cards/BT17.json`, all
102 pairs checked by name, art downloaded): next is the per-set loop from step 2
(`npm run cards:reprints -- BT17`, `newtexts.py`, spec, tests, decks).

**Ask the user:** 86 English-only cards from English BT16/BT17 (the Deletors, Light Source Seeker
Alfred Exiv, Dragonic Overlord the Great, Brawler, Wildfist Dragon …) came out after BT17 in
Japan, so they are not in the pool; Wild Rush Dragon can never Legion without Wildfist Dragon.
Add them or not? Also: the user has not yet given feedback on the new legion layout, the attack
panel, or the phase 2 audio.

### Earlier plan

The user's "master roadmap" (Windows polish → deck building → rules/AI → online-play preparation →
online PvP → maybe a browser client) is the plan now: phase 1 audit in `docs/ROADMAP_AUDIT.md`.
Phase 2 (music, sound, animation, feedback) is **done** (v0.19.0-alpha, report at the end of
`docs/ROADMAP_AUDIT.md`); the user still has to listen to the sounds and music and give feedback.
**Next: phase 3** (deck builder and usability: a deck-list format with format/card-pool ids,
import/export, match setup, result summary), unless the user wants BT16–BT17 first. Work phase by
phase and report after each. `npm run ui:shots` gives screenshots of the running app for review.
AI: four weight experiments and more samples showed no gain; the next AI step is structural
(stage 6 search), see `docs/ai/AI_AUDIT_AND_PLAN.md`.

**Artwork Manager (v0.18.0-alpha):** `docs/ARTWORK.md`, D-026/D-027 — downloads card art from the
built-in official source when the user presses Download; the game window stays offline.

**Published:** https://github.com/j246810smith-ux/VanguardSim (public, GPL-3.0); latest
pre-release **v0.19.0-alpha** (portable .exe + zip, built and smoke-tested locally; earlier:
v0.14.0-alpha, v0.17.0-alpha, v0.18.0-alpha). The public
repository is a separate clone at `..\VanguardSim-public` with its own fresh history (one
commit by the j246810smith-ux no-reply address); it uses `gh auth git-credential` for pushes
because Windows has a different GitHub account saved. To publish later work: copy the
changed tracked files over (or re-export with `git archive`), commit there, push; for a release
follow `docs/RELEASING.md`. CI is green on GitHub.

**AI (session 2026-10-09):** the user gave a "Competitive Strategic AI" prompt; plan, results and
the next stages are in `docs/ai/AI_AUDIT_AND_PLAN.md`. Done: stage 1 (audit, `npm run ai:bench`,
baseline), stage 2 (weights in `src/ai/weights.ts`), stage 3 (realistic opponent sampler kept: 60%
vs the old Hard AI; attack planner and competent-guard rollout measured no gain, left as options).
Decisions D-024 (infer the opponent's deck only; Hard ~1 s, Expert ~3 s). Next AI stages: deck
strategy registry (5), budgeted search with chance nodes (6), then Expert level + Web Worker +
debug panel (9). Run long comparisons as parallel batches on different `--seed`s and merge with
`npm run ai:compare`.

## Set work

The user asked for **BT07–BT17 one set at a time**, committing after each, and **opening the game
(`npm run app`) for them to playtest after each set** while continuing with the next. When a small
choice comes up, take the recommended option and note it in `docs/UNRESOLVED_RULINGS.md`; ask about
real rules/design choices (session 2026-10-09: the user chose the exact "pick an ability" Koh Koh).
**BT15 done** (0.17.0, session 2026-10-09). New engine pieces: steps `win`, `deal_damage`,
`redirect_attack`, `place_top_locked`, `choose_grade_sum`; restriction `cannot_unlock` with duration
`next_end_phase`; lock cost `orMore`; `top_to` option `faceDown`; condition `battle_target`;
`also_clan` option `rearGuardsNamed` (`ab.rearGuardsAlsoClan`); `LossReason` `effect`. Standby
abilities of a card locked before they resolve fall back to the printed ability (CR 8.6.7). Shapes
moved to `shapes.ts`: `sentinelCall`, `driveCheckClan2000`, `soulDiscardDraw`. Test quirk: changing a
card's `definitionId` in a test does not give it the new card's abilities; use real cards.

**BT14 done** (0.16.0, session 2026-10-09). New engine pieces: `call` step option `guardian`
(`ab.callGuardians`, cards become guardians of the current battle), step `move_to_circle`
(`ab.moveToOpenRC`, via the `call_one` task with `move`), AUTO option `oncePerBattle`. Test quirks:
scenes start with one card in the soul; drive checks go to the hand; the guard step ends by
itself when the defender's hand is empty.

**BT13 done** (0.15.0, session 2026-10-09). The user asked to keep improving the AI while adding
the remaining sets. New engine pieces: trigger `put_into_bind` (`ab.putIntoBind`), `exchange`
step option `pair` (`ab.exchangePair`), `ab.bindFaceDown`, and `viewFor` hides the opponent's
face-down bind cards. Next: BT16/BT17 (import failed earlier).

**BT12 done** (0.13.0, session 2026-10-09). The user asked to stop after BT12 to work on the AI
and "some other stuff" next. New engine pieces: trigger `locked` (`ab.lockedByYou`), `CARD_MOVED`
and `CARD_LOCKED` carry `by`/`cause`; trigger option `causeFilter`; `ridden` option `bySelf`; cost
`top_to` to bind; `top_to` step option `boundByEvent`.

Workflow and tools: `tools/cardgen/README.md`.

**BT11 done** (0.12.0, session 2026-10-09). New engine pieces: steps `extra_drive_check` and
`as_opponent` (a sub-frame with the opponent as master), condition `stood_this_turn`
(`TurnFlags.stood`, set by `setOrientation`), `putIntoDropFrom('soul')`, continuous `deck_limit`
(`maxCopiesOf` in `rules/deckValidation.ts`, used by the deck builder). Japanese-only cards: the
generator and the text test fall back to the JP record; the importer downloads JP art for them.

**BT10 done** (0.11.0, session 2026-10-09). New engine pieces: filter `limitBreak` (printed LB
ability), `CARD_MOVED.by` (the master whose ability moved the card) + trigger option
`putIntoDropFrom(..., byYourEffect)`. Shapes: `vanguardArrivesPump`, `attackCBPump4000`,
`lbAllyAttack3000`, `lbBoostCB3000`, `lbBoostHitDraw`.

**BT09 done** (0.10.0, session 2026-10-09). New engine pieces: `also_clan` continuous effect
(`ab.alsoClan`, read by `clansOf`/`shareClan` in `game/characteristics.ts`), cost `face_down`
(`ab.faceDownCost`, damage-zone [ACT]s), continuous `cannot_boost` with a boosted-unit filter
(`ab.cannotBoost`), filter `boosting`. "At the end of the battle" = `atStartOf('close_step')`, "at the
end of that turn" = `atStartOf('end_phase')` (CR 7.7.1.1 / 6.8.1.3). Shapes: `endOfTurnBottom`,
`callTillEndOfTurn`, `discardPump`, `revealTopCallG12`, `damageZonePump`, `guardShield`,
`endPhaseDropCall`, `placedPumpGrade3`, `cb2Plus4000`, `endOfBattleExchange`.

**BT08 done** (0.9.0, session 2026-10-09). New engine pieces: `exchange` step, `lose_chosen` step +
choice kind `ability` (UI prompt + both AIs), `boundBy` on bound cards + `boundBySource` filter,
`__cost<i>` bindings of paid costs + `ab.powerByCost`, `no_damage` restriction, filters `power` and
`sameNameAsAnotherUnit`, condition `dropped_from_rc_this_turn` (`TurnFlags.droppedFromRC`), `top_to`
bind. Shapes: `placedPump4000`, `endPhaseDropAbility`, `hitDiscardDraw`, `chainStarter`, `chainRide`,
`dropCallNamed`. `gen_set.py` spec option `QUOTE_SPLIT` for texts joined with `"[`.

**BT16 and BT17:** BT16 done (0.20.0); BT17 imported, not yet scripted.

## Phase 7 UI: current state

- Design: `docs/design/PHASE7_UI.md`. The user's choices are recorded as D-019: fixed 16:9 scaled stage, clan emblem plates, click + drag-and-drop, bundled Rajdhani/Orbitron fonts.
- Code in `app/`:
  - `app/main/main.cjs`: Electron, network blocked.
  - `app/renderer/` (React):
    - `engine.ts`: ctx, ME=0/AI=1, card meta, art path
    - `game/session.ts`: GameSession, which owns the state, runs the AI and turns events into log lines and effects
    - `game/interaction.ts`: pure highlight/click logic from legal actions
    - `game/describe.ts`: event log text
    - `board/`: Field, Hand, Panels, layout
    - `combat/Combat.tsx`: attack lines, battle HUD, check/trigger effects
    - `prompts/`: choice prompts for every kind, mulligan, card menu, skills, card details, zone viewer
    - `screens/BattleScreen.tsx`
    - `App.tsx`: stage, main menu, setup, settings
    - `styles.css`
- Scripts: `npm run ui:dev` (Vite in the browser), `npm run ui:build`, `npm run app` (build + Electron). `typecheck` now also checks `app/tsconfig.json`.
- **Verified:** typecheck and lint pass, `vite build` succeeds, the app launches in Electron, and the menu → setup → battle flow runs a real game (the board renders with art and the mulligan works).
- **Not verified yet:** the clicking/drag interactions, guard flow, choices, AI turns in the UI, and the game-over screen. No UI tests have been written yet.

## UI check results (session 2026-10-08, second pass)

- **Fixed:** stage scaling (the stage is now absolutely centred with `translate(-50%,-50%) scale(s)`; verified at 1600×900, 1024×576, 1920×1080, 1280×1024 and 1700×700).
- **Fixed:** the spinning tick ring orbited off-centre (`transform-origin: 50% 50%` on an SVG `<g>` whose viewBox is centred on 0,0). Now `transform-box: fill-box; transform-origin: center`.
- **Fixed:** the battle screen crashed ("l is not a function") whenever the battle log was open: Electron 44's `scrollIntoView` returns a Promise, which the log's effect returned as its cleanup. Regression test: `app/tests/log.test.tsx`.
- **Verified by driving the built app** (4 full games, all 4 starter decks): menu, setup, mulligan, ride, call by click and by drag-and-drop, superior call, attack + boost, guard, perfect guard cost, drive/damage check effects, hit/no-hit, choice kinds yes/no, circle, top/bottom, board units, hand cards, card grid (heal, choose 1 of N), card details (right-click and inspect mode), zone viewer, Move menu, game menu, battle log, game over, rematch. No console errors.
- **Not yet exercised:** intercept, Skills menu, `number` and `order_abilities` choices, legion/lock visuals (no BT01/BT02 starter needs them).
- Guarding with your last guardable card ends the guard step at once. That is the engine applying CR 7.4.1.2.3.1, not a UI bug.
- Battle log is now a pop-up (user's choice), opened from the Log action button or the game menu.
- Screenshot harness: `shot.cjs` (Electron, **offscreen rendering**: a hidden window returns stale frames). It lives in the session scratchpad; rebuild it if gone.

- **UI tests added** (`app/tests/`): `interaction.test.ts` (click/highlight logic), `session.test.ts` (four scripted full games through `GameSession` using the same click helpers as the board; determinism + replay), `log.test.tsx` (log crash regression).
- **Desktop shortcut** "Vanguard Sim" runs `npm run app` (minimised console; rebuilds then opens the app). The user has started UI playtesting.

## 0.7.0 (2026-10-08)

- Hard AI: `src/ai/smartController.ts` (+ `determinize.ts`, `evaluate.ts`). Tune with `npm run ai:bench -- 80` (about 60% vs Normal). Known gaps: it rarely attacks the right rear-guard on purpose, and its opponent model is the basic AI.
- Deck builder: `app/renderer/screens/DeckBuilder.tsx`, storage `app/renderer/decks/storage.ts`, text format `src/decks/text.ts` (tested). Main menu → Deck Builder.

## Pick up here next time

1. Fix anything the user reports from UI playtesting (ask for the seed).
2. Ask the user: BT03's three regional trigger differences (draw in Japanese, critical in English) — keep Japanese (current) or switch? See `docs/UNRESOLVED_RULINGS.md` "BT03 notes".
3. BT04 next (import → implement → test → report). The importer now pairs JP/EN printings by identity; if it reports ambiguous cards, compare the art and add `PAIRING_OVERRIDES`; real regional differences go in `REVIEWED_DIFFERENCES` with a reason.
4. Later milestones: starter decks for the new clans in the app (BT03 test decks are in `tests/sim/bt03Games.test.ts`), animation polish, deck builder, save/replay.

## BT03 notes (2026-10-08)

- English BT03 numbers cards differently from Japanese BT03 (English 026 Bloody Calf and 040 Circle Magus are English-only; everything after shifts). Card IDs follow the Japanese set.
- New engine pieces: `stepRide` shape (ride chains), `put_on_vc` step (Stil Vampir), `power` condition, `rest_chosen` cost, `notName` and `zone` filters, `bottom_in_order` step, `end_normal_ride` step.

## Gotchas

- Git sometimes fails with "Permission denied" on `.git/objects`; retry the command.
- Use the Write tool or Python scripts for multi-line edits; bash heredocs mangle quotes.
- Card art in `assets/cards/` is personal-use only (D-018): never commit it. Vite serves it via `publicDir`, so `dist/` contains it (also git-ignored).
- npm blocked esbuild's install script (allow-scripts). Vite and tsx still work.
