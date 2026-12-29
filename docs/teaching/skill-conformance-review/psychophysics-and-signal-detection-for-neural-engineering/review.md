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

## Diagrams added (27 December 2026)

Owner's request for drawings of what the lesson explains (visual audit, section 11, and the rule "Draw everything the topic explains"). All new figures are in `PsyFigures.jsx` and keep the page's colours (blue the salted spoon, neutral the blank one, amber her line, salmon a bias or a false claim); boxes are drawn as paths so their labels can sit inside them under the page's layout check. Each has an accessible description, a caption that says what to notice and a walk-through or lead in `psychophysics.jsx`; no number, claim, source mark, link, result, practice or code output changed. The opening paragraph of section 4 and the paragraph on her six sureness steps in section 3 were split to place the drawings.

- **ChainFigure** (audit 11.2), section 1 after the paragraph that begins "Start with the biology": the taster as a chain from top to bottom, a spoon, the tongue and nerve adding a wobble, a sensation drawn from one of two spreads, her line, her answer; the key says where d′ and c live.
- **StepsFigure** (extra), section 3 after the description of her six sureness steps: the two week-one spreads with her five cuts (her line at 1.0 and 0.5 and 1 widths either side) and the six steps numbered from "sure not salty" to "sure salty".
- **TimelinesFigure, soup** (audit 11.1), section 4 after "There is no “yes” to be willing about.": yes/no (one spoon, salted or blank → salty? → yes or no) and two spoons (spoon 1, spoon 2, order by coin → which saltier? → 1 or 2), with the salmon note where a lean to spoon 1 can enter.
- **TimelinesFigure, designs** (audit 11.1, second half), section 10 after the monkey paragraph, with a one-line lead: the rats' yes/no task (stimulus or none → withdraw?) and the monkeys' two-interval task (interval 1, interval 2 → which?) on the same templates.
- Skipped: audit 11.3, the staircase rule (lower value). The staircase lab directly under section 7 already draws one run step by step with its rule and target level, so a static copy would only repeat it.

Checks: built with `build-one-lesson.mjs`; every new figure looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font (one height corrected in StepsFigure before the checks). `check_page.mjs` at 390/32, 768/32, 1280/16, 390/16, 768/16 and 1280/32: opening state clean, 226 lab states each with no new fault, no console errors (one label of StepsFigure ran past the drawing at 390/32 and was shortened; 390/32 was rerun after the fix). rendered-page.txt and rendered-labels.txt replaced from a 390/32 text render of the final build. `check_claims.py`: 65 of 65 checks hold, including the practice-answer scan of the page source and the drawing folder.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Built alone with `build-one-lesson.mjs` (port 7762), page read in order. ChainFigure, StepsFigure and both TimelinesFigures looked at in screenshots at 390/32, 768/32 and 1280/16; the staircase lab's opening state also looked at. `check_page.mjs` at those three sizes: opening state clean, 226 lab states with no new fault, no console errors. Freshly rendered 390/32 text and labels are identical to the folder's `rendered-page.txt` and `rendered-labels.txt`. `check_claims.py`: 65 of 65 hold. That checker reads the page source and the drawing folder, not rendered text; its practice-answer scan covers the new labels and captions. `git diff` of `psychophysics.jsx`: additions plus two paragraph splits; no number, source mark, link, result, practice or program output changed.

Each figure checked:
- ChainFigure: spoon → wobble → sensation from one of two spreads → her line → answer; the key puts d′ in the spreads' distance and c in the line.
- StepsFigure: week one, μ = 1, line at 1.0 (c = +0.5 on the page), cuts at 0, 0.5, 1, 1.5, 2, six steps numbered from "sure not salty".
- TimelinesFigure, soup: yes/no against two spoons, with the first-spoon lean in salmon.
- TimelinesFigure, designs: Chandra's rats (yes/no, withdrawal) and Kim's monkeys (two intervals), as quoted on the page.

Each is placed where its idea is first explained and has a walk-through.

**The skipped audit item 11.3 (the staircase rule):** I agree with the skip. The staircase lab directly under section 7 draws one run trial by trial: right and wrong answers, the steps that follow them, the reversals, and the dotted level the rule aims at. Its readout states the target (70.7% for 1-up-2-down), and the equation p_correct = 0.5^(1/n) is printed just above it. A static copy would repeat the lab. Optional: a short label in the lab's key or prose ("one wrong: up; n right in a row: down") would make the rule readable from the drawing itself.

**Verdict: ACCEPT.**

Optional: ChainFigure's key says "her line: where it stands is c". The page defines c from the point halfway between the two means (line at c + μ/2). "Where it stands, measured from halfway between the spreads, is c" would match.

## After the diagram review (27 December 2026, author)

- **Staircase lab:** the drawing now carries the rule under its axis, "one wrong: up; n right: down", with n taken from the chosen rule (1, 2 or 3); its description says the same in words. Nothing else in the lab changed.
- **ChainFigure key:** "her line: where it stands is c, her willingness, measured from the point halfway between the two spreads", as section 2 defines c.

Checks: rebuilt; the lab and ChainFigure looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at 390/32, 768/32 and 1280/16: opening state clean, 226 lab states with no new fault, no console errors. rendered-page.txt and rendered-labels.txt re-rendered at 390/32; `check_claims.py`: 65 of 65 checks hold (check_lab.mjs included).

## Diagram recheck (27 December 2026, reviewer)

Scope: the staircase lab's rule line and the ChainFigure key. Rebuilt alone (port 7762). The staircase lab and ChainFigure looked at at 390/32, 768/32 and 1280/16, and the lab's swept states (1-up-1-down and 1-up-3-down) looked at too. `check_page.mjs` at the three sizes: opening state clean, 226 lab states with no new fault, no console errors. Fresh 390/32 text and labels are identical to the folder's rendered files. `check_claims.py` (which reads source and the drawing folder, check_lab.mjs included): 65 of 65 hold.

- Staircase lab: "one wrong: up; n right: down" under the axis. n follows the chosen rule (1, 2 or 3, seen in the swept states) and does not overlap the axis label.
- ChainFigure key: c is now "measured from the point halfway between the two spreads", as section 2 defines it.

No regressions found. **Verdict: ACCEPT.**


## Full pass (29 December 2026): drawings, text and sources

Author record, not an independent review. Drawing plan and source log: research.md, "Drawing plan (full pass, Dec 2026)".

**Drawing added** (psychophysics-reading-flow/PsySetupFigures.jsx): DesignsFigure (section 10) — the rat at its nose-poke port with the macro-sieve electrode on the sciatic nerve (enlarged), and the macaque beside a brain with the somatosensory strip and electrode dots. Simplifications named in the caption. Drawing changed: TimelinesFigure 'designs' caption names both papers.

**Text changes:** section 7's lapse paragraph now reports Prins 2012 from the paper and adds his remedy; section 9's advice adds that remedy; section 10 walks through the new drawing (the rat decides whether a sensation earns a "yes"; the monkey only says which interval).

**Source changes:**
- Confirmed/added: Prins 2012 read in the journal's open full text ("[source, as quoted by Prins]" replaced; remedy added).
- Notes kept, naming the sources: Hautus 1995 and Stanislaw & Todorov 1999 (UNAVAILABLE: Springer HTTP 503 on 29 Dec, not in PMC) with what they would have checked; the unread monkey studies (Cone et al., PMC6220593; Kim et al. 2015 PNAS, PMC4679002) and the human preprint, named, nothing resting on them. Note removed: the Prins research-page entry.
- Bare tags replaced: 3 ("[source; animal]" ×2 on the page, 1 in the TimelinesFigure caption); every page tag links to an id in Technical references.
- check_claims.py (reads the page source): new checks that the lapse claim cites the paper, that the two unavailable sources stay named, and that no bare tag remains.

**Finishing (29 December 2026):** No change after the author pass.

**Checks:** check_claims 68 of 68 (reads the page source); check_page 390/32 and 1280/16: opening state clean, 226 lab states with 0 new faults, errors none. `npm run check:content` and `node scripts/find-jsx-comma-text.mjs` pass.
