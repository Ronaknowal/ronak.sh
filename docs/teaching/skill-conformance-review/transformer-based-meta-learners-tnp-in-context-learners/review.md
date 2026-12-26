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
