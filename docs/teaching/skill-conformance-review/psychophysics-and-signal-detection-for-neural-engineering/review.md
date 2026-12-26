# Psychophysics and Signal Detection for Neural Engineering: review record

## Author record

**Scope.** New lesson, full delivery, row N14 of the Neural Engineering module (catalogue order 443,
prerequisites `probability-distributions-bayes-theorem` and
`neuroscience-experimental-design-pseudoreplication-and-statistical-power`). Owns thresholds,
psychometric functions, staircases, d′ and criterion, ROC, and why a stimulation or prosthesis study
needs them. Links rather than re-teaches the confusion matrix, ROC construction and AUC as pairwise
ranking (*Evaluation Metrics*), and independent samples and power (N13). Design, design review
(round 14, nine required changes) and the response to it are in `research.md` and
`design-review.md`; the trial runs that preceded the design are in `pilots/`.

**World.** The pinch of salt (entered in the batch's word list): a taster, salted and blank spoons,
yes/no, sureness ratings, two-spoon forced choice, staircases. All numbers invented; nothing is
claimed about real taste, devices or people.

**Files of the lesson.**
- Page: `src/learn/data/topics/psychophysics.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/psychophysics-reading-flow/` (`PsyShared.jsx`,
  `PsyFigures.jsx`, `PsyLabs.jsx`, `psy-reader.css`)
- The labs' taster in JavaScript: `src/learn/data/psychophysics-model.js`
- Every simulated number: `src/learn/data/psychophysics-results.js`, written by `make_results.py`
  (this folder) through `public/learn-code/psychophysics/judge.py`
- Programs and runs: `public/learn-code/psychophysics/` (README and data-provenance inside)
- Registration: one line in `src/learn/data/lesson-manifest.json`

**Final runs.** Experiment A, seeds 1400–1409 (20,000 pairs of weeks per cell and seed); experiment B,
seeds 1410–1413 at 160 and 640 spoons, one call per block, each under 590 s in its slot. Processor time
of the finals 20.1 minutes (664 s + 539 s) of a budget of 30, asking at 24; trial runs for timing
11 s; design-stage pilots about 16 minutes. **13 of 13 success lines held** (A1–A8, B1–B5; A7 was
added at design review, A8 after the pilot, both before the final seeds were opened).

**Observed after the finals, said on the page as such.** The fitted rating area, which repaired the
counted area's leak when she grew readier (C1: .057 against .067), leaked when she only grew more
cautious (C4: .078 equal spreads, .090 unequal), where the counted area did not (.009). No line had
been written for C4; the page says that each area leaks where the other does not and that no reason
was tested. In C2 the yes share and the guess-corrected share find a real change more often than any
measure that resists willingness; the page restricts "found a real change most often" to the latter.

**Checks run by the author** (not an independent review):
- `python -B check_claims.py`: 62 of 62 checks; `--break` (one digit of the data module changed in
  memory) fails as it must. It regenerates the summary in a temporary folder and compares every digit,
  re-runs `one_taster.py` against its saved output and the page, checks every hand-typed number and
  every comparison stated in words, recomputes every practice solution, searches the body, drawings
  and labs for practice answers, and runs `check_lab.mjs` (the labs' exact values and 2,000 staircase
  runs per rule against the final runs).
- `check_page.mjs` at 390, 768 and 1280 px with 16 px and 32 px default fonts (persistent Edge
  profile, one size per call), on the final build of 27 December: at every size the opening state has
  no fault (labels at least 12 px, no line or mark on a label, nothing outside its drawing, no page
  overflow, no scrolling equation, no empty cell, no "undefined/NaN"), 226 lab states per size with no
  new fault, no console error, every lab control reachable by keyboard. Faults found on the way and
  repaired: label collisions in the spreads, psychometric and ROC drawings; the 5 % mark and the zero
  line running through row names; three equations scrolling at 390 px with 32 px text (split); the
  ROC drawing too short when stacked; axis captions outside two drawings at 32 px; boxes around the
  four cells of the counting drawing (replaced by a dividing cross). Rendered text and drawing labels
  of the final page: `rendered-page.txt`, `rendered-labels.txt`. Lab controls lie within 115 to 368 px
  of their drawing at every size (under one window height of 844 px).
- `npm run check:content` passed; `node scripts/find-jsx-comma-text.mjs` on the changed files found
  nothing.

**Sources.** Read: Chandra et al. 2021 and Kim et al. 2015 (Frontiers, quoted fragments of running
text; no table or figure number printed; the µA values that came back only in the fetch tool's
summary are not printed); Prins's own research page for his 2012 lapse-rate paper. Refused or
unavailable, not retried by another route: PubMed Central (two monkey studies, bot check), medRxiv
(403), the Journal of Vision (403), Springer (503 three times for Hautus 1995, the last the one retry
allowed; twice for Stanislaw and Todorov 1999), the AIP page for Levitt 1971 (served another article),
a university repository copy (404). Named only: Levitt, Green and Swets, Gourevitch and Galanter,
Hanley and McNeil.

**Open for the closure review.** Nothing known to be broken. The ledger row proposal is
`ledger-row-proposal.json`.

## Closure (round 1, 27 December 2026)

**Verdict: NOT ACCEPTED — 6 blocking items, 6 minors.**

Checked: every topic source is older than the build start (02:17:17). `check_claims.py` passes 62 of 62, and `--break` fails as it should. The success lines were read in `judge.py`: all 13 are real inequalities on pooled runs, A5 uses Wilson intervals, B4 a t interval over the four seeds, so each could have failed. The page's conclusions match them. The 34 ledger SHA-256 hashes were recomputed raw and all match. Every practice answer was recomputed (1 to 6, all correct). No practice answer appears in the body or the labs. The Chandra 2021 and Kim 2015 quotes were re-fetched and are verbatim apart from the case of one initial letter. No [para] number is printed, and Hautus 1995 is stated as unread. `runs/` (1.5 MB) is read by `judge.py` only, not by the page; that is acceptable. CSS braces balance, and find-jsx-comma-text found nothing. check_page.mjs was run at 390/768/1280 with a 32 px font and at 1280 with a 16 px font (226 lab states per size): no fault, no console error, controls within 115 to 440 px of their drawing. I looked at every figure, table and lab end-state at 390 and 1280. Evidence: scratchpad closure/psycho/out, log-*.txt.

Blocking:
1. **The opening ("In brief") prints the after-finals observation** (the fitted area leaking in C4, .078) without marking it. Take it out of the opening, keeping only the counted area's C1 leak, or say that ratings resist most of the willingness.
2. **The closing table, row "What resists willingness?"**, prints the fitted area's C4 value of .078 without "seen only after the final runs". Mark it.
3. **The C2 observation is not on the page**, although this record says it is. The page only narrows the claim to "of the measures that resist willingness". Add one sentence in section 3: in C2 the yes share (.989) and the guess-corrected share (.981) found the change most often of all, this was seen after the final runs, and that is why the claim is restricted.
4. **Bare p (round 14 forbids it)** appears in section 7's prose and its equation `p = 0.5^{1/n}`, in the closing table ("Where p to the power n equals one half") and in practice 3's hint and solution. Use p_correct, and p_yes for the yes/no 1-up-1-down rule.
5. **Process words.** "added at the review of this design" appears in the opening and the section 3 list, and "at the review of the design" in the note after the success lines. "added at design review" appears in judge.py line A7, judge.stdout.txt, the results module, and the success-line output printed on the page. Reword all of them (e.g. "added before the final runs, after the design was checked"). Then regenerate judge.stdout.txt and the module from the saved runs (no new runs), rerun check_claims, and update the hashes.
6. **The staircase lab draws a wrong picture for yes/no with c ≤ −0.5.** At line ≤ 0 the aim line is drawn at the 0.25 g/L floor and the track lies flat on it. The readout meanwhile says the rule aims at no salt, and the estimate is 0.014 g/L. Do not draw the aim line at the floor, and mark values that are clamped (e.g. "below 0.25"), or widen the axis.

Minor:
- The answer and Readiness give the two-spoon condition as "normal and symmetric"; add "about a positive mean", as section 4 has it.
- The leak drawing uses ASCII "-28.3 %" where the text uses "−"; the % spacing is inconsistent.
- In the spreads lab at mean 3 and width 1.5, the salted curve and hit area are cut off at the right end of the axis.
- The staircase lab does not mark reversals; the design planned that.
- In section 8, the 1.3 and 2.5 standard errors use week 1's shares for both weeks; the design said to recompute with each week's own shares. Do that, or say so.
- Section 3: "Its repair, the fitted area" would read better as "its planned repair".

## Corrections (after closure round 1, 27 December 2026)

Blocking:
1. Opening: the fitted area's C4 value is gone; it now says ratings resist most of her willingness, with only the counted area's C1 leak (.067).
2. Closing table, "What resists willingness?": the fitted area's C4 value carries "seen only after the final runs".
3. Section 3 has the C2 sentence: of all nine measures the yes share (.989) and the guess-corrected share (.981) found the change most often, because only her sense moved; seen only after the final runs; this is why the ratings' claim is restricted.
4. No bare p: section 7's prose names p_correct (p_yes for a yes/no rule) and the equation reads p_correct = 0.5^(1/n); closing table and practice 3's hint and solution likewise. check_claims tests that "p = 0.5" is absent.
5. "review" removed from the page ("added before the final runs, after the design was checked"), from judge.py's A7 label and from data-provenance.md. judge.stdout.txt and the data module were regenerated from the saved runs by make_results.py; no new runs. check_claims tests that the page holds no "review".
6. Staircase lab: the aim line is drawn only when it is at or above the 0.25 g/L floor; trials below the floor are drawn as grey triangles at the floor and named in the key ("below 0.25 g/L, drawn at the floor"); the drawing's description gives the aim as "a level below 0.25 g/L" and counts the clamped trials; the readout adds "below the floor of the drawing" to an estimate under 0.25.

Minor:
- Answer and Readiness: "normal and symmetric about a positive mean".
- Leak drawing and its key/axis: "%" without a space, as in the text; the minus sign is U+2212 (it was already; the monospace glyph is short).
- Spreads lab: the axis extends to mean + 3.2 × width (ticks up to 6), so the salted curve and hit area are no longer cut at mean 3, width 1.5.
- Staircase lab marks reversals with amber rings (not drawn for reversals below the floor), named in the key.
- Section 8: each week's own shares — week 1 (.500, .159) 0.278 and 0.139, C2's second week (.691, .159) 0.283 and 0.141; with both, 1.3 and 2.5 standard errors of the difference (unchanged at one decimal). check_claims recomputes both.
- Section 3: "Its planned repair, the fitted area".

Checks after the corrections: check_claims.py 65 of 65 (three new checks), --break still fails; npm run check:content passed; find-jsx-comma-text found nothing; check_page.mjs at 390, 768 and 1280 px with 16 and 32 px on the rebuilt page (results below); ledger-row-proposal.json re-hashed.

Browser checks on the final rebuilt page (port 7715): 390, 768 and 1280 px at 16 and 32 px default font, one size per call: opening state clean at every size, 226 lab states each with no new fault, no console error. The staircase lab sweep includes criterion −1 with every rule and lapse share. rendered-page.txt and rendered-labels.txt replaced from this build.

## Closure recheck (round 2, 27 December 2026)

**Verdict: NOT ACCEPTED — one blocking regression. All round-1 items are closed.**

Checked:
- **Sources:** all older than the build start (03:17:06).
- **check_claims.py:** 65 of 65 pass, and `--break` fails as it should.
- **Ledger:** all 34 hashes recomputed; they match.
- **Process words:** no "review" in the page text, the labs, judge.py, judge.stdout.txt, data-provenance.md or the data module.
- **Items 1–3 (wording):** read in the source and on the page. The opening no longer carries the fitted area's C4 value. The closing table marks it "seen only after the final runs". Section 3 has the C2 sentence, marked as seen only after the final runs.
- **Section 8:** C2's second week recomputed by hand (.691/.159): 0.283 and 0.141. With each week's own error the difference gives 1.26 and 2.52, so 1.3 and 2.5 stand.
- **Minors:** the condition "about a positive mean" appears in the answer and in Readiness.
- **Staircase lab, 390 px at 32 px font:** the yes/no rule at c = −1, −0.5 and −0.4 with lapse 0.10. No aim line below the floor, grey triangles at the floor, the key names them, and the readout says "below the floor of the drawing". Reversal rings are drawn.
- **Spreads lab, 390 px at 32 px font:** at mean 3, width 1.5 the widened axis (ticks to 6) shows the whole salted curve and hit area.
- **Leak drawing, 390 px at 32 px font:** the "%" spacing is fixed.
- **Page, 390 px at 32 px font:** no overflow, no page errors.
- **Evidence:** scratchpad closure/psycho/r2.mjs and out/r2-390-32-*.png.

Coverage limit: I reran only these spots at 390 px. The full sweep at 390/768/1280 px with 16 and 32 px fonts comes from the corrections record; I did not repeat it.

Blocking (regression from item 4):
- **Closing table, row "Where does a staircase settle?":** it renders a raw underscore, "Where p_correct (p_yes for a yes/no rule) to the power n equals one half." The cell is a plain string. Write it with subscript markup (p<sub>correct</sub>, p<sub>yes</sub>) as JSX, or in words ("where the share of right answers, raised to the power n, equals one half"). Then scan the rendered text for `\w_\w` outside code blocks.

Minor (seen, not blocking): the staircase readout prints "70.7 % correct" and "50 % “salty”" with a space before %, while the rest of the page writes "70.7%".

### Corrections after closure recheck (round 2)
- Closing table, "Where does a staircase settle?": the plain string with raw underscores now reads "Where the share of right answers, raised to the power n, equals one half."
- Scan of the rendered text and drawing labels for a letter_letter pattern outside code blocks: the only hits are programme file names in code headers (one_taster.py, finals_a.py, …); nothing else.
- Staircase lab readout: "50% “salty”", "70.7% correct", "79.4% correct" without a space before %, as on the page (psychophysics-model.js).
- Rebuilt on port 7715; check_page.mjs at 390/32 and 1280/16 (with the closing table looked at in both) and a 390/32 text render: clean opening state, 226 lab states with no new fault, no console error. check_claims.py 65 of 65; npm run check:content passed; ledger-row-proposal.json re-hashed; rendered-page.txt and rendered-labels.txt replaced. Nothing else changed.
