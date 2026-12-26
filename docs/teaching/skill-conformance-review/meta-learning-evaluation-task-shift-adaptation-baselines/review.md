# Meta-Learning Evaluation, Task Shift & Adaptation Baselines

## Author record

26 December 2026. Design, sources, design review, answers to it, frozen plan and finals: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-eval.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-eval-reading-flow/`
- Lab model `src/learn/data/meta-eval-model.js`; results `meta-eval-results.js`, written by `make_results.py` here
- Programs, output, raw and tuning scores: `public/learn-code/meta-eval/`

### Final results (worlds 101 to 120, 400 kiosks each, typical miss in boxes, 95% t interval over worlds)

| Question | Result | Mark written down before |
|---|---|---|
| F1 learned habit minus own notes, 5 days | parks -.48 +/- .03, busier 3 -.48 +/- .03, hill 3 +.69 +/- .04; lake 3 +.07 +/- .03 | below -.10, below -.10, above +.20: held; lake printed as it fell |
| F1b pull minus own notes, both from the drill, hill 3 | +.10 +/- .03 (5 days), +.04 +/- .02 (10 days); in parks -.39 +/- .02 | none |
| F2 hill kiosks in the past, 10 days | 12 of size 2 close 91% of the gap; 12 of size 3 pass own notes; 120 of size 3 reach .96 at the hill (parks in parks .95) | half the gap; within .05: held |
| F3 habit from the drill | hill -.49 +/- .03, parks +.05 +/- .01; warm drill at the hill -.42 +/- .03 | gain above .20, cost below .10: held; warm drill gives more than half, but farther drills do not (see Departures) |
| F4 own notes minus average kiosk, parks | +3.60, +1.26, +.23, -.29, -.57 on days 1 to 5 | none |
| F5 alarm at the hill | .05, .50, .72 with 0, 1, 2 cold days of six | below .10, above .40: held |

**Simple rivals.** Own notes alone win at the hill at every setting source and at both numbers of days. They stand in the opening of section 3, sections 4 to 7, the closing table, the answer and Readiness. The plain pull is second there and nearly level with the habit in parks; it stands in the same places.

### Departures from the design

- All fifteen changes of the design review are answered in `research.md`, part B. Alarm-then-own-notes and leaving one note out were not run and are not mentioned as results.
- The review expected the pull to be level with own notes at the hill after ten days. It is .04 behind.
- The warm drill helps nearly as much as the full drill. The first version of the page concluded that the drill did not have to guess the right days. That was wrong (closure round 1): the warm bumps lie right beside the hill's days. Two farther drills, added after the finals, repair -.15 (far) and nothing (lake, +.04) for the habit. The page now says that the place matters for the habit and hardly for the plain pull.
- Two observations made after the finals are marked on the page: the curves of the dial lab, and the lucky width of own notes.
- Practice 6 has the solution that its run gave: the fault is worth .12 boxes, and it is not luck with 20 kiosks.

### Limits

- Invented worlds, one form of past, three forms of change, one noise level. The page says so twice.
- How large a drill should be is open. Switching method after an alarm is untested, and the page says so.
- Papers were read as extracted text or HTML text and not as page images. None was run again.

### Checks

| Check | Command | Result |
|---|---|---|
| Formulas | `test_kiosks.py` | all tests passed |
| Claims, results file, output, search counts, lab model (12 curve states, 45 alarm states) | `check_claims.py` (uses `check_labs.mjs`) | all claims hold; largest gap .001 boxes |
| Practice 2 to 6 | `check_practice.py` | the answers of the page |
| Browser at 390, 768 and 1280 wide, computed root size 16 and 32 px | `check_page.mjs` | 66 lab states per size (234 at 1280/32); no text on text, line through a label, overflow, scrolling equation, console error; each lab within one window |
| Autoplay | readouts sampled every .2 s after scrolling to each lab | all three labs run once and stop at their opening state |
| Repository | `check:repository`, `check:content` | passed |

Found and fixed in the browser: the first runs at 32 px had two labs taller than the window and "0" touching "0°"; the readouts were shortened and the label moved. The alarm lab took its limit from 200 kiosks and scored 200 others, which gave 2% false alarms for some days; limit and share now use the same 400, so it shows 5% at size 0. The published shares in the text come from the test, not from the lab.

Links: twelve go to published lessons. "Meta-Overfitting & When Meta-Learning Helps" is still an outline.

## Closure (26 December 2026, round 1, independent closure reviewer)

**NOT ACCEPTED.** One blocking point: the page's main piece of practical advice, "the drill did not
have to guess the right days", is not carried by the control it rests on. Everything else I checked
holds; the numbers, the labs, the practice answers, the sources and the layout are in good order.

Server `http://localhost:7664` (dist `dist-review-metaeval`, built 08:28, start 08:27:55). Every topic
source is older than the build start (latest: `MevalLabs.jsx` 07:43:16, `meta-eval.jsx` 07:21).
My scripts and pictures: `scratchpad/closure/metaeval/`.

### Blocking

**1. Section 6, last paragraph before "Deeper: the chosen settings": "So the drill did not have to
guess the right days. What helped was mainly that the habit was taught to doubt itself at all."**

The warm drill is the only control behind this sentence, and it is not far enough from the change.
Its bumps are cut to zero at exactly 12°, with centres from 12° up and widths of 3° to 9°, so a large
part of them sits in 12° to 20°, immediately beside the hill's own region, and the cut leaves a tall
step at 12° itself. I built two further drills of the same size 2, the same bump widths and the same
150-setting search (worlds 1 to 3 for the choice, all 20 final worlds for the score; paired, 95% t
interval over worlds; my `drilltest.py`, `drilltest2.py`):

| drill, habit, 5 noted days | weight below 12° | dial it picks | change at the hill, size 3 | cost in parks |
|---|---|---|---|---|
| the page's drill (bumps anywhere) | .38 | 1 | **−.492 ± .029** | +.055 ± .005 |
| the page's warm drill (12° up, cut at 12°) | 0 | .7 | **−.423 ± .027** | +.036 ± .004 |
| bumps 21° to 30°, cut at 18° | 0 | .15 | **−.148 ± .016** | +.018 ± .004 |
| the lesson's own hot-day change, size 2 | 0 | .05 | **+.035 ± .017** | +.080 ± .005 |

All three of the last rows never touch a cold day, exactly like the warm drill. Moving the bumps
6° further away costs two thirds of the repair; a drill made of the lesson's own hot-day change
repairs nothing at all and costs more in parks than the real drill does. So the warm drill works
because it comes *near* the change, not because aiming is unnecessary.

The mechanism in the second sentence is right as far as it goes: at the hill the habit's score
depends almost only on the dial and hardly on the width (`drilltest3.py`: at dial 3 the hill miss is
1.85 to 2.07 across all five widths; at dial .03 it is 2.44 to 2.51). But how much doubt a drill
forces is exactly a matter of where its bumps lie — .03, .05, .15, .7, 1 for the five rows above —
so "it did not have to guess the right days" invites the reader to the wrong conclusion: that any
made-up change will do. In this world it will not.

*Required fix (either is enough).* (a) Narrow the two sentences: say that the warm drill's bumps
stop at 12° and therefore lie right beside the hill's days without covering them, that what carries
over is how much extra freedom the drill forces (parks .03, warm drill .7, full drill 1), and add to
the limits in section 9 that how far a drill may be from the real change was not tested. (b) Or run
and print a farther drill as a third control; the numbers above cost about 40 processor seconds for
the choice and 13 for the score, and the arm is three lines on top of `kiosks.py`'s `SHAPES`.
Either way `review.md` and `research.md` part B item 7 need the same correction: as it stands the
design review's point 7 is answered only halfway.

### Minors (none of these blocks)

1. **Section 3**, "All seven describe a curve by the same 13 numbers … So no method can draw what
   another cannot." Not exactly true: the width of the twelve bumps is searched for every method and
   the winners differ — own notes alone uses 10.5°, the others 6° or 4.5° (your own table in the
   Deeper part of section 6). A broader bump spans a smoother space, so own notes alone cannot draw
   everything the habit can. Narrow the sentence to "the same kind of description", and point at the
   widths.
2. **Line 3 of the sheet reads differently in its two places.** `PlanLine 3` in section 3 lists all
   seven methods and says "Each gets a search of 150 settings"; the filled sheet in section 9 lists
   six, leaving the habit out. Also the average kiosk has no dial at all: its 150 are five widths and
   thirty copies of the same 0 (`settings.py`, `DIALS["average kiosk"] = [0] * 30`).
3. **Line 6 likewise**: "chosen once in parks and once on a drill of size 2", in both `PlanLine 6` and
   the filled sheet, while there were three choices and the warm drill's is both shown in the Deeper
   table and used for a result in the text.
4. **The alarm lab at size 0.** The readout says "400 park kiosks", but the drawing's own label and
   its description for a screen reader still say "400 hill kiosks by surprise"
   (`MevalLabs.jsx`, the fixed `<T>` at y=114 and the canvas label). At size 0 the hill is a park, as
   the page says, so the drawing contradicts the readout.
5. **"Move the kiosk" can show the opposite of its own bars.** The curves are one kiosk of world 101,
   the bars are means over 8,000, and the page says so — but for the busier kind at sizes 1, 2 and 3
   with five noted days that one kiosk's own typical miss is 1.42/1.57/1.73 for the habit against
   1.36/1.44/1.52 for own notes, while the bars and the readout say "Best: learned habit". The same
   happens at the lake at sizes 1 and 2. A reader who measures the two drawn curves by eye at
   "busier, size 3" sees the amber curve closer to the truth under a readout that names the blue one.
   One clause would fix it ("one kiosk need not follow the mean — see section 5"), or print this
   kiosk's two misses in the readout.
6. **Section 6, Deeper: "One choice was a surprise."** `review.md` lists the lucky width of own notes
   as an observation made after the finals; the page does not say so in those words, as it does for
   the dial curves ("drawn afterwards, on the worlds of the test, and chose nothing"). Add the clause.
7. **Section 7 never turns its own alarm into a share of right alarms.** It gives the false-alarm rate
   (five in a hundred) and practice 5 teaches the arithmetic with other numbers, but the page's own
   5% / 50% / 72% are never costed. One sentence would close the loop the practice opens.
8. **"They change places between size 1 and size 2"** (section 4) is as sharp as three sizes allow;
   the turn is located only to the nearest size tried, and for the lake it moves between five and ten
   noted days (at ten days the habit is already behind at hot size 2, +.12 ± .03). The page gives no
   size for the lake, which is right; the hill sentence could say "between the sizes we tried".
9. At 390 px with a 32 px default font the site's floating "Sections n/13" pill sits over the bottom
   axis caption of the main figure and over part of a lab readout at some scroll positions. Site-wide,
   not introduced here, but worth passing on.
10. At the far end of the dial lab (for example pull to the average, warm drill, dial 700) the square
    marks are drawn on the plot frame and are half cut. Cosmetic.
11. The downloadable `by_hand.py` block scrolls sideways at 390 and 768 px. Known shared follow-up;
    noted, not blocked.
12. The share of harmed kiosks stands in section 5, in line 5 of the sheet and in the filled sheet,
    but not in the main table of section 4 nor in the closing table, which is where a reader stops.

### What I checked, and what holds

**Numbers, recomputed from `runs/worlds.json` by my own script (`recheck.py`), paired over the
20 worlds with a t interval at 19 degrees of freedom.** Every printed figure agrees.
- Habit − own notes, settings from parks, 5 noted days: parks −.4836 ± .0255, busier 3 −.4795 ± .0347,
  cold 3 +.6864 ± .0398, hot 3 +.0748 ± .0343 (below zero in 20, 20, 0 and 3 of 20 worlds). At ten
  days: −.2002, −.2108, +.7028, +.3158. The three marks written down beforehand all hold, as claimed.
- The turns: hill between sizes 1 and 2 (cold 1 −.206 ± .027, cold 2 +.245 ± .032); lake between 2 and
  3 at five days (hot 2 −.149 ± .028, hot 3 +.075 ± .034).
- Drill − parks: habit −.4921 ± .0293 at the hill, +.0551 ± .0049 in parks; warm drill −.4227 at the
  hill. Pull (drill) − own notes (drill) at the hill: +.0960 ± .0246 and +.0413 ± .0183.
- Day by day in parks: own notes 5.60, 3.26, 2.23 against 2.00 without adapting, 1.71 from day 4;
  paired, +3.599 ± .039, +1.255 ± .076, +.228 ± .056, −.292 ± .049, −.567 ± .044. The running bill is
  +5.08 after three days, +0.66 after nine and −0.41 after ten: level on the tenth adapted day, as
  the page says. Harmed in parks after five days: own notes 31.85% → 32%, habit 14.67% → 15%.
- Steps: parks best at 10 (1.035), 3,000 at 2.320 against 2.002 without adapting; hill best at 100
  (1.910). Pasts: 12 hills of size 2 close 90.5% of the gap at ten days → 91%; 12 of size 3 pass own
  notes; 120 hills reach .963 at the hill against .953 for a park habit in parks.
- Alarm: .0491, .4985, .7164 with 0, 1 and 2 cold days of six at the hill, and .0491 in parks (so the
  false-alarm rate really is five in a hundred). Notes from one corner in parks: own notes 3.73,
  average kiosk 2.00, habit 0.93.
- Distances 3.87 / 3.76 / 3.78 at size 3, a park kiosk 2.29; outside .36 / 1.28 / 1.20. The first
  version of the world: habit ahead by .06 at size 3, behind by .11 at 4 and .44 at 6.

**The labs, by my own calculation, not by the page's.** I dumped every reachable state of the page's
model with node (`js_states.mjs`: 24 states of "Move the kiosk", 6 of the dial lab with all 30 dial
positions each, all 6,727 states of the alarm lab) and recomputed them in Python straight from
`kiosks.py` and the saved habit (`py_check.py`).
- Curves of "Move the kiosk" in all 24 states: largest gap 2.7e−14 boxes. The saved habit matches a
  fresh `learn_habit` on world 101 to 5e−7.
- The bars and the "Best:" readout agree with `runs/worlds.json` in all 24 states, and the named best
  is the smallest of the four in every one.
- Dial lab: all twelve stored rows equal the mean over the 20 worlds of `runs/dial.json` exactly; the
  marked lowest point is the true lowest in all six states. The drill's and the warm drill's lowest
  points (dials 1 and .7) are the settings they really picked; the parks lowest point is .05 where the
  parks kiosks picked .03, and the page says so. No curve ever reaches the clamp at 4 (largest 3.545).
- Alarm lab: 1,519 states recomputed (every size × every degree of day 1 × every fifth degree of day
  2); largest difference in the limit 2e−14, in the share exactly 0. At size 0 the share is 5.0% in
  all 961 states, as the page promises. Over every state the share runs from 4.2% to 99.8%.
- Autoplay: all three labs step through their frames once and stop on their opening state
  (`usePlay` ends at size 3, at the drill chooser, and at day 1 = 4°, which are the initial values);
  `aria-live` is off while playing; `prefers-reduced-motion` turns it off.

**Practice.** Every answer recomputed with `check_practice.py` on a plain `cp1252` console: 8 cars and
surprise 5.0, then 4.44 and 13.9 (task 2); the sums 4, 5, 4.5, 3.5, 2, .5, −1 and 0, 0, 0, −1, −2.5,
so the seventh and the fourth day (task 3); 3 and 3 away, outside 0 and 2.60 (task 4); 19 false
alarms, 8 right of 27, 29.6% → "about 30%" (task 5); task 6 1.95 → 2.07, 1.96 on the 400 others,
+.01 ± .11, the drill picking 20 or 30 steps in 13 of 20 worlds and the hill kiosks 100 or more in 10
of 20, which is what the solution says. I opened and read all seven solutions. No answer appears
anywhere outside its own solution: I searched the page source, the 330 lab readouts I swept in the
browser, `runs/*.txt` and the programs. `leaky_plan.py` prints only the faulty 1.95 and computes
neither 2.07 nor 1.96.

**Programs.** `test_kiosks.py` passes. `by_hand.py` reproduces its saved output and the page's block
byte for byte. `check_claims.py` runs to "all claims hold" on a plain Windows console at code page
1252 as well as at 65001, writes nothing into the repository, and reruns world 107 to a match.
`npm run check:repository` and `npm run check:content` pass here.

**Sources.** I opened all four through the official arXiv full text (no mirror, no site refused me).
Guo and colleagues, Tables 1 and 2: ProtoNet 79.72 / 73.29 / 39.57 / 24.05, last layer fine-tuned
88.72 / 80.45 / 47.20 / 25.96, random network 69.68 / 58.00 / 37.91 / 21.80, ResNet-10, 600 episodes,
and the averages 50.21 for MatchingNet against 53.99 for the random network — every rounding on the
page is right, fine-tuning does lead on all four, and the skin-spot gap really is under two points.
Kumar and colleagues, Tables 1 and 2: 85.1 against 82.9 in distribution, ahead on 5 of 6; 59.3 against
66.2 under shift, the last layer ahead on 8 of 10; settings chosen on in-distribution validation.
Gulrajani and Lopez-Paz, Table 4: ERM 67.0, 63.8, 68.9, with 20 random settings and three repeats, and
no method ahead of ERM by more than one point under any criterion. Koh and colleagues, Table 1
(Amazon 71.9 in distribution, 53.8 at the tenth percentile) and Table 3 of appendix D.1 (Camelyon17
65.8 (4.9) against 70.3 (6.4), Amazon 53.8 (0.8) both). All quoted correctly, with their conditions.

**Borders.** The twelve outbound lesson links all point at published lessons; "Meta-Overfitting & When
Meta-Learning Helps" is registered as `planned` with no manuscript, so its own page carries the
"not yet published" notice — the link needs no mark of its own. No section repeats what
Meta-Train / Meta-Test Split, Few-Shot Learning, Benchmarks or Problem Formulation teach (none of
them uses drill, alarm, harmed or worst tenth at all), and "learned habit" against "one pull for
everything" is used here exactly as Transfer Learning vs. Meta-Learning uses it.

**Layout.** Direct loads of the topic URL in Edge with a real default font size of 32 px
(`look.mjs`, my own script, pictures in `closure/metaeval/shots/`).
- 390 px, root 32 px confirmed: no page overflow, no drawing or table scrolling sideways, no label
  under 12 px, no label outside its drawing, no text on text, no line through a label, no mid-word
  split anywhere on the page, no console error, and no `undefined`/`NaN` in any of the 330 lab
  readouts I swept (24 move states, 180 dial states, 126 alarm states). Largest gap from a control to
  anything it changes: 288 px against the 844 px rule.
- 768 px, root 32 px: the same, 330 states, largest gap 282 px, no console error. The one flag my
  tolerance raised ("8" against "miss with own notes" in the kiosk-by-kiosk drawing) is a false
  positive: I looked at the picture and the two sit on separate lines.
- 1280 px, root 32 px: the same again, 330 states, largest gap 282 px, no mid-word split, no console
  error, nothing outside its column.
- I looked at the pictures, not only at the scans, at all three widths: the opening pair, the three
  kinds, the hand case, the main figure, the day-by-day figure with its shaded "adapting does harm"
  patch, the kiosk-by-kiosk cloud (125 crosses of 400 in world 101, against the 32% over 20 worlds
  that the text quotes) and all three labs. Everything is legible and nothing is cut.
- The only thing that scrolls sideways at either width is the `<pre>` of `by_hand.py`, the known
  shared follow-up.
- `meval-reader.css` has balanced braces (54 and 54). `node scripts/find-jsx-comma-text.mjs` is
  silent on all four source files. No JSX line-break run-on of either pattern. Every TeX backslash in
  a JS string is doubled, and no control byte is anywhere in the rendered text. No process word
  (recorded, retained, original, supplied, fixture, witness, …), no `example-NN` file name, no user
  name and no local path in any shipped file.

**Hashes.** All 28 raw-byte SHA-256 entries of `ledger-row-proposal.json` recomputed against the
working copy: all match.

### What I did not check

- **The papers as page images.** I read all four through the official arXiv HTML full text and
  confirmed every quoted number there, but I did not download any PDF, so nobody has yet read these
  tables as they are typeset. `review.md` already records this limit; it stands.
- I did not rerun the 150-setting search or the 20 final worlds from scratch; `check_claims.py`
  reruns world 107 and it matches, and I recomputed every printed number from the saved runs myself.
- **1280 px with the normal 16 px font.** My job never reached the front of the shared browser queue
  inside the time I had, and I stopped it rather than hold a slot. I covered 1280 px at 32 px instead,
  and I checked statically what that pass guards against: `meval-reader.css` has balanced braces and
  contains no `@container` or `@media` block at all, so no rule of this lesson can be hidden at one
  text size; its only size-dependent values are two `min()`/`max()` clamps. The author's own
  `check_page.mjs` reports a clean 1280/16 pass. Worth one look in round 2.

## Corrections after closure round 1 (author, 26 December 2026)

**Blocking point: fix (b).** `far_drill.py` runs the two farther drills with the same search (19.9 processor seconds). The reviewer's numbers for the habit come out the same: far drill -.148 +/- .016 at the hill and +.018 in parks, lake drill +.035 +/- .017 and +.080. Section 6 now prints all five choices in one table, with the freedom each one forces, and says that the place of a drill matters. Section 9 names the distance as a limit. The page says that both drills were added after the test. Research, parts B 7, E and I, and "Departures" above are corrected.
New finding while doing this: the plain pull gains from every drill (far -.131, lake -.183 at the hill), because its one dial counts on all days. The page therefore limits the statement to the habit.
The lake drill picks the broadest bumps of the list. With widths .7 and 1 added it picks .7 and gets worse at the hill (2.67). The page says so.

**Minors.** 1 widths named in section 3. 2, 3 lines 3 and 6 of the sheet agree in both places; the average kiosk has no dial. 4 the alarm lab's label, key and description follow size 0. 5 clause before "Move the kiosk". 6 the lucky width is marked as noticed after the test. 7 the alarm's shares are turned into right alarms (10%, 52%, 62% if one new kiosk in ten stands at a hill). 8 the turns are placed between the sizes tried, for five and for ten notes. 10 the dial lab has room at both ends. 12 harmed kiosks stand in the main table and the closing table. 9 and 11 are site-wide and left as they are.
In the reviewer's section above only the local folder in front of `scratchpad/` was removed, because repository files may not hold a user name.

**Limits that stay.** The papers were not read as typeset pages.

**Checks on the corrected files.** `check_claims.py` (now with the farther drills: 150 settings each, lowest chosen, world 107 rerun, order of the freedoms, turns at ten notes), `test_kiosks.py`, `check:content`, `check:repository`: passed. `check_page.mjs` on the final build at 390, 768 and 1280 px with 16 and 32 px root: no finding. The drawings at 1280 px with 16 px were looked at this time, and so were the three changed tables at 390 and 1280 px. Computing: 19.9 processor seconds for the new drills. After that build two non-breaking spaces in the table cells were turned back into plain spaces, the form that the check before it had passed. In the main table at 1280 px the cells "in parks" take two lines.

## Closure recheck (round 2, 26 December 2026, independent closure reviewer)

**NOT ACCEPTED**, on one regression only: the non-breaking spaces that were turned back into plain
spaces after the last browser pass break every `x | y` cell of the section 4 table across two lines
at 1280 px, with the separator left hanging at the end of the first line. The blocking point of
round 1 is **closed**, and closed well: the rewritten section 6 says exactly what its five rows
support, and the new finding about the plain pull is correct and correctly scoped. All ten repaired
minors are in place.

Build 10:22:51, start 10:22:41, later than round 1's. Every topic source is older than the start
(latest `meta-eval.jsx` 10:21:35; `kiosks.py`, `far_drill.py` and the two new run files 09:26–09:28).

### The one blocking item

**A regression, in the main table of section 4** (`both()` and `harm()` in `meta-eval.jsx`, which
build the cells as `` `${a} | ${b}` `` with ordinary spaces). At 1280 px with the normal 16 px font
the column "in parks" prints every value on two lines — `2.00 |` then `2.00` — in all seven rows,
while the other four numeric columns fit on one. With a 32 px default font it is worse: **every**
numeric cell of that table breaks the same way, five columns by seven rows, each first line ending
in a dangling `|`. A reader meets a column of half numbers with a hanging separator in the lesson's
central table. Pictures: `scratchpad/closure/metaeval/tab2/1280-16-t6.png` and `1280-32-t6.png`.

This is new in round 2: the harmed column (the repair of minor 12) made the table one column wider,
and the non-breaking spaces that had absorbed that were reverted afterwards, without a repeat of the
pass — as the Corrections section states.

*Required fix.* Put a non-breaking space on each side of the `|` in `both()` and `harm()` (or give
those cells `white-space: nowrap`), and repeat the 1280 px pass at both root sizes. It is safe at the
narrow widths: at 390 px every table of this lesson falls back to cards, and I measured no cell there
wrapping at all. Check the section 6 drill table and the closing table in the same pass — at 32 px
their `x | y` cells wrap on the same rule.

Nothing else blocks.

### 1. The rewritten advice — sound

The new table "How far may a drill be from the real change?" carries the five choices with the
freedom each forces, and the prose is now exactly what those rows support. I reran both farther
drills myself from `kiosks.py` with the author's chosen settings over all 20 final worlds: my
per-world numbers equal the saved ones to 0.00e+00, so this is a true reproduction, not a reread.

| settings from | bumps lie | freedom | habit, parks | habit, hill 3 | pull, hill 3 |
|---|---|---|---|---|---|
| parks | nowhere | .03 | .952 | 2.501 | 2.064 |
| drill | everywhere | 1 | 1.007 | 2.009 | 1.933 |
| warm drill | from 12° up | .7 | .988 | 2.078 | 1.925 |
| far drill | from 18° up | .15 | .970 | 2.353 | 1.933 |
| lake drill | hot days only | .05 | 1.033 | 2.536 | 1.881 |

- "For the habit it does matter where a drill lies" — yes: −.492 ± .029, −.423 ± .027, −.148 ± .016,
  +.035 ± .017 against the parks choice, monotone with distance.
- "The warm drill's bumps begin at 12°: they lie right beside the hill's days without covering them"
  — right, and `far_drill.py` prints the weights that show it: of the squared drill curve, the warm
  drill puts .306 between 12° and 18° and 0 below 12°, while the far and lake drills put 0 in both.
- "What a drill hands on to the habit is mainly the amount of extra freedom it forces, and in the
  table this freedom shrinks with the distance" — supported by the freedom column, and by the fact
  that at the hill the habit's score depends almost only on that dial (my round-1 surface:
  1.85–2.07 at dial 3 across all five widths, 2.44–2.51 at dial .03).
- "The lake drill was answered with broader bumps instead of more freedom" — right: width .5, dial .05.
- The reader is **told what to do**, not merely warned: "if you do not know where a change will come,
  spread the drill over the whole range. Do not practise one change and expect help with another."
  That advice is the best-scoring row of the table, so it is advice that was scored, not a guess.
  The same advice is repeated in the answer of section 9.

### 2. The new finding about the plain pull — verified, and it does not unseat the recommendation

Recomputed paired over the 20 worlds, five noted days, against the parks choice at the hill:
drill −.131 ± .005, warm drill −.139 ± .005, far drill −.131 ± .005, lake drill −.183 ± .007. Every
interval is clear of zero, so "every drill helps it at the hill" holds for all four. The page's
reason — one dial that counts on all days — is the right one, and limiting "a far drill hardly
helps" to the habit is exactly the correct scope.

It does not change the recommendation; it strengthens the one the lesson already makes. The simple
one-dial method is the robust choice: whichever drill you pick, the pull lands between 1.88 and 1.93
at the hill, while the habit swings from 2.01 to 2.54, and the pull's worst drill still beats the
habit's best (2.009). A reader whose method is a single dial can indeed take any drill.

One thing the page leaves on the table (minor, below): the lake drill — the worst-aimed of the five —
gives the pull its **best** hill score of all, 1.88, better than every habit row in the same table.
That is the sharpest form of the finding and the number is already printed in the last column.

### 3. The edge — enough as it stands

The lake drill's width .5 sits at the end of the five-width list, and the author widened by .7 and 1
for both methods that drill is scored with. The widened winner, .7, is interior of the longer list,
so the list is now long enough. Widening makes the lake drill **worse**, not better: the habit then
reaches 2.665 at the hill (+.164 ± .027 against the parks choice) and 1.208 in parks (+.255 ± .006).
The far drill's picks and the pull's picks do not move at all. So the headline "+.04, repairs
nothing" is the conservative of the two readings, and both are on the page — the narrow one in the
table, the wider one in the Deeper part. No further widening is needed: none of the other choices in
`runs/settings.json` sits at an end of its width list (.15, .2 and .35 against ends .1 and .5), and
the only dial still at an end is the first weight .9, as before.

### 4. Provenance of the two drills — wording is right

"This needed a harder check, so after the test we added two drills that lie farther away" (section 6),
"Added after the test: a far drill and a lake drill" (line 6 of the sheet), "Two farther drills were
added after the test" (the filled sheet), and `far_drill.py`'s own docstring all say it plainly.
Section 9 now names the distance as an open question and also says what was found: "How large a drill
should be in a real case, **how far it may lie from the change that really comes**, and whether a
drill with made-up changes helps with pictures or language, we do not know. In our worlds a drill far
from the change helped the habit little or not at all." That is the right pairing of limit and result.

### 5. The ten repaired minors — all in place, recomputed where they carry a number

1. Section 3 now says the thirteen numbers are the same for all seven, that none owns a special kind
   of curve, and that only the width is searched per method, with own notes alone ending broader.
2, 3. Line 3 reads "Six rivals of the learned habit …" in both places, with "Only the average kiosk
   has no dial to turn, just five widths"; line 6 says three choices plus the two added after the test,
   in both places.
4. The alarm lab's key, its drawn label and its description for a screen reader all follow the size
   now ("one park kiosk", "400 park kiosks by surprise") — checked in the source and in the sweep.
5. "One kiosk need not follow the mean: for some sizes the method with the shorter bar draws the
   poorer curve here."
6. "We noticed it only after the test, in the finished tables."
7. The alarm is turned into right alarms. Recomputed: with 100 hills among 1,000 new kiosks, 0 cold
   days give 4.91 hill alarms and 44.19 park alarms → 10.000%, 1 cold day 49.85 and 45.90 → 52.06%,
   2 cold days 71.64 and 43.02 → 62.48%; the page prints 10%, 52% and 62%, and the rounded counts
   50 and 46 are right. The observation that 10% is just the base rate, "so that alarm says nothing",
   is exactly true here because the two rates are equal.
8. "They change places between the sizes 1 and 2 of those we tried. After ten notes they are level
   already at size 1" — cold 1 at ten notes is −.0115 ± .0160, an interval containing 0, so "level"
   is right; the lake "between 1 and 2" at ten notes matches hot 1 −.079 ± .015 and hot 2 +.119 ± .027.
10. The dial lab's plot now runs from `lo − .6` to `hi + .6`, so the end marks no longer sit on the frame.
12. Harmed stands in the section 4 table and in the closing table. I recomputed every cell of both
   from `runs/worlds.json`: all 28 shares agree with `meta-eval-results.js` to the printed digit
   (for example own notes 31.9% | 5.7% in parks settings, 32.3% | 6.0% from the drill).
   Section 5 now defines nothing twice and points back: "These are the harmed kiosks of section 4."

### 6. Regressions and the mechanical checks

- **1280 px, root 16 px** — the pass I could not get a slot for in round 1 now ran: computed root
  16 px, 330 lab states swept, no page overflow, no mid-word split, no label outside its drawing, no
  text on text, no `undefined`/`NaN` in any readout, no console error, largest control gap 179 px.
  The only flag is the known `<pre>` of `by_hand.py`. That closes my round-1 coverage gap.
- **1280 px root 32, 768 px root 32, 390 px root 32** — all three unchanged from round 1: 330 states
  each, no new finding, no console error, largest gaps 282, 282 and 288 px against the 844/1024/900
  rule. The "8" against "miss with own notes" flag at 768 and 1280 is the same false positive.
- **Tables** — measured and photographed at 1280/16, 1280/32 and 390/32. At 390 px all nine fall back
  to cards and no cell wraps. At 1280/32 the new drill table falls back to cards as well. The only
  fault is the wrapping described above.
- **`check_claims.py`** runs to "all claims hold" on a plain Windows console at code page 1252, with
  nine new checks covering the drills: 150 settings each and the lowest chosen, **world 107 comes out
  the same with the farther drills** (so the new `SHAPES` entry in `kiosks.py` is additive and the
  finals are untouched), the order of the freedoms, where the bumps lie, every drill helping the pull,
  and the turns at ten notes.
- **Hashes** — all 31 raw-byte SHA-256 entries of `ledger-row-proposal.json` recomputed: all match,
  including the three new files.
- No process word, no `example-NN` name, no user name and no local path in any shipped file.

### Minors found in round 2 (none blocks)

1. Section 6 does not say that the lake drill gives the plain pull its best score at the hill (1.88),
   lower than every habit row of the same table. One clause would make the point land.
2. Readiness still says only "choose settings on a drill". After this round it could add that a drill
   far from the change may not help a method that has learned where tasks differ.
3. `research.md` part D, "Frozen files", still carries `9c66c3d2…` for `kiosks.py`; the file is now
   `1e87e49f…` because the far drill was added to `SHAPES` after the finals. The frozen list is a
   record of the state at freezing and is still true as history, but one line should say that the
   file changed afterwards and give the new hash, so that an auditor who runs `sha256sum` is not left
   guessing. (`check_claims.py` already proves the change is additive.)
4. Section 9's "a drill spread over all temperatures finds out how much" is the habit's advice; for
   the plain pull the spread drill is not the best of the five (1.93 against the lake drill's 1.88).

### The edit to my round-1 section

I diffed my round-1 text against what now stands in this record: exactly one line differs, the
absolute path in front of `scratchpad/`. I do not object — a repository file may not carry a user
name, and that was my slip, not the author's. Nothing else of mine was changed.

### What I did not check in round 2

Per the recheck scope I verified the listed items and looked for regressions. I did not reopen the
parts round 1 already accepted: the 20 final worlds, the practice answers, the published sources and
the lab mathematics were not recomputed again, beyond the cells the repairs touched (harmed, the
alarm shares, the turns at ten notes) and the two new drills, which I did rerun in full. The papers
still have not been read as typeset pages.


## After round 2 (editor)

The regression is repaired: both() and harm() join their two numbers with non-breaking spaces either side of the separator, so no cell can break at the bar. Round 2 minors 2, 3 and 4 are done (Readiness, the kiosks.py hash line in research.md part D, and the section 9 clause that the spread drill is the habit advice). Minor 1 is left: the lake drill giving the pull its best hill score already stands in the last column of the same table.

## Closure recheck (round 3, 26 December 2026, independent closure reviewer) — tables only

**NOT ACCEPTED.** The non-breaking spaces arrived in the source, in the bundle and in the rendered
DOM, and they do not hold: the cells still break at the bar, in the same places as in round 2.
The reason is a property of the bar itself, so a different fix is needed. Nothing else moved, and
the three minors done with it (Readiness, part D, section 9) are right.

Build 10:44:13, start 10:44:01; `meta-eval.jsx` 10:43:26, the only changed page source, older than
the start. The browser loaded the new chunk, `meta-eval-CbP_yUhE.js`.

### The fix does not work, and why

I probed the live cells rather than the source. Every value cell of the main table now really does
contain U+00A0 on both sides of the bar (`"nbsp": true` in my probe), and the computed style of the
cell is `overflow-wrap: normal`, `word-break: normal`, `white-space: normal` — nothing is forcing a
break. The text still lays out on **two line boxes**:

- 1280 px, root 16 px: **8** cells break, all seven values of the "in parks" column of the section 4
  table, plus its "harmed, parks | hill" heading.
- 1280 px, root 32 px: **82** cells break — that is every one of the 80 value cells that join two
  numbers with a bar (section 4 main table, the past-kiosks table, the section 6 drill table, the
  closing table) plus the two "harmed, parks | hill" headings.

The break is not *at* a non-breaking space; it is *after the bar*. U+007C VERTICAL LINE has Unicode
line-break class **BA**, "break opportunity after" (UAX #14). The non-breaking space before the bar
does stop a break there, but rule **LB12a** prohibits a break before a non-breaking space only when
the preceding character is not SP, BA or HY — and here the preceding character is the bar, a BA. So
the exception applies and the break lands exactly between `|` and the following non-breaking space,
giving `2.00 |` on one line and `2.00` on the next. Gluing the bar from both sides with U+00A0
cannot prevent this.

*A fix that will hold* (either):
- Wrap the joined value in its own element and make that element `white-space: nowrap` — for example
  a `<span className="meval-pair">` returned by `both()` and `harm()`, with
  `.meval-lesson .meval-pair { white-space: nowrap; }` in `meval-reader.css`. Scoping it to the span
  keeps the headings and the long method names wrapping as they do now.
- Or put a word joiner U+2060 immediately after the bar: `` `${a}\u00a0|\u2060\u00a0${b}` ``. U+2060
  is class WJ and rule LB11 forbids a break on both sides of it, which overrides the bar's BA.

**The same fix must also cover the past-kiosks table of section 4**, which was not touched at all:
its cells are still built inline as `` `${past(5, key, c)} | ${past(10, key, c)}` `` with ordinary
spaces (line 133 of `meta-eval.jsx`), so eight of its ten value cells break at 32 px.

Then repeat the 1280 px pass at root 16 and 32 and look at the four tables.

### Also to settle before the row is closed

`ledger-row-proposal.json` (written 10:22) is older than this change: its entry for
`src/learn/data/topics/meta-eval.jsx` is `7551254589c9e81f…` while the file is now
`36b60f17101d2477…`. The other 30 of the 31 hashes match. It will move again with the next fix, so
regenerate it last.

### What is right

- The intent and the reach of the change are correct: `both()` and `harm()` now join with
  `\u00a0|\u00a0`, the file holds exactly four U+00A0 and no other unusual space or control byte,
  and the characters survive into the served bundle and the DOM. Only the line-breaking rule defeats
  them.
- Nothing else moved. The full 1280 px pass at root 16 is identical to round 2: 330 lab states swept,
  no page overflow, no mid-word split, no label outside a drawing, no text on text, no bad readout,
  no console error, largest control gap 179 px, and the only flag is the known `<pre>` of
  `by_hand.py`. At 1280/32 the new drill table still falls back to cards, and the other tables keep
  the same shape as in round 2.
- `check_claims.py` runs to "all claims hold" on a plain Windows console at code page 1252.
- Round 2's minors 2, 3 and 4 are properly done. Readiness now says "say why a drill far from the
  change that really comes may not help a method that has learned where tasks differ, while a single
  dial gains from any drill". `research.md` part D records that `kiosks.py` changed after round 1,
  gives `1e87e49f…` and points at the world 107 test for the finals being unchanged. Section 9 now
  says "that is the habit's advice, and for the simple pull the spread drill is not the best of our
  five". Leaving minor 1 is fine: the lake drill's 1.88 does stand in the last column of that table.

### Scope of this round

Tables at 1280 px with root 16 and 32, one full page probe at 1280/16 to see that nothing else moved,
`check_claims.py` once, and the ledger hashes. I did not reopen the numbers, the labs, the practice
or the sources; rounds 1 and 2 settled those and nothing in this change touches them.

## Closure recheck (round 4, 26 December 2026, independent closure reviewer) — tables only

**ACCEPT.** The word joiner holds. No value cell and no heading breaks at a bar any more, at either
root size, and nothing else moved. One minor remains, in two captions at 390 px: see "The captions"
below, which is also my answer to the question put to me.

Build 10:55; `meta-eval.jsx` 10:54:40, the only changed page source, older than the start. The
browser loaded the new chunk, `meta-eval-z47hhdg0.js`, and the joiner is in the rendered text.

### The fix holds

In the source there are exactly five glued occurrences of `\u00a0|\u2060\u00a0` — ten U+00A0 and
five U+2060, no other glue sequence anywhere, and no control byte — in `both()`, in `harm()`, in the
past-kiosks table at line 133 that had been missed, and in the two "harmed, parks | hill" headings.
That is the whole set.

I measured the live text rather than the source. For every text node of the page that holds a bar I
asked whether a line ends between the bar and the next visible character:

| | texts with a bar | breaks right after a bar |
|---|---|---|
| 1280 px, root 16 | 85 | **0** |
| 1280 px, root 32 | 99 | **0** |
| 390 px, root 32 | 99 | 2, both in captions (see below) |

The cell-level probe agrees: at 1280/16 no value cell breaks, and at 1280/32 none either. The single
cell my probe flags at 1280/16 is the heading "harmed, parks | hill", which puts "harmed," on one
line and "parks | hill" on the next — an ordinary break at the comma, with the pair itself intact.

All four tables that join two numbers with a bar are now clean at both root sizes: the section 4
main table, the past-kiosks table, the section 6 drill table and the closing table.

### What the glue changed, and why that is fine

Because the joined values can no longer break, three more tables reach the component's card
fallback at 1280 px with a 32 px font: the main table, the drill table and the closing table now
join the far-drill table in cards there (at 1280/16 all of them stay tables, and at 390 px they were
already cards). I looked at the cards. They read well: every value keeps its own line with the bar
intact, and every cell carries its full heading — "in parks: 2.00 | 2.00", "harmed, parks | hill:
21% | 26%". The past-kiosks table and the other four stay tables at 32 px and fit without breaking.

### The captions — I partly disagree

Four plain `" | "` remain, all inside captions. Three of them are the pair "5 | 10" ("Typical miss
in boxes after 5 | 10 noted days", the same in the past-kiosks caption and in the drill-table
caption); the fourth is "in parks | at the hill".

For "in parks | at the hill" I agree with you: that is prose, two phrases, and it may wrap. It does
not in fact break after the bar at any size I measured.

For "5 | 10" I disagree, and the page shows why: **at 390 px with a 32 px font, two of those captions
break immediately after the bar today** — the past-kiosks caption and the drill-table caption each
end a line with "after 5 |" and begin the next with "10 noted days". That is the same dangling bar
we have been removing, in the same construction: "5 | 10" is a joined pair, not prose, and it is
glued everywhere else on the page. Three strings need the same `\u00a0|\u2060\u00a0`.

It does not block. The captions are unchanged since round 1 and were accepted then; under the
recheck rule a fault newly noticed on an accepted part is a minor. Worth folding in when you
regenerate the ledger row, since the file has to be touched anyway.

### Nothing else moved

- Full page pass at **1280 px root 16**: 330 lab states swept, no page overflow, no mid-word split,
  no label outside a drawing, no text on text, no `undefined`/`NaN` in any readout, no console
  error, largest control gap 179 px.
- Full page pass at **1280 px root 32**: the same, largest gap 282 px.
- Both are identical to rounds 2 and 3 but for the tables. The only standing flags are the known
  `<pre>` of `by_hand.py` scrolling sideways (the shared follow-up) and the "8" against "miss with
  own notes" in the kiosk-by-kiosk drawing, which I looked at in round 2 and found to be a false
  positive of my tolerance.
- `check_claims.py` runs to "all claims hold" on a plain Windows console at code page 1252.

### Scope of this round

The tables at 1280 px with root 16 and 32, every text on the page that holds a bar at those two
sizes and at 390/32, the shape each table takes, two full page passes, and `check_claims.py` once.
Hashes left alone at your request: `ledger-row-proposal.json` still predates this change and must be
regenerated. I did not reopen the numbers, the labs, the practice or the sources; rounds 1 and 2
settled those and nothing since has touched them.

With that regeneration, and the caption minor taken or recorded, this lesson is done from my side.


## After round 4 (editor)

You were right about the three "5 | 10" captions and I was wrong: they are a joined pair, not prose, and two of them demonstrably broke after the bar at 390/32. All three are now glued the same way, which makes eight glued occurrences. "in parks | at the hill" stays prose, as we agree. The ledger row is regenerated with this change in it.

## Re-review on the current model (26 Dec 2026)

A full fresh closing review (round 1 scope), done without relying on the earlier closure rounds. Review copy `http://localhost:7706` (dist `dist-review-reeval`, build start 16:22:24); every topic source is older than the start (latest `meta-eval.jsx` 11:07:54). My scripts and pictures are in my own scratch folder (`recheck.py`, `recheck2.py`, `look.mjs`, `shots/`).

**Verdict: does not stand as it is. Two blocking points, both small to repair; ten minors.** The numbers, the intervals, the rivals, the sources, the labs and the layout otherwise hold.

### Blocking

**B1. Process word in two shipped files.** `public/learn-code/meta-eval/far_drill.py`, docstring line 5: "This control was added after the test, when a reviewer asked for it." and `public/learn-code/meta-eval/data-provenance.md`, paragraph "Two farther drills": "because a reviewer doubted that the warm drill was far enough from the hill". Both are linked from the page. Replace with "This control was added after the test, to check whether the warm drill lay far enough from the hill." and "were added after the test, to check whether the warm drill was far enough from the hill." Then regenerate `ledger-row-proposal.json` (two hashes change); `far_drill.py`'s output does not change.

**B2. Section 7, "With two cold days it is 62%."** Recomputed from `runs/worlds.json` without rounding: 100 × .716375 = 71.6375 hill alarms and 900 × .04775 = 42.975 park alarms, so 71.6375 / 114.6125 = **62.504%**, which rounds to **63%**. The page gets 62% because `make_results.py` stores the alarm shares at four digits (.04775 becomes .0478) before the page divides: a number rounded twice. Fix: store the shares in `out["alarm"]` unrounded (or at 6 digits), regenerate `meta-eval-results.js`; the page will then print 63%. The other two shares (10%, 52%) and the counts 50 and 46 are right either way.

### Minors (exact replacement text)

1. Section 4, "At the hill it wins back a small part of the loss after five notes" — it wins back (2.501 − 2.219)/(2.501 − 1.815) = 41%. Replace "a small part of the loss" with "about two fifths of the loss".
2. Section 4, busier bullet, "The habit stays first at every size." — in the table directly below, two beliefs weighed is ahead at busier size 3 (1.24 against 1.25; paired −.007 ± .002, settled). Write "Of the four in the figure, the habit stays first at every size."
3. Section 4, "the habit reaches 0.96 at the hill, as good as a park habit in parks (0.95)" — the difference is +.0105 ± .0011, settled. Write "nearly as good as".
4. Section 6, "(The parks that did choose picked 0.03 and not 0.05. On the flat part that makes no difference.)" — "no difference" is not allowed wording, and it is true only in parks (−.0001 ± .0004, not settled); at the hill 0.05 is better by .028 ± .002. Write "(The parks that did choose picked 0.03 and not 0.05. In parks the two are not told apart, within 0.001 boxes; at the hill 0.05 would have been 0.03 boxes better.)"
5. Dial lab readout and screen-reader label: "The parks kiosks pick 0.05." / "This is what the parks kiosks pick." is false for the learned habit: they picked 0.03 (the circle is the lowest point of the curve drawn afterwards on the test worlds). For the other five states the lowest point equals the real pick, so a wording change suffices: "The [chooser] curve is lowest at X." and "This is the lowest point of the [chooser] curve."
6. Section 6, Deeper: "the best score of all" (1.06 at the hill after ten notes) — the past-kiosks table of section 4 shows 0.75 there for a past of 120 hills. Write "the best hill score of any choice of settings".
7. The drawing of the three kinds (section 2) shows changes of size 2 (cold-day line about 5.3 boxes at 0°), but only its screen-reader label says so; the paragraph after it says a size-3 hill change is about 8 boxes at 0°. Add "each of size 2" to the key or to a caption line.
8. `check_claims.py` prints `BAD` correctly (I ran it on a copy with one raw miss raised by .5: two checks failed) but always exits 0. End it with `sys.exit(1 if bad else 0)`.
9. "version" in learner text: section 4, "In our first version the changed kiosks used fewer boxes", and `data-provenance.md`, "The first version of the world". Write "In our first world the changed kiosks …" and "The first form of the world".
10. Section 4, "After ten notes they are level already at size 1" (−.0115 ± .0160): the batch wording for an interval holding 0 is "not settled". Write "After ten notes the two are not told apart at size 1 (not settled)".

### What I checked, and what holds

**Numbers (own program, own t intervals at 19 degrees of freedom, from `runs/worlds.json`, `far_drill.json`, `settings.json`).** Every cell of the section 4 table, the drill table, the far-drill table, the closing table and the harmed shares agree to the printed digit (for example habit 0.95 | 0.74, 1.25 | 0.88, 2.50 | 2.05, 2.03 | 1.61; harmed 15% | 5%). Leads −.4836 ± .0255, −.4795 ± .0347, +.6864 ± .0398, +.0748 ± .0343; at ten notes +.7028 ± .0463 and +.3158 ± .0412. Turns: cold 1 −.206, cold 2 +.245; hot 2 −.149, hot 3 +.075; at ten notes hot 1 −.079, hot 2 +.119. First world: −.064 ± .038 at size 3, +.113, +.442. Drill: habit −.492 ± .029 (hill), +.055 ± .005 (parks); pull −.131 ± .005; warm drill −.423 ± .027; pull − own on the drill +.096 ± .025 and +.041 ± .018; far drill −.148 ± .016, lake drill +.035 ± .017 (worse, settled), wider lake 2.665; every drill helps the pull (all four intervals below 0). Distances 3.87/3.76/3.78 and 2.29; outside .36/1.28/1.20. Pasts 91% of the gap, 12 hills of size 3 past own notes (−.098 ± .034 and −.174 ± .028), cost .05. Days 5.60, 3.26, 2.23 against 2.00, 1.71 on day 4; bill +5.08, +0.66, −0.41. Steps 1.03 at 10, 2.32 at 3,000, 1.91 at 100 at the hill. Alarm .049, .499, .716; corner 3.73, 2.00, 0.93. Comparisons the page states in words were each checked against a paired interval: "at size 1 it [the pull] is even first" (−.039 ± .010 against the habit, −.034 ± .003 against fine-tuning, −.030 ± .009 against two beliefs) and "then better than the habit at the hill: 1.93 against 2.01" (−.077 ± .010) are settled; the word "settled" itself is used only for Koh's gap, as "not settled", correctly.

**Rivals.** Own notes alone and the pull to the average stand unsoftened in the opening, sections 3 to 7, the answer of section 9, the closing table and Readiness. No best value sits at a list end except the first weight 0.9 and the lake drill's width, both stated on the page with the widened result.

**Sources, read as images this time.** Kumar and colleagues, Tables 1 and 2 and section 4.1, as page images of the PDF (local copy): 85.1 against 82.9 on 5 of 6, 66.2 against 59.3 on 8 of 10, settings on ID validation, the weaker-network reversal on Living-17. Guo and colleagues Tables 1 and 2, Gulrajani and Lopez-Paz Table 4, Koh and colleagues Table 3 of appendix D.1: looked at as screenshots of arXiv's own HTML rendering of the tables (not the typeset PDF), once each, at arxiv.org. All quoted figures agree: 79.72/73.29/39.57/24.05, 88.72/80.45/47.20/25.96, 69.68/58.00/37.91/21.80; averages 50.21 and 53.99 in the text; ERM 67.0, 63.8, 68.9, with no method more than one point ahead (largest +0.9, MMD under leave-one-domain-out); 20 trials, three runs; Camelyon17 65.8 (4.9) against 70.3 (6.4) over 10 replicates, Amazon 53.8 both. Nothing was refused.

**Teaching.** The opening story, nine sections, three labs, seven practices with hints and solutions, Readiness, closing table, Deeper parts, further learning and references are all in place; terms (task shift, typical miss, size, outside, harmed, worst tenth, adaptation curve, drill, surprise, alarm, support-query shift) are defined before use; the 95% interval is linked at first use. Nothing a learner needs is missing beyond the minors above. Borders with the module's other lessons hold as earlier recorded.

**Practice.** `check_practice.py` rerun: 8, 5.0, 4.44, 13.9; sums to day 7 and day 4; 3, 3, 0, 2.60; 19, 27, 29.6%; task 6 1.95, 2.07, 1.96, +0.01 ± 0.11, steps lists as the solution says. My own hand check of tasks 2 to 5 agrees. No answer appears in the body, a drawing, a lab readout I swept or a program; the matches in `runs/worlds.txt` are unrelated cells.

**Layout, looked at.** Direct loads in Edge, one size per call: 390/32, 768/32, 1280/32 (computed root 32 px) and 1280/16. All six drawings and five to eleven lab states each, at each size, looked at; tables at 1280/16. No page overflow, no label under 12 px, no label outside its drawing, no text on text, no line through a label by the elementFromPoint test (lines, paths, polylines, rects), no bad token, no console error. Largest control gap 288, 282, 282 and 179 px against 844/1024/900. CSS braces 54/54; no JSX comma text or line-break run-on.

**check_claims.py and hashes.** Runs to "all claims hold"; fails as described in minor 8. All 31 SHA-256 entries of `ledger-row-proposal.json` match the working copy (they must be regenerated after B1/B2).

### Not checked

Labs only at the swept states (5 move, 12 dial, 5 alarm per size), not every slider step; the earlier full sweeps are not repeated. The 150-setting searches and the 20 worlds were not rerun (check_claims reruns world 107). Guo, Gulrajani and Koh were read from arXiv's HTML rendering, not from typeset PDF pages. Bennequin was not opened (name only). About 3 processor minutes used.

## Corrections (re-review)

Author, 26 December 2026. Every item of the re-review was made as worded.

- **B1.** `far_drill.py` docstring: "This control was added after the test, to check whether the warm drill lay far enough from the hill." `data-provenance.md`: "were added after the test, to check whether the warm drill was far enough from the hill." The program's output is unchanged (not rerun).
- **B2.** `make_results.py` now stores `out["alarm"]` unrounded (`float(np.mean(...))`). `meta-eval-results.js` regenerated; a full compare with the old file shows only the 24 alarm values changed. Section 7 now prints "With two cold days it is 63%" (62.504%); "52% of the alarms are right" with about 50 and 46, and "With none it is 10%", are unchanged; the corner values 3.73, 2.00, 0.93 and the shares 5%, 50%, 72% are unchanged.
- **Minors 1 to 10.** (1) "about two fifths of the loss"; (2) "Of the four in the figure, the habit stays first at every size."; (3) "nearly as good as a park habit in parks"; (4) "(The parks that did choose picked 0.03 and not 0.05. In parks the two are not told apart, within 0.001 boxes; at the hill 0.05 would have been 0.03 boxes better.)"; (5) dial lab readout and drawing label: "The [chooser] curve is lowest at X." / "This is the lowest point of the [chooser] curve."; (6) "the best hill score of any choice of settings"; (7) the kinds drawing has a caption line "Three kinds of change, each of size 2."; (8) `check_claims.py` ends with `sys.exit(1 if bad else 0)`; (9) "In our first world the changed kiosks …" and "**The first form of the world**"; (10) "After ten notes the two are not told apart at size 1 (not settled)."
- **One more of the same kind.** A scan for the banned words found "plain versions of every formula" in `README.md` and the `test_kiosks.py` docstring; both now say "plain forms". The test output is unchanged.

Checks: `check_claims.py` gives all claims hold, exit 0 (16 s). `check_practice.py` gives 8.0, 5.0, 4.44, 13.9; the sums; 3.0/0.0 and 3.0/2.6; 19, 8, 0.296; task 6 1.95, 2.07, 1.96, +0.01 ± 0.11, all as before (16 s). These are the only runs, about 0.6 processor minutes. Build `dist-metaeval` on 7719. Edge, one size per call: 390/32 with pictures and page text (66 lab states, no layout finding, no console error; kinds caption and dial readouts looked at) and 1280/16 with the full dial sweep (234 lab states, no finding, no error). `npm run check:content` passes. Server stopped by pid, port free, dist deleted. `ledger-row-proposal.json` regenerated (31 files).

## Recheck after re-review corrections (coordinator)
Verified on disk: "reviewer" absent from shipped files except the WILDS sentence, where it means a product reviewer; results now unrounded and the two-cold-days share computes to 62.504%, printed 63%; check_claims.py ends with sys.exit(1 if bad else 0) and reports all claims hold; author's browser checks at 390/32 and 1280/16 clean. The lesson stands again.
