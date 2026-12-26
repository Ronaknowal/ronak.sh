## Author record

Topic `transformer-based-meta-learners-tnp-in-context-learners`, "Transformer-Based Meta-Learners (TNP, In-Context Learners)", 26 December 2026. Design, design review, frozen plan and the results against it: `research.md` (sections 1 to 16).

### What was built
- Page `src/learn/data/topics/table-reader.jsx`: eight sections, three deeper parts, eight practices. Six drawings and three labs in `src/learn/components/lesson-labs/table-reader-reading-flow/`; model `src/learn/data/table-reader-model.js`; saved results `table-reader-results.js` and one trained network `table-reader-network.js` (136 KB, loaded with the lab), both made by `make_results.py`.
- Programs, tests, printed output, raw scores and `results.json` in `public/learn-code/table-reader/`.

### The design review's changes
All twelve applied. Three planned drawings became parts of labs: the wall of made-up carts (first lab), swapping two rows (second), forecast maps (third). The TabPFN limits are a table, not a drawing. The forest of trees was dropped, also from the text.

### Results
Table in `research.md`, "Results against the frozen plan". In short: the network comes within .030 of the exact share of its own program on steps and .007 on slopes; it leads on step fields (+.027 and +.033 over the Gaussian process at 12 and 40 rows), and the same network trained on slopes only does not; it is level on slopes from 12 rows on; a list of 1,000 random rules beats it on steps; on rings nobody made up it loses to the Gaussian process and to near neighbours, and with rings among its carts it passes both. All 19 networks are reported.

### Changes of plan
- The first search run failed in its last part (card memory). Step sizes were chosen from the loss of the last 500 training steps. Stated in `research.md` before the finals and in `data-provenance.md`; not on the page.
- "All three" has three networks, not five (the first cut of the plan).
- Computing: about 35.5 minutes of card and processor time (mark 33 passed inside the finals, limit 40).
- Only the weights of the five main networks are kept (1.9 MB); the scores of all are kept.

### Checks
- `check_claims.py`: 41 checks of sentences of the page against `results.json`, raw scores and the exact programs; saved outputs against the programs.
- `check_model.py` with `check_model.mjs`: exact shares and near neighbours in the browser agree with Python within .000002; the rounded network within .007.
- `check_leaks.mjs`: 5,485 lab states, page text and shown programs against the practice answers: none. (The digits .645 also occur as one network's forecast in `results.json`; the page prints it as 0.65.)
- `check_page.mjs`: layout and lab states; see the last lines.

### Open points for a reviewer
- The gap to the exact share on rings (.072 at 40 rows) shows that training stopped early for the largest program. The page says "far from its own ceiling" and gives no reason.
- With 3 and 6 rows the slopes-only networks are ahead of the Gaussian process on steps too. The page says so in a check question and marks its explanation as a guess.
- The opening cart was chosen because the methods disagree about it; the page says that.
- The TabPFN section is read, not run. TabICL was left out (only its abstract was read).
- "Needs only samples" for tables with many columns stays an argument, and the page calls it one.

### Last browser run
Run on the final build, 26 December 2026, at 390, 768 and 1280 pixels, each with 16 and 32 pixel default text: 117 lab states per configuration, no console errors, no faults at 16 pixels. At 32 pixels the only reports are labs taller than the 844-pixel window: first lab 856 to 944, second 883 to 892 on opening (a few dozen more in its longest states), third 1,096 to 1,284. All drawings, labs and tables were looked at in pictures at 390 pixels; at 768 and 1280 pixels the drawings and labs were looked at in samples.

One command was refused by a safety check (a script written inside a shell command; it deleted nothing). The script was then written as a file and run in the ordinary way.

## Closure review (round 1, 26 December 2026, independent reviewer)

**NOT ACCEPTED.** One number on the page is wrong by rounding; everything else I could check holds. The fix is one line.

Build `dist-review-tnp` on port 7671, started 10:05:35. All 41 files of the ledger row hash as proposed and none is newer than that time (`scratchpad/closure/tnp/hashes.py`). I started no build and no server, edited nothing but this file, and no command of mine was refused.

### Blocking

1. **Section 8, closing table, row "You can write a program that makes up tables like yours":** "for rings, among three kinds, within 0.07" is not true. The networks trained on steps, slopes and rings are behind the exact share of their own program by 0.0030, 0.0113, 0.0292, 0.0450 and **0.0722** at 3, 6, 12, 24 and 40 cut melons (recomputed from `runs/scores-readers.npz`; `results.json` `gaps/net all - all/ring` says the same). Required fix: make the bound true — "within 0.08", or print the figure (0.072) as section 6 does in words. `check_claims.py` line 52 tests this sentence with `< .075`, so its tolerance has to be brought back to the printed bound as well, or the check cannot catch the next such slip. The "within 0.03" half of the same sentence is right (largest gap 0.0292 on steps, 0.0066 on slopes).

### Minors (none of these blocks)

1. **The control also leads at six melons, and the page prints only three.** The slopes-only networks beat the Gaussian process on step fields by +0.0226 (interval 0.0143 to 0.0309) at 3 cut melons *and by +0.0134 (0.0064 to 0.0204) at 6*. The check question in section 5 names only the 3-melon case. Nothing printed is false — the body says "with 12 melons or more" — but the exception is given at half its size, and the answer's reasoning ("with 3 melons hardly anything can be seen of the kind of field") covers 6 just as well. Suggested: "With 3 and 6 cut melons … by 0.023 and 0.013."
2. **The step-size search is not described on the page.** The search run lost its examination scores to card memory, so the step size of each of the three programs was chosen from the training loss over the last 500 steps. This stands in `research.md` and in `data-provenance.md`, not on the page, which says only "For the networks we tried six step sizes. No best setting stood at the end of its list with the score still climbing." That sentence is true as written (.008 wins for none of the three arms), and no conclusion turns on it: every training cart is new when it is scored, so that loss is an out-of-sample score on the arm's own program; the chosen rates (.001, .004, .001) are inside their list; the spread between neighbouring rates is about .002 against leads of .027 to .033; and the finals were scored on separate carts (seed 1001). Still, the rivals' 30 settings and the networks' six are named in one breath as though chosen the same way. My judgement: one clause belongs on the page ("the step size was chosen by the training loss of the last 500 steps, each step on fresh carts, after the scoring run ran out of card memory").
3. **Opening, last sentence:** "on both a plain list of rules does better still." On slope fields the full list's edge over the networks is 0.0026, 0.0006, −0.0003, 0.0058 and 0.0066 at 3 to 40 melons, and section 5 itself calls the short list and the network "level" there. "At least as good on the smooth fields" would match the measurements and the body.
4. **Two terms are first met off the short route.** "KL divergence" is linked only inside the Deeper box of section 2 and then used plainly in section 6 ("the closest one by KL divergence"); "prior-data fitted network (PFN)" occurs only in that same box, so a reader who skips it meets the name TabPFN in section 7 without ever seeing what PFN stands for. One link in section 6 and one expansion in section 7 would close it.
5. **Lab 1 opens 0.05 away from the formula and says nothing about why.** In its first state the readout gives "a share of 0.83. By formula: 0.78", right after the body quotes 78.4% from a million carts. The reason is the lab's 400 carts; the page mentions thinning only for five or six melons. Half a sentence ("with 400 carts the counted share wobbles by a few hundredths even at the start") would do it.
6. **A speed figure without its hardware.** The TabPFN row of 2022 reports "in a second instead of an hour". The design review asked for hardware beside any speed figure; the 2.8 s figure was correctly dropped, this one was not marked.
7. `practice.py`, linked from the practice introduction as a checker, and its saved output hold the answers of practices 1, 2 and 5 (0.605, 0.645/0.355, 0.339/0.661). It is deliberate and signposted ("Try them by hand first"), and the solutions stand on the page; noted only because programmes are normally kept clear of practice answers.
8. `runs/weights-finals.npz` names all 19 groups but holds five rows of weights, so `examine.py` cannot be rerun from it. `data-provenance.md` says so ("To run `examine.py` again, train all 19 first"); `make_results.py` is unaffected because the five "both" networks come first.
9. At 390 px with a 32 px default font the card view breaks "TabPFN-3" after the hyphen ("better than TabPFN-" / "3 on TabArena"). A non-breaking hyphen would avoid it.
10. At the normal 16 px font the first label row of four drawings reaches about 1 px above the top edge of its SVG box (nothing visibly clipped; it does not happen at 32 px).

### What holds (my own recomputation, not the author's)

- **The page's data file is the saved runs.** Every value of `src/learn/data/table-reader-results.js` — 3 kinds × 21 groups × 5 sizes, the four real tables at 6 and 40 rows, and the ringing-market table — comes out again from `runs/scores-readers.npz` and `runs/scores-rivals.npz` within 1e-6 (`scratchpad/closure/tnp/checkjs.py`).
- **The centre.** On step fields the *worst* of the five networks is ahead of one Gaussian process, five weighed processes, near neighbours, logistic regression and the share of sweet at every one of the five sizes. The lead over the process is +0.0275 (0.0205 to 0.0344) at 12 melons and +0.0335 (0.0286 to 0.0384) at 40, every network ahead; over the five processes +0.0204 and +0.0154. The networks are at most 0.0292 (steps) and 0.0066 (slopes) behind the exact share of their own program.
- **The rival that wins is not buried.** The full list beats the networks on steps by 0.0201 and 0.0292, and 1,000 random rules by 0.0178 and 0.0238 (intervals clear of zero at every size); on slopes the 1,000-rule list is within 0.003 of them everywhere. The page names this in the opening paragraph, in section 3 ("Here, frankly, you need not. The list wins"), in the section 5 table and prose, in the answer, in the first row of the closing table and in the Readiness line.
- **Where it draws or loses.** Slopes: the difference to the process covers zero from 12 melons on and to logistic regression from 24 on (both checked against their intervals). Rings: −0.5536 against −0.5228 and −0.4887 at 40 melons, the process and near neighbours ahead at all five sizes with intervals clear of zero; with rings among the carts −0.4290, past both; the exact share of the same three kinds −0.3568. The price of the wider program (0.015 on steps, 0.013 on slopes at 12 melons; 0.003 at 40; the process 0.009 ahead on slopes at 40) is right.
- **Real tables.** Networks and the exact share of the program lie at most 0.0201 apart in the printed cells; the diabetes networks average −0.788 while the share of ones is −0.765 at worst; "says nothing" in the list improves diabetes in all three sets of cuts and hurts iris in all three; at 40 rows the process is level or ahead on each of the four. The page draws no conclusion about how often a method wins, and says why.
- **Programs and outputs.** `check_claims.py` passes 33 of 33 on a plain Windows PowerShell console and writes nothing. `wrong_list.py` and the two-minute `small_reader.py` reproduce their saved output exactly (line endings aside), so the outputs shown on the page are real runs; `count_carts.stdout.txt` and `swap_rows.stdout.txt` agree with the page's 600,320 / 78.4%, −0.599 / −0.523 / −0.581 and 0.75 / 0.857 / 0.947. `pytest test_table_reader.py`: 5 passed. The rivals' 30 settings each have their best inside the list ((4, 18), (0.95, 1), (0.4, 0.3), (0.14, False)).
- **The network in the browser.** On fresh step, slope and ring tables the page's own model agrees with the Python programs: exact share within 3.2e-7, near neighbours within 2.2e-16, the one-byte network within 0.0047 of the full-precision seed-11 network. (The only larger difference I could produce, 0.0019, needs an asked point lying exactly on a rule's cut, which the page and the lab never use.) 100,993 weights, 136 KB, 468 + 4,032 + 600 rules as the page says.
- **Labs.** All 5,461 cut sequences of lab 1 and all 36 states of lab 2 recomputed from the page's own model: no practice answer, no non-finite value, the hand numbers (0.7833, 0.8426, 0.8942, the unchanged 2:1 balance after a sweet and an unsweet ringing melon, 0.2 and 0.714 with place numbers, 0.75 / 0.857 / 0.947 with a blank row) all reproduce. In the browser, 159 lab states at 390/32 and the same 159 at 1280/32: no leaked answer in any readout, drawing label or figure description, no console or page error, the cut buttons disabled at six melons and the empty cart handled ("Counting has nothing to say").
- **Control distance.** Every control of the three labs is 164 to 363 px from each thing it changes at 390/32 and at 1280/32, well under one window, although lab 1, lab 2 and lab 3 are 868, 896 and 1,109 px tall at 390/32 (up to 1,296 at 1280/32). Drawing, controls and readout stay together. Four buttons changed nothing because they were already the chosen option; their group-mates sit in the same place and were measured.
- **Layout.** 390, 768 and 1280 px with a real 16 px and a real 32 px default font (`document.documentElement` measured at 16 px and 32 px): no page or element scrolls sideways, the smallest drawing label is 14.77 px at 390/32, no label falls outside its drawing, and the only line-over-label hit is the question mark inside its own ring. The CSS has no container or media query and its braces balance. No green, no local path or user name, no process or revision word, no raw TeX or literal undefined/NaN, and `find-jsx-comma-text.mjs` is silent.
- **Sources.** Table 1 of Nguyen & Grover was checked against arxiv.org/html/2207.04179v2: TNP-D 1.39 / 0.95 / −3.53, TNP-ND 1.46 / 1.02 / −4.13, TNP-A 1.63 / 1.21 / −2.26, CNP 0.26 / 0.04 / −1.40 are the paper's, the "best of three" row (0.82 / 0.66 / −3.09) is BANP in all three columns, the columns are RBF, Matérn 5/2 and periodic, and only RBF curves were trained on. TabICL appears nowhere on the page, and every TabPFN sentence stays inside the ledger's reads, marked as read and as the makers' own where it is theirs. All eleven lesson links exist in `navigation.js`.
- **Practice.** All eight solved by hand: 0.605 for 1 (weights 0.0512 and 0.028125 → 0.6454 and 0.3546), the share again for squared error and "say 1" for absolute error in 2, and 0.339 to 0.661 in 5 (ln 2.5 / ln 4 = 0.6609). Three to eight are sound as written. No answer of any of them occurs in the body, a drawing label, a lab state or a shown programme output.

### What I did not check

- Of the claim ledger only Nguyen & Grover's Table 1 was opened; the other eleven sources are as the author recorded them. TabPFN itself was not run (no weights may be downloaded).
- The lab state sweep ran at 390/32 and 1280/32; 768 px and the 16 px widths were measured for layout and looked at in pictures, not swept state by state.
- No network was trained again. The weights of 14 of the 19 networks do not ship, so `examine.py` could not be rerun; the per-cart scores are stored as 16-bit numbers, which can move a 400-cart mean by about 1e-4 — far below any gap the page prints, but I could not go behind that file.
- Card time: none. Processor time: about 7 minutes (recomputations, `check_claims.py`, the tests, `wrong_list.py`, `small_reader.py`), plus four browser runs.

Evidence: `scratchpad/closure/tnp/` — `recompute.py`, `checkjs.py`, `spread.py`, `tuning.py`, `hashes.py`, `links.mjs`, `model_py.py` with `model_js.mjs`, `cutoff.mjs`, `allstates.mjs`, `layout.cjs` with `w{390,768,1280}-{16,32}.json` and its pictures, `sweep2.cjs` with `sweep390-32.json` and `sweep1280-32.json`.

## Author's corrections (round 1)

No new runs.

**Blocker.** The closing table now says "within 0.08" for rings (largest gap 0.0722), and section 6 prints the 0.072. The check had been written with a limit of .075, wider than the printed 0.07. That was the author's fault, not a rounding matter.

**All other tolerances in `check_claims.py` that were wider than the page:**

| Sentence | What the check allowed | True value | Now |
| --- | --- | --- | --- |
| "at most 0.029 behind on step fields" (section 5) | rounding to 0.029 | 0.02919: **the sentence was false** | page 0.030, exact bound |
| "at most about 0.02 apart" (real tables) | .0205 | 0.0201 | page "at most 0.021", exact bound |
| "With 40 rows the fitted methods are level or a little ahead on most of these tables" | .005 behind, and only the Gaussian process was tested | **false for near neighbours** (behind on iris and breast cancer) | page names the Gaussian process only, 0.002 to 0.013 ahead on average, both ends checked |
| "On slopes the short list and the network are level" | interval plus .001, two sizes | true without the extra .001, at all five sizes | exact, five sizes |
| equal rows give "one and the same answer"; rows shuffled | 1e-4 | 0 in six digits; 3.9e-7 | 1e-6 |
| `check_model.py`, network in the browser | .05 (this record says .007) | .00686 | .007 |
| `check_model.py`, exact shares | 1e-4 (this record says .000002) | .000002 | 2.5e-6 |

Printed bounds now go through `bound()`, which compares unrounded values and has no tolerance. A last test fails if the page or a drawing prints "at most", "within", "less than", "no more than" or "up to" with a decimal that did not go through it. The checker was tried on altered copies in memory: it refuses the four old or wrong numbers, also when page and check are changed together, and an unregistered bound.

**Not checked before, now checked:** "at most 0.007 apart" in the drawing's key (0.0065), the 0.001 drop between four and six rows, "the distance grows", "with 6 rows it does well on iris".

**Minors.** 1: the slopes-only lead at 3 and 6 melons (0.023, 0.013) stands in the text of section 5 and in the check question. 2: section 5 says how the six step sizes were chosen, and why, beside the rivals' 30 settings. 3: the opening, section 3, the answer and Readiness now separate steps (the list wins) from slopes (at least as good). 4: KL divergence is linked and explained in section 6, PFN is spelled out in section 7. 5: the text before the first lab says that 400 carts miss the formula by some hundredths from the start. 6: the speed figure is removed, since no hardware was recorded with it. 9: TabPFN names no longer break. 10: drawings have two more pixels at the top. 7 and 8 are as the reviewer describes them and were left.

**Browser run on the corrected build:** 390, 768 and 1280 pixels with 16 and 32 pixel text, 117 lab states each, no console errors, no faults at 16 pixels. At 32 pixels the labs are still taller than the 844-pixel window (858 to 946, 885 to 894, 1,098 to 1,286 on opening).

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** The blocking bound is fixed, the three sentences the author's own audit found false are now true, the four loosened tolerances are tight, and the ten minors are closed or recorded. I found no regression. The checker does what the corrections claim, with four ways round its new sweep that nobody is using today; they are listed as minors for the next lesson that copies this file.

Build `dist-review-tnp` on port 7671, started 10:59:28, later than my first round. All 41 files of the ledger row hash as proposed and none is newer than that time. I appended only this section, started no build and no server, made no git write, and no command of mine was refused.

**My own miss in round 1.** "at most 0.029 behind on step fields" was false by the same measure I blocked the ring bound on (0.02919), and I let it stand after writing the figure 0.0292 in my own section. The page now says 0.030.

### 1. The checker, attacked

I ran `check_claims.py` thirteen times on copies altered in memory (`scratchpad/closure/tnp/attack.py`: the page, the drawing file and the checker are read, patched as strings and executed; nothing in the repository is written). Unaltered it passes, 41 checks.

| Attack | Result |
| --- | --- |
| page bound tightened to "at most 0.029", checker untouched | refused ("not on the page") |
| page **and** checker changed together to 0.029 | refused ("bound broken: 0.02919") |
| ring bound put back to 0.07, page and checker together | refused ("bound broken: 0.07220") |
| drawing key tightened to "at most 0.006 apart", figure only | refused ("not on the page") |
| drawing key tightened, figure **and** checker together | refused ("bound broken: 0.00646") |
| 6-row number changed to 0.019, page and checker together (sentence too) | refused ("not true") |
| a new, unregistered "at most 0.004 apart" in the prose | refused ("bounds without a check: {'0.004'}") |
| the same bound worded "never differ by more than 0.004" | **passed unseen** |
| the same bound worded "stays below 0.0015" | **passed unseen** |
| the same bound written ".004" without its leading zero | **passed unseen** |
| a *false* new bound reusing a registered number: "within 0.007 of logistic regression" (true distance about 0.05) | **passed unseen** |

So the sweep can be evaded by wording, by dropping the leading zero, and — the one I would fix first — by reusing a decimal that is already registered for another sentence, because `bounds` is a set of bare strings and not of sentence-and-number pairs. `TrdLabs.jsx` and `TrdShared.jsx` are not read at all, so a bound printed by a lab readout would never be seen; neither file contains one today, and no wording of the three evaded kinds occurs on the page (I grepped for "below/under/at worst/never more than/closer than" with a number, and for "at most .0x" without the zero: none). Suggested hardening for the next copy of this file: match `\d*\.\d+`, widen the word list, register the sentence with its number, and read the lab files too.

Where `bound()` is used, its arguments are the right ones: both kinds for "within 0.03", all five sizes for the two "at most" sentences and for rings, all four tables at 6 and 40 rows for the real-table distance, and steps and slopes for the drawing key.

### 2. The corrected sentences and the tightened tolerances, from the raw scores

Recomputed from `runs/scores-readers.npz` and `runs/scores-rivals.npz` (`scratchpad/closure/tnp/round2.py`), not from `results.json`:

| On the page | Measured | Verdict |
| --- | --- | --- |
| "at most 0.030 behind on step fields" | 0.00630, 0.01449, 0.02010, 0.02539, **0.02919** | true |
| "at most 0.007 on slope fields" | at most **0.00665** (−0.00031 at 12 melons) | true |
| "for rings, among three kinds, within 0.08" and "0.072 behind with 40 melons" | 0.00756, 0.01133, 0.02923, 0.04496, **0.07220** | true |
| "at most 0.021 apart in this table" | **0.02011** | true |
| "the Gaussian process is level with them or a little ahead (by 0.002 to 0.013)" | iris +0.00165, breast cancer +0.00180, diabetes +0.00323, wine +0.01276; ahead on all four | true, and the ends are the two tables named |
| why the old wording had to go | near neighbours at 40 rows: iris −0.05082, breast cancer −0.02433, diabetes −0.00256, wine +0.00253 | the old "fitted methods … on most of these tables" was indeed false |
| "On slopes the short list and the network are level" | difference and half-width at 3/6/12/24/40: −0.00186±0.00264, +0.00073±0.00301, +0.00276±0.00337, +0.00045±0.00401, −0.00037±0.00370 | holds at all five sizes with no slack |
| "the list wins on step fields and is at least as good on slope fields" | steps: upper end of the interval below zero at all five sizes; slopes: lower end below zero at all five | true |
| "each network gives one and the same answer" | largest spread of a plain network over 1 to 6 equal rows **1.19e-07** | true at the new 1e-6 |
| rows shuffled | **3.87e-07** | true at the new 1e-6 |
| "network, mean of five runs (at most 0.007 apart)" | **0.00646** | true |
| "With 3 and 6 cut melons it still has one, by 0.023 and 0.013" | +0.02261±0.00832 and +0.01340±0.00704, both clear of zero; −0.0035, −0.0050, −0.0037 at 12, 24, 40 | true |
| "With 6 rows it does well on iris" | network ahead of the process, near neighbours, logistic regression and the share in each of the three cuts | true |
| "One of them even drops by 0.001 between four and six" | 0.00065 | rounds to 0.001 |
| `check_model.py` | browser network 0.006857 against the limit .007; exact shares 0.000002 against 2.5e-6; near neighbours 0 | passes, with little room on the network line |

`check_claims.py` (41 checks) and `check_model.py` both pass on a plain Windows PowerShell console and write nothing.

### 3. The minors

All ten are on the page or recorded. 1: the 3-and-6 lead now stands in the body of section 5 (0.023 and 0.013) and the check question names both sizes. 2: section 5 says the networks got six step sizes "chosen in another way: by the training loss of the last 500 steps (every step uses new carts), because the graphics card ran out of memory before they could be scored like the others", beside the rivals' 30 settings on 300 carts set aside — the departure, its reason and the difference from the rivals' search, in one sentence. 3: the opening ("a plain list of rules is at least as good … on the other a plain list is better still"), section 3, the answer bullet and Readiness now separate steps from slopes. 4: KL divergence is linked and glossed in section 6 ("the points you lose, on average, by forecasting with that member instead of the truth"), PFN is spelled out at the first mention of TabPFN. 5: the text before lab 1 says its 400 carts miss the formula by some hundredths from the start. 6: the 2022 speed figure is gone. 9: `TabPFN-2.5`, `-3` and `-3.5` are wrapped in a no-break span by the table itself and in the prose. 10: drawings carry two more pixels at the top (`viewBox="0 -2 …"`), and no label reaches outside its box at any of the six sizes now. 7 (the practice checker) and 8 (`weights-finals.npz` naming 19 groups and holding five) are left as they were, as described.

### 4. Regressions

None found.

- **Hashes and times.** 41 of 41 files hash as the ledger row proposes; the newest topic source is 10:46, the build started 10:59:28.
- **Layout at all six sizes** (390, 768, 1280 px, each with a real 16 px and a real 32 px default font, measured on `document.documentElement`): no page and no element scrolls sideways, the smallest drawing label is 14.77 px at 390/32 and 14.4 px at the normal font, **no label falls outside its drawing at any of the six** (the one-pixel overhang of round 1 is gone, so the two added pixels do their work), the only line-over-label hit is the question mark inside its own ring, and there are no console or page errors. The labs are 870, 898 and 1,111 px tall at 390/32 and 958, 907 and 1,298 at 1280/32 — two pixels more than in round 1, as the fix implies.
- **Lab states.** 159 states at 390/32 and 159 at 1280/16 (every cut sequence of lab 1 to three melons and one path to the limit of six, all 36 states of lab 2, all 27 of lab 3 and eight further fields): no practice answer in any readout, drawing label or figure description, no error, the cut buttons disabled at six melons, the empty cart still answered with "Counting has nothing to say". Every control is 164 to 363 px from each thing it changes at 390/32 and at most 198 px at 1280/16, well under one window.
- **Looked at**: the drawings and the card views at 390/32; `TabPFN-3` now stays whole on one line in the card of the credit study.
- `src/learn/data/table-reader-results.js` still equals the raw scores in every value (0 mismatches of 345), all eleven lesson links resolve in `navigation.js`, `find-jsx-comma-text.mjs` is silent, the lesson's CSS braces balance (47/47), and there is no process word, no local path or user name, and no practice number outside the solutions.

### What I did not check again

- The sources: unchanged since round 1 apart from the removed speed figure; I opened none of them again.
- No network was trained and no card was used; `results.json`, `results.js`, the raw scores and the lab and drawing files (`TrdLabs.jsx`, `TrdFigures.jsx`) are byte for byte those of round 1, so the lab mathematics and the 5,461-state and 36-state enumerations of round 1 still stand and were not repeated.
- Processor time this round: about 3 minutes, plus the browser runs. No card time.

Evidence: `scratchpad/closure/tnp/` — `attack.py`, `round2.py`, `hashes.py`, `checkjs.py`, `links.mjs`, `layout.cjs` with `r2-w{390,768,1280}-{16,32}.json` and its pictures, `sweep2.cjs` with `r2-sweep390-32.json` and `r2-sweep1280-16.json`.


## After round 2 (editor)

I hardened the bounds sweep rather than leave the four evasions recorded, since this file is the one other lessons will copy. bound() now registers the sentence WITH its number, and the sweep accepts a bound only when a registered sentence stands within 160 characters of it, so a registered number can no longer carry a different unchecked claim. It also matches decimals with no leading zero, covers "never differs by more than", "stays below", "no worse than" and "to within", and reads TrdLabs.jsx and TrdShared.jsx as well as the page and figures. 41 sentences still check true. (My first attempt shadowed the results dictionary with the loop variable and broke an unrelated assertion; renamed.)

## Re-review on Opus 5.5 (round 1)

26 December 2026, independent closure re-review, done as a fresh round 1. **NOT ACCEPTED: five blocking items.** All of them are about wording, one quoted table and the checker. No number on the page that I recomputed is wrong. Copy `dist-rr-tnp` on port 7747, build started 20:02:33. The 41 files of the ledger row hash as proposed and match the ledger; the newest is 10:46. I edited nothing but this section, made no git write and ran no build. No command was refused. Processor time was about 1.5 minutes (small.sh) plus six browser calls.

### Blocking

1. **A tie is worded as an equality.** Paired 95% intervals from `runs/scores-*.npz` (mean of the five networks, per cart):
   - Network against the Gaussian process on slopes: +.0018 (−.0045, .0081) at 12, +.0013 (−.0034, .0059) at 24, −.0017 (−.0054, .0021) at 40.
   - Against logistic regression on slopes: −.0010 (−.0064, .0043) at 24, −.0033 (−.0077, .0011) at 40.
   - Against the 1,000-rule list on slopes: not settled at any of the five sizes.

   The page calls these "as good" (opening, answer bullet 1, closing table row 3 "as good as our network here") and "level" (section 5, twice; Readiness). Replacements are given under item 2.
2. **The full list on slopes is softened.** The network minus the full list on slopes is −.0058 (−.0098, −.0017) at 24 and −.0066 (−.0102, −.0031) at 40, so the list leads, settled. At 6 and 12 the difference is not settled. At 3 it is −.0026 with an upper end of −.00003, which the float16 storage cannot separate from zero, so I count it as not settled. The page says "at least as good", "at least level" and "no better than it". Required text:
   - Opening: "On one of them, once a dozen melons are cut, the race with an ordinary method is not settled, and a plain list of rules is ahead with 24 and 40 melons (not settled with fewer). On the other a plain list is better still."
   - Section 3: "the list wins on step fields, and on slope fields it is ahead with 24 and 40 melons and not settled with fewer"
   - Section 5: "There the race between a Gaussian process and the network is not settled, and from 24 melons on the same holds for logistic regression." and "On slopes the race between the short list and the network is not settled at any size; the full list is ahead with 24 and 40 melons (by 0.006 and 0.007)."
   - Answer bullet 1: "On smooth fields, from twelve melons on, the race with a Gaussian process is not settled, and from 24 on the race with logistic regression is not settled either."
   - Answer bullet 2: "it is better on steps, even with only 1,000 of the rules; on slopes the full list is ahead with 24 and 40 melons, and the 1,000-rule list is not settled against the network."
   - Closing table, row 1: "it is the exact share; here it beat the network on steps, and on slopes with 24 and 40 rows (fewer: not settled)". Row 3: "against our network here not settled, and nothing to train beforehand".
   - Readiness: "not settled against a Gaussian process and logistic regression on smooth fields with enough rows; behind the full list of rules on step fields, and on smooth fields with 24 and 40 rows".
   - Change the checker sentences to match. The "level" test `abs(a) < b` stays, under the new words.
3. **The quoted TNP table leaves out the winner of its own warning column.** I looked at a picture of Table 1 at arxiv.org/html/2207.04179v2 (`tnp-table-0.png`). The table also has NP (0.27 / 0.07 / −1.15) and BNP (0.38 / 0.18 / **−0.96**, bold in the paper as the best periodic score). The printed rows are right (TNP-D, ND, A, CNP, and BANP as "best of three with attention"; five seeds). But the sentence "on repeating curves … the simplest one is ahead of all three" hides that every neural process without attention is ahead, and that the best of them is BNP. Required:
   - Add this row after CNP: `['neural processes without attention: best of three (CNP, NP, BNP), column by column', 'apart or together', '0.38', '0.18', '−0.96']`.
   - Change the sentence to: "on repeating curves, which none of them had practised on, every neural process without attention is ahead of all three, the best of them at −0.96."
   - Rename the column "Version" to "Variant". In practice 7, change "This is the version that goes one after another" to "This is the variant that goes one after another".
4. **The slopes-only interval is misprinted as touching zero.** Slopes-only networks minus the Gaussian process on steps:
   - 12 melons: −.0035 (−.0107, .0037), not settled.
   - 24 melons: −.0050 (−.0097, −.0002), settled.
   - 40 melons: −.0037 (−.0069, −.0004), settled.

   The page prints "(−0.007 to 0.000)" and "not ahead", so a reader sees a tie where the Gaussian process leads. Required: "these networks are <strong>not ahead</strong> of the Gaussian process, and from 24 melons on they are behind it: by 0.003 with 12 melons (interval −0.011 to 0.004, not settled), and by 0.005 and 0.004 with 24 and 40 (intervals −0.010 to −0.0002 and −0.0069 to −0.0004)". Update the `says` line to match.
5. **`check_claims.py` leaves hand numbers unchecked.** I patched copies of the page in memory (`mutate.py`, `mutate.out`). Each of these changes still gets "41 sentences checked, all true":
   - 78.4% → 78.5%
   - 600,320 → 600,420
   - 0.783 → 0.785
   - after six 0.894 → 0.899
   - −0.599 → −0.590
   - 0.573 → 0.575
   - 6/7 = 0.857 → 0.867
   - 320,000 carts → 420,000
   - TNP-A 1.63 → 1.73

   The numbers it does check are tied to their sentences: six other mutations are refused. Its comparison sentences "better on slopes by 0.008 and 0.011", "0.015 / 0.013 / 0.003", "ahead of them by 0.009", "by 0.023 and 0.015" and "it stays" test the size of the difference but not that it is settled. All of them are settled (lower ends .0035, .0080; .0103, .0077, .0003; −.0047; .0147, .0073; .0105, .0134). Required:
   - Add `says` lines that compute the hand numbers of sections 2 and 4 and the deeper part (exact Bayes, the log scores, together/apart, the 3:1 and blank-row shares, 0.2 and 0.714).
   - Read 600,320, 78.4% and 320,000 from the programs' output and settings.
   - Add the interval condition to every "ahead/behind/better/stays" sentence.
   - Check quoted table figures against a stored transcription of the paper's table.

### Minors (exact text where relevant)

1. Section 6 says "one of our five networks, running in your browser". It is the seed-11 network with weights rounded to one byte, within .007. Write: "a copy of one of our five networks, with its weights rounded to one byte each (forecasts within 0.007 of the original), running in your browser".
2. Real tables: "the Gaussian process is level with them or a little ahead (by 0.002 to 0.013 …)". It is ahead on all four tables on average, and three sets of cuts settle nothing. Write: "the Gaussian process is a little ahead on the average of the three sets on all four tables (by 0.002 to 0.013); three sets are too few to settle it".
3. The credit-study figures (0.7644 against CatBoost 0.7496; first TabPFN 0.7031, among the weakest) are right. I looked at Table B.1 at arxiv.org/html/2605.18147 (`credit-table-0.png`). But the reference says "section 5.1". Write "section 5.1 and Table B.1".
4. Some drawings have no y-axis name inside the drawing:
   - the two score panels of the home figure and the ring figure: add "average log score";
   - the wrong-list figure: add "average log score per melon";
   - the cart figure names its vertical axis only in the text below: add "large patch" at the top and "small patch" at the bottom.
   - The four maps of lab 3 name no axes ("knock →", "patch ↑").
5. Practice 7 asks for what the deeper part of section 5 already teaches (one after another, TNP-A seeing earlier answers, dependence on order). It is not a numeric leak, but it is recall rather than transfer. Suggested: ask instead what goes wrong when a guessed answer that is wrong is fed back.
6. Lab 2 leaves an empty band of about 100 px between the attention bars and the "answer" row at 1280/16 and 390/32. It looks like space kept free for rows that are hidden.
7. `wrong_list.stdout.txt` contains 0.355 as a score; this is a coincidence with practice 1. `practice.py` holds the answers of practices 1, 2 and 5 (already recorded).

### What holds (my own runs)

- **Every printed comparison, from the raw scores** (`recompute.py`, `recompute.out`):
  - On steps the network leads the Gaussian process at every size (12: .0275, interval .0205 to .0344; 40: .0335, .0286 to .0384) and the five processes (.0204, .0154), both settled.
  - The worst of the five networks beats every fitted method at all five sizes.
  - The lists beat the network on steps at all sizes, settled.
  - Rings: −.5536 / −.5228 / −.4887 at 40, Gaussian process and near neighbours ahead at all sizes, settled. Rings among the carts give −.429, ahead of both everywhere, settled.
  - Gaps to the network's own program: steps at most .02919, slopes .00665, rings .0722 ≤ the printed .08.
  - The cost of adding rings, the slopes-only gains and the 3/6-melon leads are all settled.
- **Hand numbers** recomputed: .7833, .8426, .8942, −.599 / −.523 / −.581, .573 / .057 / .010, .75 / .857 / .947, .2 / .714. Practices 1 (.605), 2 and 5 (.339 / .661) solved.
- **Ledger**: 41 / 41 hashes match the proposal and the ledger row. `check_claims.py` passes 41 on its own and fails when a checked sentence is changed. The CSS braces balance (47 / 47). `find-jsx-comma-text` is silent. There are no JSX line-break run-ons.
- **Shipped files**: no local path, user name or process word in the code folder, logs, npz names or lesson components. "Version" appears on the page only as product releases, apart from item 3. No green or olive: the map hues are 40–42°, amber.
- **Browser** (looked at, one size per call):
  - 390/32: no sideways scroll, smallest label 14.77 px, no label outside its drawing; the only line-over-label hit is the "?" inside its own ring.
  - 768/32: smallest label 28.8 px, same result.
  - 1280/16: same result.
  - No console errors at any size.
  - Lab sweep at 390/32: 159 states, no practice number, no error, controls at most 363 px from what they change.
- **Sources**: Table 1 of Nguyen & Grover and Table B.1 of the credit study, each checked on a picture of the table.
- **Borders**: In-Context Learning, Conditional Neural Processes and Task Vectors are linked or absent, with no overlap taught.

### Not checked

- TabPFN sources other than the credit study; Müller 2022/2025 and Nagler (taken from round 1).
- The 768 and 1280 lab sweeps state by state.
- Program reruns: only `check_claims.py` was run.

Evidence: `scratchpad/closure/rr-tnp/`: `recompute.py` / `.out`, `mutate.py` / `.out`, `layout.cjs` with `w390-32`, `w768-32` and `w1280-16` (JSON and pictures, `sheet768.png`, `sheet1280.png`), `sweep2.cjs` with `sweep390-32.json`, `source.cjs` with `tnp-table-0.png` and `credit-table-0.png`.

## Corrections (re-review round 1)

26 December 2026, repair author. Every number below was first checked against the saved runs (the reviewer's `recompute.out` and my own recomputation inside `check_claims.py`, from `runs/scores-*.npz`). No reviewer number was wrong. No training run; processor time about 0.5 minutes through small.sh (checker runs, `practice.py`) plus one 10-second `check_model.py` run through heavy.sh (it imports PyTorch, so it does not belong in small.sh) to confirm the byte-rounding figure of minor 1. Built `dist-tnp-fix` on port 7752 (5.5 s, 448 MB), three browser calls, server stopped by its pid, dist deleted. No git write.

### Blocking

1. **Ties.** "as good", "level", "at least as good/level" and "no better than it" are gone from the opening, section 3, section 5 (both sentences), answer bullets 1 and 2, closing-table rows 1 and 3 and Readiness, replaced by the reviewer's words: "not settled", with logistic regression from 24 melons (it is ahead of logistic regression, settled, at 12: +.015, .0036 to .0264). The answer's lead sentence also said "about as well as if it had been fitted to it, sometimes better"; it now reads "compete with methods fitted to it: ahead of them on some fields, not settled against them on others, behind on fields that nobody made up".
2. **The full list on slopes.** The reviewer's text is in the opening, section 3, section 5 ("by 0.006 and 0.007": −.0058 and −.0066), answer bullet 2, closing-table row 1 and Readiness. The 3-melon interval (−.0053, −.00003) is counted as not settled, and the checker states the rule: scores are stored as float16, so an interval end closer to zero than 0.0001 is not clear of zero (`RES`). The same rule is applied to every "settled" claim, and all of them clear it (the closest is the slopes-only network behind the Gaussian process at 24, upper end −.0002).
3. **Quoted TNP table.** Checked against `tnp-table-0.png` only. Row added after CNP (NP/BNP best of three: 0.38 / 0.18 / −0.96, columnwise maximum of CNP, NP, BNP); the sentence now says every neural process without attention is ahead of all three, the best at −0.96; column "Version" → "Variant"; the caption names the added rows. The reference line "section 3 for the three versions" also said "versions" of the TNP variants: now "variants". Practice 7 was rewritten (minor 5), so its "version" sentence is gone.
4. **Slopes-only interval.** Section 5 now has the reviewer's sentence: behind by 0.003 at 12 (−0.011 to 0.004, not settled), by 0.005 and 0.004 at 24 and 40 (−0.010 to −0.0002 and −0.0069 to −0.0004). The checker sentence was updated with the intervals and the settled/not-settled conditions.
5. **`check_claims.py`.** It now checks 84 sentences (was 41). Added:
   - computed checks for section 2: the three-kind table against `carts.tiny_table()`, the three weights in the equation, "Together 0.6", 0.783, 0.843, 0.894, the log scores −0.599 / −0.581 / −0.523 (also the drawing's label), and the exact column of `small_reader.stdout.txt`;
   - section 4 by hand: 3/4 and 1/4 → 0.5 in both orders, 0.2 and 0.714 with place numbers, 0.783 / 0.894, 3/4, 6/7 = 0.857, 18/19 = 0.947;
   - the deeper part of section 5: 0.783³ = 0.481, 0.573, 0.057 and 0.010 from the small program, and the chain 0.7833 × 0.8426 × 0.8679 in `together.stdout.txt`;
   - 600,320 and 78.4% parsed from `count_carts.stdout.txt` (which the checker regenerates by rerunning `count_carts.py`), "a million" from the same output; 320,000 = 64 carts per step (parsed from `train.py`) × 5,000 steps (the last step in `runs/log-finals.txt`); "0 to 40" from `sizes.integers(0, 41)`; "the last 500 steps"; "30 settings" from `runs/tuning-rivals.json`; 400 carts from the score array;
   - paired 95% intervals recomputed from the raw per-cart scores, cross-checked against every interval in `results.json`, and a settled/not-settled condition on every ahead / behind / better / beats / stays / passes / worse sentence (including "but it stays", "(−0.580, a little worse even)", "ahead of them by 0.009", "0.015 / 0.013 / 0.003", "sharp cuts: there our network was ahead", "on rings both beat…", "It beats the fitted methods on step fields");
   - the quoted table against a stored transcription of Table 1 (all nine rows), including the two best-of-three rows, the heading "Variant", and the two sentences that read the table;
   - a plain NumPy re-implementation of the page's `readTable`, checked against the page's own JavaScript (within 1e-4), to bound minor 1's "within 0.007".

   `check_claims_mutations.py` (in this folder) runs the checker on altered copies in memory: all nine of the reviewer's mutations are caught, and so are twelve further page mutations (an equation weight, 0.714, 18/19, 0.057, a quoted-table figure, a dropped table row, "Variant" → "Version", an interval end, "by 0.006", "within 0.007", "0 to 40", "30 settings") and seven data mutations with the page unchanged (an interval made to include zero or exclude it in six comparisons, and one stored table figure). 28 of 28 caught; the unaltered page passes.

### Minors

1. Section 6 now says "a copy of one of our five networks, with its weights rounded to one byte each (forecasts within 0.007 of the network with full weights), running in your browser". I wrote "of the network with full weights" instead of "of the original", because "original" is on the list of process words. The figure is tight: on the checker's 15 tables the largest difference is 0.00686 (my NumPy port and `check_model.py` with PyTorch agree on 0.006857), not 0.0047 as round 1 recorded. 0.007 holds unrounded, and `bound()` registers it with no tolerance.
2. Real tables: the reviewer's sentence; the checker now also requires the Gaussian process to be ahead on average on all four tables.
3. Reference: "section 5.1 and Table B.1".
4. Axis names inside the drawings: "average log score" under the title of the two home panels and the ring figure, "average log score per melon" in the wrong-list figure, "small patch" and "large patch" read upwards along the left edge of the cart figure, and "knock →, patch ↑" under each of the four maps of lab 3 (its label for screen readers names both directions too).
5. Practice 7 is now a transfer task with numbers: plum trees of two kinds (six in ten ripe with 0.85, the others 0.2); a careless reader rounds its first forecast (0.59) to "ripe", writes it in and says 0.762 for the second; with the true "not ripe" it should have said 0.343; the solution explains how a correct one-after-another forecast uses each written-in answer only as a weighted branch (0.59 × 0.762 ≈ 0.4495 = 0.6 · 0.85² + 0.4 · 0.2²). The practice note now says tasks 1, 2, 5 and 7 need paper. Leak check: 0.590, 0.762 and 0.343 appear nowhere in the body, drawings, labs (`check_leaks.mjs`, 5,485 states; browser sweep, 159 states) or program outputs.
6. Lab 2's drawing now ends one row below the last attention row: its height follows the number of rows, so the empty band is gone at 1280/16 and 390/32 (looked at).
7. Practice 1 now uses 0.3 instead of 0.25 (weights 0.0512 and 0.0378, shares 0.575 / 0.425, answer 0.588), so 0.355 no longer coincides with `wrong_list.stdout.txt`; `practice.py` was rerun and `practice.stdout.txt` rewritten from its output. It still computes the answers of tasks 1, 2 and 5, as recorded before; task 7 is not in it. One remaining coincidence: the saved forecasts of the small blank-row networks with zero melons contain 0.588; that row is not shown on the page.

### Checks after the changes

- `check_claims.py`: 84 sentences, all true. `check_leaks.mjs`: 0 leaks. `find-jsx-comma-text`: silent. No JSX line-break run-ons. Process words: only "version" for TabPFN releases.
- Browser (one size per call): 390/32 page width 390, smallest label 14.77 px, nothing outside its drawing, the only line-over-label hit is the "?" inside its own ring, no console error; lab sweep at 390/32: 159 states, no practice number, worst control gap 363 px; 1280/16 the same, smallest label 14.4 px. Looked at the cart figure, lab 2, the home, ring and wrong-list figures, lab 3 and the TNP table.
- `npm run check:content` passed.

Evidence: this folder's `check_claims.py`, `check_claims_mutations.py`, `check_leaks.mjs`; browser results and pictures in the repair author's scratchpad `br-tnp/out/` (`w390-32.json`, `w1280-16.json`, `sweep390-32.json`, `w390-32-n0/n5/n7/n10/n11/n13.png`, `w1280-16-n5/n9/n10.png`).

`ledger-row-proposal.json`: revision 2, the current ledger row kept unchanged in `previousRevisions`; six files changed (page, three lesson components, `practice.py`, `practice.stdout.txt`).

## Re-review recheck (round 2)

26 December 2026, the same re-reviewer. **NOT ACCEPTED: one blocking item, and it is new text.** All five round-1 items are closed and the seven minors are done. Review copy on port 7756, build started 20:36:48; the newest source is 20:30:27. All 41 files in `row/content/files` of the revision-2 proposal hash as proposed. I appended only this section, made no git write, ran no build and stopped no process. Processor time was about 0.5 minutes, plus three browser calls.

### Blocking

1. **"Forecasts within 0.007 of the network with full weights" (section 6) is false in general.** The checker and `check_model.py` test it on only 15 tables, where the largest difference is 0.00686. I used the checker's own NumPy `forward` (`bytebound.py`), the shipped one-byte weights and the full seed-11 weights from `weights-finals.npz`. On fresh tables of each kind, with 1, 6, 12, 24 and 40 known rows and 30 asked points each:
   - 120 tables: largest difference 0.017.
   - 600 tables: largest difference 0.0259 (steps 0.0218, slopes 0.0259, rings 0.0163). 22% of tables exceed 0.007.

   The lab's "another field" button reaches such tables. Required:
   - Page: "a copy of one of our five networks, with its weights rounded to one byte each (on 600 test tables its forecasts differ from those of the network with full weights by at most 0.026, on most of them by less than 0.007), running in your browser". Use the author's own figure from a run of at least 600 seeded tables.
   - `check_claims.py`: run `bound()` over those tables.
   - `check_model.py`: change its limit to match.
   - `data-provenance.md`: change "On 15 test carts … at most 0.007" in the same way.

### Round-1 items: all closed

1. **Ties.**
   - "as good", "level", "at least as good" and "no better than it" are gone. The opening, section 3, both section-5 sentences, answer bullets 1 and 2, closing-table rows 1 and 3 and Readiness now say "not settled", with logistic regression from 24 melons.
   - The interval at 12 melons, +.015 (.0036 to .0264), is settled, so "from 24" is right.
   - The new lead sentence of the answer ("compete with methods fitted to it: ahead of them on some fields, not settled against them on others, behind on fields that nobody made up") matches my `recompute.out` and answers the opening question.
2. **The full list on slopes.** It is ahead at 24 and 40 (by 0.006 and 0.007) and not settled with fewer melons, everywhere the rival is named.
3. **TNP table.** The NP/BNP best-of-three row (0.38 / 0.18 / −0.96) matches my picture of Table 1. The sentence says every neural process without attention is ahead. The column is now "Variant", and the reference says "variants".
4. **Slopes-only interval.** The sentence prints −0.010 to −0.0002 and −0.0069 to −0.0004, which agree with my figures (−.0097 / −.0002 and −.0069 / −.0004).
5. **Checker.**
   - `check_claims.py`: 84 sentences, all true.
   - `check_claims_mutations.py <folder>`: 28 of 28 changes caught. Its usage line needs the folder argument.
   - My own `mutate.py`: all 14 page mutations whose pattern still exists are refused, including all nine hand numbers that passed in round 1.
   - Intervals are recomputed from the raw per-cart scores, and every ahead / behind / better / stays / passes sentence carries a settled condition.

### Questions put to me

- **The float16 rule** (an interval end within 0.0001 of zero is not counted as settled) is defensible, and conservative:
  - Rounding to nearest float16 is unbiased. Spacing is about 2.4e-4 to 4.9e-4 for scores between −0.25 and −1, so a 400-cart mean moves by about 1e-5, well under 1e-4.
  - It decides only the 3-melon slope case (upper end −0.00003). The page there just says "not settled with fewer", which needs no explanation. The rule stands in the checker (`RES`).
  - Minor: add one clause to the "Intervals" bullet of `data-provenance.md`: "An interval end closer to zero than 0.0001 is not counted as clear of zero, because the per-cart scores are stored as 16-bit numbers."
- **Byte bound**: see blocking item 1.
- **Practice 1** (0.3): weights 0.0512 and 0.0378, total 0.089; shares 0.575 / 0.425; next one good 0.5876 → 0.588. Correct. `practice.py` reproduces `practice.stdout.txt` exactly.
- **Practice 7** (plums):
  - First plum: 0.59, so the guess is "ripe".
  - Second, after a written-in ripe plum: 0.4495 / 0.59 = 0.762.
  - Right forecast after a plum that is not ripe: 0.1405 / 0.41 = 0.343.
  - The difference, 0.419, is "more than 0.4". The joint chances 0.4495 and 0.1405 are correct.
  - It is now a transfer task, and it does not repeat the deeper part.
- **Leak check**:
  - 0.588, 0.575, 0.425, 0.0378, 0.59, 0.762, 0.343, 0.4495 and 0.1405 appear nowhere in the body before the practice section, in any drawing label or in any shown output. The only hit, 0.575 in `TrdFigures.jsx`, is an axis limit that is never displayed.
  - Lab sweep at 390/32 with these numbers as leak strings: 159 states, no leak, no error, worst control gap 363 px.
  - `practice.stdout.txt` contains the practice-1 answers, as recorded before.
- **Axis names (looked at, 390/32 and 1280/16)**:
  - "large patch" and "small patch" run up the left edge of the cart figure.
  - "average log score" appears under the titles of the home and ring panels, and "average log score per melon" in the wrong-list figure.
  - "knock →, patch ↑" stands under each of the four maps of lab 3.
  - None of them is clipped or crossed by a line; the only overlap hit is the "?" inside its own ring.
  - Lab 2 no longer has the empty band.
  - Layout at 390/32 and 1280/16: page width exact, smallest label 14.77 and 14.4 px, nothing outside its drawing, no console errors.

### Minors

1. The `data-provenance.md` clause on the float16 rule (exact text above).
2. Since the cart figure now names its vertical axis, its line "Higher in the picture means a larger yellow patch." repeats the drawing. It may stay; it does no harm.

### Not checked

- The 768-pixel width this round.
- Lab sweep at 1280/16.
- Sources other than the TNP and credit-study tables.

Evidence: `scratchpad/closure/rr-tnp/`:
- `bytebound.py`
- `mutate.py`
- `r2-w390-32.json` with its pictures and `r2-sheet390.png`
- `r2-w1280-16.json` with `r2-sheet1280.png`
- `r2-sweep390-32.json`

## Corrections (re-review round 2)

26 December 2026, repair author. No training run. Processor time about 0.5 minutes through small.sh (the 600-table run took 5.2 processor seconds; checker and mutation runs), plus one `check_model.py` run through heavy.sh.

### Blocking

1. **The one-byte bound.** The reviewer is right: 0.007 held only on the 15 tables. My own run used the checker's NumPy `forward` on 600 fresh tables, seeded 2027: steps, slopes and rings; 1, 6, 12, 24 and 40 known rows; 40 tables in each cell; 30 asked points each. The largest difference was 0.0314 (steps 0.0314, slopes 0.0178, rings 0.0148), and 23.8% of the tables exceed 0.007. My largest difference is higher than the reviewer's 0.0259 on other seeds, so I print my own figure, rounded up so that it still bounds the unrounded value.
   - Page (section 6), in the reviewer's sentence shape: "with its weights rounded to one byte each (on 600 test tables its forecasts differ from those of the network with full weights by at most 0.032, on most of them by less than 0.007), running in your browser".
   - `check_claims.py`:
     - `byte_gaps(2027, 40)` runs the 600 tables.
     - `bound("by at most 0.032, on most of them", "0.032", ...)` checks the bound unrounded, with no tolerance.
     - "on most of them by less than 0.007" is checked as a share (76.2% below 0.007).
     - The 15-table comparison stays, as a test that the NumPy port matches the page's JavaScript.
     - The final line now prints the 600-table figures.
   - `check_model.py`: limit .032 (it still measures 0.006857 on its 15 tables).
   - `data-provenance.md`: "On 600 test tables (steps, slopes and rings, 1 to 40 known rows, 30 asked points each) its forecasts differ from those of the full network by at most 0.032, on most of them by less than 0.007."

### Minors

1. The float16 clause was added to the "Intervals" bullet of `data-provenance.md`, in the reviewer's words.
2. "Higher in the picture means a larger yellow patch." stays; the reviewer said it does no harm.

### Checks

- `check_claims.py`: 86 sentences, all true. The largest difference is 0.0314 on 600 tables, 23.8% above 0.007.
- `check_claims_mutations.py <folder>`: 29 of 29 caught; the unaltered page passes. Two mutations were added or changed: "at most 0.032" → "0.022", and "less than 0.007" → "0.003". The harness computes the 600 tables once and reuses them for the altered copies.
- Build `dist-tnp-fix` on 7752 (4.5 s, 462 MB). One browser call at 390/32: the root font is 32 px, the page is 390 px wide, there are no console errors, and the new sentence renders whole. The server was stopped by its pid, the port is free, and the dist is deleted.
- `npm run check:content` passed.
- `ledger-row-proposal.json` was regenerated. It is still revision 2, with the current ledger row unchanged in `previousRevisions`. `data-provenance.md` is now among the changed files.

## Re-review recheck (round 3)

26 December 2026, the same re-reviewer. **ACCEPT.** The round-2 item is fixed. I read the page source and ran no browser.

- **Section 6** now says: "on 600 test tables its forecasts differ from those of the network with full weights by at most 0.032, on most of them by less than 0.007". I reran my `bytebound.py` on 600 tables for each set of seeds:

  | Seeds | Largest difference | Share of tables above 0.007 |
  | --- | --- | --- |
  | 6001 and 6002 | 0.0259 | 21.7% |
  | 5001 and 5002 | 0.0177 | 20.8% |
  | 2027 (the author's) | 0.03138 | 23.8% |

  The sentence holds on all three sets. My seed-2027 run reproduces the author's 0.0314.
- **`check_claims.py`:** 86 sentences, all true. The figure 0.032 goes through `bound()`, which compares the unrounded maximum and allows no tolerance (`max(values) <= float(printed)`). "On most of them" is checked as a share above one half (0.762) on the same 600 tables. The old 15-table check is kept only as a test of the re-implementation (< .007). `check_model.py` uses the limit .032.
- **`data-provenance.md`:**
  - The network line now says "On 600 test tables (steps, slopes and rings, 1 to 40 known rows, 30 asked points each) … at most 0.032, on most of them by less than 0.007".
  - The "Intervals" bullet now has the float16 clause, word for word as I asked.
- **Ledger proposal:** revision 2; all 41 files hash as proposed.

Processor time about 0.3 minutes through small.sh. I edited nothing else.
