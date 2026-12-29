# N14 research and design (stage 1)

Topic id: `psychophysics-and-signal-detection-for-neural-engineering`
Catalogue title: **Psychophysics and Signal Detection for Neural Engineering**
Category `computational-neuroscience`, order 443, status `planned`, catalogue prerequisites
`probability-distributions-bayes-theorem`, `neuroscience-experimental-design-pseudoreplication-and-statistical-power`
(checked in `src/learn/data/generated/navigation.js`). Short name proposed `psychophysics`, drawing
classes `psy-*`, port 7715, dist folder `dist-psychophysics`.

Curriculum entry (`src/learn/data/curriculum/neural-expansion.js`, line 162 on): outcomes "Interpret
psychometric functions and signal-detection sensitivity under stated assumptions" and "Explain the
effects of response criterion, lapse rates and task design"; visual question "Did perception improve,
or did the person become more willing to say yes?"; practice "two synthetic detection experiments with
equal accuracy but different error patterns"; review focus "equal-variance assumptions,
extreme-proportion handling and task accessibility; do not require new human experiments". This
design keeps all four.

Owns (brief, wave two): thresholds, psychometric functions, staircases, d′ and criterion, ROC; why a
stimulation or prosthesis study needs it. Leaves: neural decoding (rows 494-495), experimental design
in general (N13).

Everything below is stage 1. Pilot programs and outputs: `pilot_a.py`, `pilot_a2.py`, `pilot_b.py`,
`pilot_b2.py` and their `.out` files in this folder. Pilot processor time about 16 minutes in all
(2.2 + 2.6 + 452 + about 500 s; the second staircase pilot was stopped by its 590 s slot limit after
three of its four blocks, and the fourth block is not quoted).

---

## 1. The reader's question, and the answer in plain words

**Question.** A friend tastes spoonfuls of soup with her eyes shut. Some spoons have a pinch of salt
stirred in, some have nothing. Last week she said "salty" to half of the salted spoons; this week, to
69 in 100. Did her tongue get better, or is she simply readier to say yes? And the same question in the
form an engineer meets it: a new stimulation pattern makes people say "I felt it" more often. Did the
device improve what they perceive, or did something change how willing they are to report? How should
a threshold be measured so that its answer does not depend on that willingness?

**Answer, in plain words (pilot numbers, to be replaced by finals).**

1. **The yes share on salted spoons alone cannot answer it, in either direction.** In our simulated
   taster [ours, pilot A2, 400 spoons a session], when only her willingness moved, the yes share
   "showed an improvement" in 98.9 % of repeated experiments; when her sense really improved but she
   became more cautious at the same time, it showed one in 0.7 %. It needs the blank spoons.
2. **The counted fixes are only half fixes.** Percent correct and "hits minus false alarms" use the
   blank spoons, yet a change in willingness alone raised them (claims in 14.2 % and 15.6 % of
   experiments against the 5 % a fair test allows), because both peak when the line is drawn halfway
   between "nothing" and "pinch". A taster who stops being over-cautious scores better with an
   unchanged tongue. When sense rose and she grew cautious, they caught it in 23 % and 30 %.
3. **Two things resist willingness, under conditions that the page states; a third resists most of
   it.** d′ (the distance between the two spreads of sensation, in units of their width) claimed 4.8 %
   when only willingness moved and the two-spoon choice (which of two is saltier?) 4.9 %. The area
   under her rating curve (she also says how sure she is), counted from the six steps, claimed 6.9 %:
   above the 5 % a fair test allows, because her six cuts move rigidly with her line (a [choice] of our
   world). Its repair, the fitted area (a straight line through the z-ROC points), is an arm added at
   design review; finals decide. d′ resists **only when salted and blank spoons give equally wide
   spreads**: with the salted spread 1.25 times as wide [choice], a taster who merely grew more
   cautious "improved" by d′ in 11.4 % of experiments, while the two-spoon choice stayed at 4.8 %.
4. **The ratings found a real change most often.** At an equal count of spoons, the rating area found a
   real improvement most often (94.4 %, against d′ 80.0 % and the two-spoon choice 78.6 %); each rating
   answer asks more of the taster, so this is equal spoons, not equal effort. The two-spoon score needs
   no model, and **when the difference of the two sensations is normal (symmetric and single-peaked
   about a positive mean) a preference for one spoon can only lower it, never raise it** (6.4; the
   proof uses the model). Each answer costs two spoons.
5. **A threshold is only a threshold of a stated task.** The salt level at which she says "salty" half
   the time fell by 37 % when only her willingness moved (theory: 1.00 to 0.63 g/L; pilot staircase
   −36.6 to −38.5 %). The level at which she picks the right one of two spoons 70.7 % of the time
   moved by at most 1.5 % [pilot]. Stopping at her first "salty" on a rising series (the method of
   limits, the hand rule) gave half the 50 % level and fell by 28 %.

What the engineer does differently after reading: put blank (sham) trials into every yes/no
experiment and report the false-alarm share beside the hit share; prefer a forced choice or confidence
ratings when the claim is about perception; when quoting a threshold, give the task and the level
("70.7 % correct in two-interval forced choice", not "the threshold"); fit or bound the lapse share;
and say how extreme counts (all yes, no false alarm) were handled.

Simple rivals, named unsoftened wherever the page concludes: **the yes share** (the hand rule), **percent
correct** and **hits minus false alarms** and **the guess-corrected yes share** (the counted rules), and
**the two-spoon choice** (the thing you can do with no model at all). In our pilots the two-spoon choice
draws with d′ on a criterion change and beats d′ when the spreads are unequal; the ratings beat both on
how often a real change is found. The model (d′) wins against nothing that needs no model, except on
convenience: it uses the yes/no trials that were already run.

---

## 2. The world: the pinch of salt

A friend tastes spoonfuls from one pot of plain soup, eyes shut. Before each spoon you stir in either a
pinch of salt (a stated number of grams per litre, g/L) or nothing: **the blank spoon**. Four ways to
ask her:

| asking | what she does | what it gives |
|---|---|---|
| yes/no | says "salty" or "not salty" | hits, misses, false alarms, correct rejections |
| yes/no with sureness | also says how sure: sure / think so / guess, on each side (6 steps) | a whole curve from one session |
| two spoons | tastes two, one salted, says which | percent correct, no "yes" to be willing about |
| a staircase | the next pinch is smaller after right answers, larger after a wrong one | a level, at a performance fixed by the rule |

What can change between two weeks: **her sense** (how far a pinch moves her sensation, against the
spoon-to-spoon wobble of sensation itself) and **her willingness** (where she draws the line for
saying "salty"). Both are invented quantities in an invented taster; **nothing on the page is a claim
about real taste**. Said once near the top, with the parallel: spoon = trial, pinch = stimulus pulse
(µA in a device), blank spoon = catch or sham trial, "salty" = "I felt it".

All numbers in the world are [choice]: pinch level for the yes-rate puzzle chosen so that d′ = 1.0;
sensation scale μ(x) = (x / 1.0 g/L)^1.5, so the d′ = 1 level is 1.00 g/L; blank sensation N(0, 1);
salted N(μ, σ_sig²) with σ_sig = 1.00 (equal spreads) or 1.25 (unequal); line (c + μ/2) = 1.0 (last week), 0.5
(readier), 1.5 or 1.6 (more cautious); lapse share p_lapse = 0, 0.04 or 0.05 (on a lapse she answers at
random).

---

## 3. The story, section by section (with the bridge and the need)

Biology first: the page opens with the biology that makes detection a decision. A sensing end
(N5's word) delivers a signal that varies from moment to moment even with nothing there; N3 already
showed that a recording is noisy without any input (the hash) and N5 that a sense delivers a signal,
not a verdict. Here that variability is inside the taster. **No new biological figure is printed**;
the variability is the model's assumption, stated as one.

1. **The puzzle.** Two weeks, two yes shares (50 % and 69 % of salted spoons). The question as above.
   Need: show that the reader's instinct (more yes = better) has two explanations.
   Bridge: "to tell them apart we need the spoons she should have said no to."
2. **Four outcomes and the blank spoon.** Hits, misses, false alarms, correct rejections; the blank
   spoon is the column that cannot be skipped. Confusion matrix, rates and their denominators are
   **linked** to *Evaluation Metrics*, not re-taught; new here is only that in a person the blank
   column exists only if you put it there. Two real studies' designs as examples of what was and was
   not recorded (section 9). Bridge: "with both shares in hand, a picture explains them."
3. **Two spreads and a line.** Sensation on blank spoons and on salted spoons as two bell curves;
   she says "salty" right of her line. Derive F = Φ(−(c + μ/2)), H = Φ((μ − (c + μ/2))/σ_sig); with equal spreads,
   d′ = z(H) − z(F) and c = −(z(H) + z(F))/2. Lab A here. Need: one number for sense that a moved line
   does not move. Bridge: "now test it against the plain alternatives."
4. **The scoreboard (experiment A).** Five conditions × six arms. Derivation 6.2 (percent correct and
   hits minus false alarms both peak at the halfway line) explains, beforehand, why the counted rules
   rise when an over-cautious taster relaxes. Need: show which number a lab may print. Bridge: "a
   cleverer formula is one way out; changing the question is another."
5. **Two spoons: change the task, not the formula.** Derivation 6.3: percent correct in the two-spoon
   choice is Φ(d′/√2) with equal spreads, and a preference for the first spoon can only lower it
   (6.4). Cost: two spoons per answer. Link: this percent correct **is** the area under the ROC curve,
   the pairwise reading of AUC taught in *Evaluation Metrics* (6.5). Bridge: "she can also tell us how
   sure she was."
6. **Ratings and her ROC.** Six sureness steps give five points of one curve from one session; the
   points line up on a straight line on z-paper whose slope is 1/σ_sig (6.6). Equal spreads: slope 1.
   Unequal spreads: slope 0.8, and d′ moves with the line (6.7): **where the description stops**,
   with the number. Bridge: "everything so far used one pinch size; a device engineer wants the
   smallest one that works."
7. **The psychometric function.** Percent "salty" (or percent correct) against pinch size; its bottom
   (false-alarm share in yes/no, 1/2 with two spoons), its top (1 − p_lapse, the lapse), its middle. A
   threshold is a level on it, always named with its level. Derivation 6.8: the 50 % yes level is
   x₅₀ = 1.0 g/L × (c + μ/2)^(1/1.5), so it moves with the line; the two-spoon level does not. Guess-correction
   (the bottom pegged to the false-alarm share, as one animal study did, section 9) halves the move but
   does not remove it (6.9). Bridge: "measuring a whole curve is slow; a staircase goes straight to
   one level."
8. **Staircases (experiment B).** 1-up-1-down, 1-up-2-down, 1-up-3-down; the level each settles at
   (6.10: p^n = 1/2). The method of limits as the hand rule. Lapses and their small push upward.
   Bridge: "every number so far came from a fixed count of spoons; how many does a claim need?"
9. **How many spoons, and what an all-yes session means.** Standard error of d′ (6.11) and what it
   says about 100 against 400 spoons; extreme counts and the two common corrections (6.12) compared on
   our taster. Trials are not people: link N13 for what counts as an independent sample and for power.
10. **What a stimulation or prosthesis study needs.** Two published animal designs, read and quoted
    with their conditions (section 9): a go/no-go study in rats with a 50 % threshold and a fitted
    guess rate, and a two-interval forced-choice study in monkeys with a 75 % threshold. What each
    recorded, why their microamps cannot be set side by side without the task. No clinical claim.
11. **Answer, closing table, Readiness.** The question and numbers of section 1 come back answered;
    the simple rivals named in each.

Deeper (skippable) parts: 6.7 unequal spreads in full; 6.12 corrections; staircase step-size choices.
The plain answer does not stand in a Deeper part; any term a skipper meets later is re-explained.

---

## 4. Overlaps

| idea | taught where | reminded here | new here |
|---|---|---|---|
| confusion matrix, TPR / FPR, precision | *Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)* | one sentence and a link; the page says hit share = TPR, false-alarm share = FPR | that a person's blank column exists only if the experimenter puts it in |
| ROC from a fixed score vector; AUC as the share of positive-negative pairs ranked right | same lesson, section 4 | named and linked | a person's ROC from **sureness ratings**; the two-spoon choice **is** that pairwise comparison, run on the tongue; z-ROC slope as a check of equal spreads |
| thresholds as decision policies, cost of errors | same lesson, section 3 | linked | the criterion as a property of the observer that drifts between sessions |
| calibration | *Calibration & Conformal Prediction* | not used | - |
| normal distribution, Φ, Bayes' rule | *Probability Distributions & Bayes' Theorem* | Φ and z = Φ⁻¹ used; the optimal line under priors given once as a Deeper aside | - |
| tests, intervals | *Hypothesis Testing & Confidence Intervals* | a one-sided z test at 5 % is used by every arm; linked | - |
| independent samples, pseudoreplication, power | **N13** (being written now) | trials within one taster are not people; linked | - |
| noise in recordings (the hash) | **N3** | one sentence: noise is there with nothing to detect | the noise is in the perceiver |
| the sensing end; "wrong letters" as a plain count | **N5** | N5's note says d′ and thresholds belong here: this page delivers them | - |
| recruitment, charge, response to current | row 506 | the µA figures of section 9 are thresholds of stated tasks, not recruitment | - |
| decoding a percept from neurons | rows 494-495 | named as the next step | - |

---

## 5. Experiment plan, fixed beforehand

Seeds: tuning and pilots used 11, 12, 21, 22, 31, 41, 42. Finals use **1400-1409** (row 14 × 100 + run)
and nothing else. No setting is chosen on the finals.

### 5.1 Experiment A: the yes-rate puzzle

- **Worlds**: equal spreads (σ_sig = 1.00) and unequal (σ_sig = 1.25); lapse p_lapse = 0 and 0.04.
- **Sizes**: 100 spoons a session (50 salted, 50 blank) and 400 (200 + 200). The two-spoon choice gets
  the **same spoons** (50 and 200 trials), and is also shown at the same number of answers (100 and
  400 trials) in a separate column, so both costs are visible.
- **Conditions** (week 1 → week 2; μ is the pinch's mean sensation, (c + μ/2) her line):
  C0 nothing changes (1.0, 1.0 → 1.0, 1.0); C1 willingness only ((c + μ/2) 1.0 → 0.5); C2 sense only
  (μ 1.0 → 1.5); C3 sense up and more cautious (μ 1.5, (c + μ/2) 1.6); C4 more cautious only ((c + μ/2) 1.5).
  Ratings: six steps cut at (c + μ/2) − 1, (c + μ/2) − 0.5, (c + μ/2), (c + μ/2) + 0.5, (c + μ/2) + 1 (her whole scale moves with her line).
- **Arms**, each named after what it computes, each with its usual one-sided z test at 5 % for "sense
  improved": the yes share on salted spoons (hand rule); percent correct over all spoons; hits minus
  false alarms; **the guess-corrected yes share** (H − F)/(1 − F) (added after pilot, see 5.4; its
  standard error by the delta method); d′ with the log-linear rule (add 0.5 to each count, 1 to each
  total) and its delta-method standard error (6.11); the rating area (ties counted 1/2) with the
  Hanley-McNeil standard error (formula named only, not read); **the fitted area** Φ(a/√(1 + b²)) from a
  least-squares line z(p_hit) = a + b·z(p_fa) through the five z-ROC points, tested with the delta-method
  standard error (added at design review); the two-spoon percent correct with a two-proportion test.
- **Runs**: 20,000 paired experiments per cell per seed, 10 seeds. Printed: claim share with a 95 %
  Wilson interval over all 200,000, and the range over the 10 seeds (digits must be stable across
  seeds).
- **Success lines** (numbers fixed now; the page prints any failed line as failed):
  - **A1** (equal spreads, p_lapse = 0, 400 spoons, C1): yes share claims above 0.90; d′ and the two-spoon
    choice each at most 0.07; rating area at most 0.08 (pilot .069: the scale's edges move with her
    line, a known small leak of the empirical area; if above 0.08 it is printed as a leak).
  - **A2** (same, C3): yes share below 0.05; d′, rating area and two-spoon choice each at least 0.70.
  - **A3** (same, C1 and C3): percent correct and hits minus false alarms above 0.10 in C1 and below
    0.40 in C3.
  - **A4** (unequal spreads, p_lapse = 0, 400 spoons, C4): d′ at least 0.09 while the two-spoon choice is at
    most 0.07.
  - **A5** (equal spreads, p_lapse = 0, 400 spoons, C2): rating area above d′ and above the two-spoon choice
    at equal spoons, with intervals that do not overlap.
  - **A6** (control): every arm in C0 between 0.03 and 0.07 in every world (a test that does not hold
    its 5 % is reported before anything else).
- **What could come out otherwise**: the rating area's leak might pass 0.08 (then ratings are not
  called criterion-proof); d′'s unequal-spread leak might be too small to see at 400 spoons (then the
  sentence is "visible at N spoons" with N measured, or "not seen"); lapses might make the two-spoon
  choice lose its power advantage over hits minus false alarms.

### 5.2 Experiment B: what moves a threshold

- **Taster** as above with equal spreads; line (c + μ/2) = 1.0 or 0.5; lapse p_lapse = 0 or 0.05.
- **Budgets**: 160 and 640 spoons (a two-spoon trial counts 2).
- **Methods**: method of limits, rising (start 0.2 g/L, +0.1 g/L until the first "salty"; repeat runs
  until the budget; mean of the stopping levels) — the hand rule; yes/no 1-up-1-down staircase (50 %
  "salty"); **yes/no constant levels with the bottom pegged to the false-alarm share** (blank spoons
  in the budget, 50 % of the corrected curve; added after pilot); two-spoon 1-up-2-down (70.7 %) and
  1-up-3-down (79.4 %); two-spoon constant levels (0.5, 0.71, 1.0, 1.41, 2.0 g/L) with linear
  interpolation to 76.0 % (Φ(1/√2), the d′ = 1 point; the counted rule), with a fit and no lapse, and
  with a fit and a free lapse (0 to 0.1). Staircases: start 2.0 g/L, steps of 0.05 log₁₀ units (about
  12 %), mean of all reversals after the first four, an even number.
- **Runs**: 1,000 repeats per cell for staircases and interpolation, 300 for the fits; **one call per block
  (seed × budget), each saving its own file on finishing and held under 590 s; a missing block is
  printed as missing** (design review 7) (each fit is
  slow: pilot cost 452 s for 300 × 3 × 7 × 4); seeds 1410-1413. Timed on one block before the rest is
  queued.
- **Printed**: mean; half-width of the central 68 % as a share of the mean; bias against the method's
  own target; **the leak** (change in % when only (c + μ/2) moves 1.0 → 0.5); the lapse shift (p_lapse 0 → 0.05).
- **Success lines**:
  - **B1**: yes/no 1-up-1-down leak between −33 % and −40 % (theory −37.0 %); every two-spoon method's
    |leak| at most 3 %.
  - **B2**: the guess-corrected yes/no fit's leak between −10 % and −25 % (theory −17.6 %, 6.9).
  - **B3**: the method of limits ends at least 30 % below the yes/no 50 % level.
  - **B4**: lapse shift of the no-lapse fit larger than of the free-lapse fit at 640 spoons, the
    difference's 95 % t interval over the four seeds excluding 0. (Pilot: 7.7 and 4.1 against 3.2 and
    3.3; this may fail, and Prins reports that freeing the lapse does not remove the bias; section 9.)
  - **B5**: the free-lapse fit's half-width at 640 spoons at most 0.6 × its half-width at 160.
- **What could come out otherwise**: the two-spoon staircases' small-sample bias (pilot +4 % at 160
  spoons, −3 % at 640) is a fact of discrete steps and a start above threshold, printed as such; a
  method's precision per spoon is not its accuracy (the yes/no staircase was the tightest, 3.5 %, at a
  level that the line moves by 37 %): the page prints both columns side by side.

### 5.3 Budget

Finals about 25 processor minutes (A: about 1 minute; B: the fits dominate, about 20). Total with
pilots about 41. Ask at 80 % of any limit the coordinator sets; cut first: the 300-repeat fits at 160
spoons.

### 5.4 Changes made after the pilot, said on the page

Two arms were added after seeing pilot results, because the review question "which simple method has
not been tried?" named them: the guess-corrected yes share in A and the guess-corrected yes/no fit in
B (the second is what one published animal study did, section 9). Their numbers in this file are
analytic only; the page marks them as added after the pilot.

---

## 6. Derivations, with conditions

Notation: blank sensation N(0, 1), salted N(μ, σ_sig²); she says "salty" when sensation > (c + μ/2);
H = p_hit, F = p_fa (see section 12 for the symbol question).

6.1 **Yes/no shares.** F = Φ(−(c + μ/2)), H = Φ((μ − (c + μ/2))/σ_sig). With σ_sig = 1: z(H) = μ − (c + μ/2), z(F) = −(c + μ/2), so
d′ = z(H) − z(F) = μ and c = −(z(H) + z(F))/2 = (c + μ/2) − μ/2 (the line measured from the halfway point).
Conditions: normal spreads, equal width, a fixed line within a session.

6.2 **Percent correct and hits minus false alarms peak at the halfway line.** With equal numbers of
salted and blank spoons, PC = ½[Φ(μ − (c + μ/2)) + Φ(c + μ/2)]; dPC/dL = ½[−φ(μ − (c + μ/2)) + φ(c + μ/2)] = 0 at (c + μ/2) = μ/2, and
it is a maximum. H − F = Φ(μ − (c + μ/2)) − Φ(−(c + μ/2)) has the same derivative up to the factor ½. So a taster who
moves from (c + μ/2) = 1.0 to 0.5 at μ = 1 raises PC from .671 to .691 and H − F from .341 to .383 with no
change of sense [ours, exact]. Unequal numbers of blanks move the peak: with prior share π of salted
spoons the best line is the best height of the line is μ/2 + ln((1 − π)/π)/μ (Deeper aside; it links Bayes' rule).

6.3 **Two spoons.** She picks the spoon with the larger sensation: correct when S − B > 0, S − B ~
N(μ, 1 + σ_sig²). PC₂ = Φ(μ/√(1 + σ_sig²)), = Φ(d′/√2) with equal spreads. At d′ = 1: .760; at 1.5:
.856 [ours].

6.4 **A bias can only lower the two-spoon score.** With a preference b for the first spoon,
PC₂(b) = ½[Φ((μ − b)/√2) + Φ((μ + b)/√2)] (equal spreads); dPC₂/db = (1/(2√2))[φ((μ + b)/√2) −
φ((μ − b)/√2)] < 0 for b > 0 and μ > 0, so b = 0 is the maximum. Willingness cannot inflate it.

6.5 **The two-spoon score is the ROC area.** The area under the ROC equals P(S > B), the share of
salted-blank pairs ranked right: exactly the pairwise formula of *Evaluation Metrics*. Under the model
it is Φ(μ/√(1 + σ_sig²)), the same number as 6.3. (The area theorem is credited to Green and Swets 1966;
not read by us, so named in words only.)

6.6 **The z-ROC is a line.** Moving the line (c + μ/2) traces z(H) = μ/σ_sig + z(F)/σ_sig. Slope 1/σ_sig: 1 for
equal spreads, 0.8 for σ_sig = 1.25.

6.7 **Where d′ stops** (Deeper). With unequal spreads, d′ = z(H) − z(F) = μ/σ_sig + (c + μ/2)(1 − 1/σ_sig). At
σ_sig = 1.25 a line moved by +0.5 adds 0.10 to d′ with no change of sense: 1.000 → 1.100 [ours, exact].
The area and the two-spoon score do not depend on (c + μ/2).

6.8 **A yes/no threshold moves with the line.** 50 % "salty" where μ(x) = (c + μ/2): x₅₀ = 1.0 g/L × (c + μ/2)^(1/1.5).
(c + μ/2) = 1.0 → 1.00 g/L; (c + μ/2) = 0.5 → 0.630 g/L, −37.0 %. The two-spoon level at any stated percent correct
solves Φ(μ(x)/√2) = p and contains no (c + μ/2).

6.9 **Guess correction halves the move.** Pegging the curve's bottom to the false-alarm share and
taking the 50 % point of p* = (P(x) − F)/(1 − F) means Φ(μ(x) − (c + μ/2)) = (1 + F)/2. (c + μ/2) = 1.0: F = .159, μ =
1.200, x = 1.129 g/L; (c + μ/2) = 0.5: F = .309, μ = 0.897, x = 0.930 g/L: −17.6 % [ours, exact]. The
correction assumes a "guess" separate from sensing (a high threshold), which the two-spreads model
does not have.

6.10 **Where a staircase settles.** n-down-1-up holds still on average where p^n = ½: p = 0.5^(1/n);
70.7 % for n = 2, 79.4 % for n = 3, 50 % for 1-up-1-down. In the two-spoon task, d′ = √2·z(p): 0.771
and 1.160; levels x = 0.841 and 1.104 g/L on our scale. (The transformed up-down rules are credited
to Levitt 1971; the publisher's page served another article, so nothing is quoted from it.)

6.11 **Standard error of d′** (delta method): var(d′) ≈ H(1 − H)/(n_s φ(z(H))²) + F(1 − F)/(n_b φ(z(F))²).
At H = .50, F = .159, 50 + 50 spoons: SE = 0.278; at 200 + 200: 0.139 [ours]. Taking both weeks at
that error, a change of 0.5 in d′ is about 1.3 standard errors of the difference at 100 spoons a
session and 2.5 at 400 (to be recomputed with each week's own shares in stage 2). The
formula is commonly credited to Gourevitch and Galanter 1967; not read, named in words only.

6.12 **Extreme counts** (Deeper). z(0) and z(1) are infinite. Two rules are in use: replace 0 and 1 by
1/(2n) and 1 − 1/(2n); or add 0.5 to each count and 1 to each total (log-linear). Their bias on our
taster at 50 + 50 spoons for d′ = 1, 2, 3 is measured in the finals (added to experiment A as a side
table, 10 seeds, 20,000 sessions each). Hautus 1995 compared the two by simulation; Springer answered
503 twice, so his conclusions are not printed.

---

## 7. Pilot numbers (seeds 11, 12, 21, 22, 31, 41, 42; not for the page)

**A, exact values** (pilot_a2.out): equal spreads, baseline H .500 F .159 PC .671 H−F .341 d′ 1.000
area .760; willingness only H .691 F .309 PC .691 H−F .383 d′ 1.000 area .760; sense only H .691 F
.159 PC .766 H−F .533 d′ 1.500 area .856; sense up and cautious H .460 F .055 PC .703 H−F .405 d′
1.500; cautious only H .309 F .067 PC .621 H−F .242 d′ 1.000. Unequal spreads: d′ .900 (willing),
1.100 (cautious), 1.520 (sense up and cautious); area .734 and .826.

**A, claim shares at 400 spoons** (pilot_a2.out, seed 31, 4,000 pairs):

| condition | yes share | percent correct | hits − false alarms | d′ | rating area | two spoons (200 trials) |
|---|---|---|---|---|---|---|
| equal spreads: nothing changes | .059 | .044 | .056 | .051 | .041 | .050 |
| willingness only | .989 | .142 | .156 | .048 | .069 | .049 |
| sense only | .988 | .920 | .930 | .800 | .944 | .786 |
| sense up, more cautious | .007 | .234 | .295 | .748 | .780 | .789 |
| more cautious only | .000 | .000 | .000 | .045 | .008 | .051 |
| unequal: willingness only | .933 | .053 | .060 | .015 | .051 | .049 |
| unequal: more cautious only | .000 | .002 | .004 | .114 | .014 | .048 |

At 100 spoons (pilot_a.out) the same pattern, weaker: willingness only, yes share .64, percent correct
.09, H − F .10, d′ .05, area .06, two spoons .06; a lapse share of .04 lowered every arm's power by
1 to 4 points and changed no leak by more than .01.

**B, thresholds** (pilot_b.out, pilot_b2.out; (c + μ/2) = 1.0 → 0.5 is the leak; p_lapse 0 → 0.05 the lapse shift):

| method | budget | mean (g/L) | half-width | leak | lapse shift | own target |
|---|---|---|---|---|---|---|
| limits, rising (yes/no) | 160 | 0.50 | 8 % | −28 % | −3 % | none stated |
| 1-up-1-down (yes/no) | 160 | 0.98 | 7 % | −37 % | 0 % | 1.000 |
| 1-up-1-down (yes/no) | 640 | 0.97 | 3.5 % | −38.5 % | 0 % | 1.000 |
| 1-up-2-down (two spoons) | 160 | 0.88 | 16 % | +1.0 / −1.5 % | +4 to +6 % | 0.841 |
| 1-up-2-down (two spoons) | 640 | 0.82 | 10 % | +0.6 % | +5 % | 0.841 |
| 1-up-3-down (two spoons) | 640 | 1.08 | 7.5 % | +0.3 % | +5.5 % | 1.104 |
| constant + interpolate (two spoons) | 640 | 0.97 | 13 % | +0.6 % | +4.5 % | 1.000 |
| constant + fit, no lapse | 640 | 0.99-1.01 | 9 % | −0.2 / +1.2 % | +4 to +8 % | 1.000 |
| constant + fit, lapse free | 640 | 0.98 | 9 % | ±0.7 % | +3.2 / +3.3 % | 1.000 |

pilot_b's staircases averaged only the last six reversals, so a larger budget bought nothing (18 %
at both budgets); pilot_b2 fixed that (all reversals after the first four), which is the rule the
finals use.

**Honest effect check (launch rule).** Each planned page claim has a pilot effect far beyond its noise:
yes share .989 against 5 %; counted rules .14-.16 against .05 (4,000 pairs: interval about ±.011);
d′ unequal-spread leak .114 against .05; yes/no threshold leak −37 % against a half-width of 3.5-7 %.
The weakest planned claim is B4 (lapse handling) and it is planned as one that may fail.

---

## 8. Drawings

1. **Two spreads and a line** (section 3): blank and salted bell curves on one sensation axis, her
   line, the four areas shaded and labelled (hit, miss, false alarm, correct rejection), labels above
   the curves, none on a line.
2. **The scoreboard** (section 4): conditions down, arms across, claim share as a dot with its
   interval and a vertical 5 % mark; the hand rule's column visibly wrong both ways.
3. **Her ROC, two worlds** (section 6): points from six sureness steps in two weeks; equal spreads
   on one curve; inset z-ROC with slopes 1.0 and 0.8.
4. **Psychometric functions** (section 7): yes/no at (c + μ/2) = 1.0 and 0.5 (two curves, the 50 % levels
   marked 1.00 and 0.63 g/L); the two-spoon curve, one line for both weeks, 70.7 % and 76.0 % marked.
5. **A staircase track** (section 8): level against trial, reversals marked, the settling level.
6. **The leak chart** (section 8): each method's leak as a bar, the yes/no ones long, the two-spoon
   ones at zero, the precision beside it in a second column.

## 9. Labs (both play at once, no prediction asked or graded)

**Lab A, the two spreads.** Dials: her sense (d′, 0 to 3), her line (c, −1.5 to 1.5), the salted
spread (σ_sig, 0.8 to 1.5), spoons per session (20 to 400). Shows the two curves, the expected
confusion matrix in spoons, and H, F, percent correct, H − F, d′ from the shares, and the two-spoon
score. The curriculum's question stands above it. Check: every dial to both ends (H = 1.000 must not
print as 1 with an infinite d′: the read-out names the extreme-count rule).

**Lab B, the staircase player.** Dials: rule (1-up-1-down yes/no, 1-up-2-down, 1-up-3-down two
spoons), her line, lapse share, budget; a "next run" button stepping through fixed seeds. Draws the
track and the estimate. Built from the same program as experiment B; check_claims compares its runs
with the section's table, not with its own recipe.

## 10. Practice (answers nowhere on the page, in outputs, lab states or labels)

1. **Equal accuracy, different errors** (the curriculum's practice). Two tasters, 60 salted and 60
   blank spoons each: P has 51 hits and 24 false alarms, Q has 39 hits and 12 false alarms. Compute
   percent correct, d′ and c for each; say whether one tastes better; say what each would report if
   she were asked to be more careful. (Numbers checked not to appear elsewhere; solution run once.)
2. **An all-yes session.** 40 salted spoons, all "salty"; 40 blanks, 3 "salty". Compute d′ with both
   extreme-count rules; explain why they differ and which way each errs.
3. **A 1-up-4-down staircase** in the two-spoon task: where does it settle in percent correct and in
   d′, and on our scale in g/L?
4. **A fictional prosthesis report**: "participants reported a sensation on 92 % of stimulated trials
   with the new pattern, against 81 % with the old". List what is missing, design the replacement
   (blank trials or forced choice, share, trial count from 6.11 for a standard error of d′ near 0.2),
   and say what the redesigned study still cannot say about people (N13).
5. **A rating ROC from counts** (given as a table in the question): compute the z-ROC slope and say
   whether d′ alone would be safe to compare across two sessions with different lines.
6. **Two thresholds that cannot be compared** (changed at design review: invented values 40 µA and
   55 µA, clearly away from either paper's): a 50 % go/no-go threshold of 40 µA and a 75 % forced-
   choice threshold of 55 µA come from different studies (section 9's designs, without their
   numbers in the question being from those papers: the question uses invented values). Say what
   would be needed before calling one stimulation "more efficient".

## 11. Prerequisites and links

Catalogue prerequisites stand: **Probability Distributions & Bayes' Theorem**; **Neuroscience
Experimental Design, Pseudoreplication and Statistical Power** (N13, being written in this wave; if it
is not published when this page ships, the link is kept and the coordinator decides). Linked in the
text: **Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)** (confusion matrix, ROC
construction, AUC as pairwise ranking); **Hypothesis Testing & Confidence Intervals**; **Neurons,
Synapses & Neural Signaling** (noise with nothing to detect); **Plasticity, Sensory Systems & Motor
Systems** (the sensing end; its note hands d′ and thresholds here); **Electrical Neural Stimulation:
Recruitment, Charge and Model Limits** and **Sensory Neuroprostheses: Hearing, Vision and
Somatosensory Feedback** (planned rows that inherit this page's rule for thresholds); **Movement,
Speech & Sensory-State Decoding** (next step). Links in expected from rows 506, 510, 495.

## 12. Words and symbols (proposals for neuro-terms.md, not yet entered beyond the world)

| word | meaning |
|---|---|
| **the blank spoon** / **catch trial** | a trial with nothing to detect; in a device study a sham. In tissue say catch trial |
| **sense** and **willingness** | plain words for sensitivity and criterion; the page gives the technical words once |
| **the yes share** | hits over salted (stimulated) trials, alone. The hand rule |
| **the counted rules** | percent correct; hits minus false alarms; the guess-corrected yes share |
| **the two-spoon choice** | two-interval forced choice; in tissue "forced choice". The no-model rival |
| **the rating area** | area under the ROC built from sureness ratings, ties 1/2 |
| **the leak** | how far a measure moves when only the willingness moves, in % or in claim share above 5 % |
| a threshold **named by its level** | never "the threshold": x₅₀ (yes/no), x at 70.7 % (two spoons), x at d′ = 1 |

Symbols and clashes (for the coordinator, not settled author to author):
- **d′** (sense, in widths of the blank spread). N2 holds *d* (mm); d′ with its prime is proposed as
  distinct and is the field's universal symbol.
- **c** (criterion from the halfway point); the line's height above the blank mean is written c + μ/2
  (c + d′/2 with equal spreads), no new letter (round 14).
- Hit and false-alarm shares: the field writes **H** and **F**, but round 5 gave *F* to blood flow
  (N4). Proposal: *p*_hit and *p*_fa in formulas, "hit share" and "false-alarm share" in words.
  Alternatively H and F on this page only, with a sentence.
- Psychometric function **p_yes(x) or p_correct(x)**, its bottom **p_guess**, lapse share **p_lapse** (the field writes λ, which
  round 3 reserved for N3; γ for the guess rate is N1's conductance, so the bottom is p_guess).
- **x** pinch or stimulus level (g/L; µA in a device), **μ(x)** mean sensation, **σ_sig** width of the
  salted spread (blank width 1). **z** = Φ⁻¹ (Φ is N2's). *n_s*, *n_b* salted and blank counts;
  *N* total spoons (a count, as N6).
- "the floor" is N6's: the page says "the bottom of the curve", never floor.

## 13. Claim ledger

| claim | source | how read | status |
|---|---|---|---|
| a rat go/no-go study used a stimulation rate ("the proportion of trials out of the total in which the rat was stimulated"), early withdrawals "did not contribute to detection statistics", 50 % thresholds from the Quick function with guess and lapse parameters, "γ was pegged to the rat's detection performance level"; 19.37 µA (3.87 nC) per channel multi-channel, 54.92 and 110.71 µA single channel; 10 to 106 trials per amplitude; four rats | Chandra et al. 2021, *Front Neurosci* 15:758427 (sciatic nerve, macro-sieve electrode) | full text via the fetch tool, quoted fragments; the µA values came back as the tool's summary and are **[para]** until re-read in stage 2 in one browser tab | quotes solid; numbers [para]. Animal. The page prints the design, not a verdict |
| a two-interval forced-choice detection task in two macaques; threshold "defined as the ICMS amplitude that yielded 75% detection performance"; amplitudes 5 to 80 µA "in pseudorandom order"; "a standard sigmoid function"; 23.6 ± 1.70 µA single electrode, anodic-first (± kind unlabelled) | Kim, Callier, Tabot, Tenore and Bensmaia 2015, *Front Syst Neurosci* 9:47 | full text via the fetch tool, quoted fragments; 23.6 came back in the tool's summary: **[para]** | quotes solid; the number [para]; ± not labelled, so not printed unless the page shows SEM or SD |
| Wichmann and Hill 2001 claimed freeing the lapse rate gives estimates "essentially unbiased"; Prins 2012 found bias "persists when we free the lapse rate and may even be exacerbated", worst with adaptive placement | Prins's own research page (home.olemiss.edu) | full page, quoted fragments | solid **as the author's account**; written "[source: as quoted by Prins]". The JOV article itself refused (403) |
| transformed up-down rules and their levels | our derivation 6.10; Levitt 1971 named only | AIP redirect served a different article | derivation [ours]; nothing quoted from Levitt |
| area theorem; SE of d′ | derivations 6.5, 6.11 | ours | Green & Swets and Gourevitch & Galanter named only |
| extreme-count rules and their bias | Hautus 1995; Stanislaw & Todorov 1999 | Springer 503 on PDF and abstract pages (twice each) | **unread**; rules described as practice, bias measured by us; stage 2 may try Springer once more (a server error is not a refusal) |
| every claim share, threshold and exact value | this design's programs | run by me | [ours] |

**Refused or unread, not retried by another route:** PMC bot-checked Cone et al. (PMC6220593) and Kim
et al. 2015 PNAS (PMC4679002); medRxiv 403 (Osborn et al. preprint, human); JOV 403 (Prins 2012);
university repository 404 (Greenspon et al.); Springer 503 (Stanislaw & Todorov 1999; Hautus 1995);
AIP served the wrong article (Levitt 1971). **No human stimulation study was read**: the page says so
and claims nothing about people with implants.

## 14. Files

`pilot_a.py`, `pilot_a2.py` (A), `pilot_b.py`, `pilot_b2.py` (B), outputs `pilot_*.out`. The finals
program and `check_claims.py` are stage 2.

---

DESIGN READY

Story in ten lines: (1) a taster says "salty" more often: sense or willingness? (2) the blank spoon
gives the false-alarm share; (3) two spreads and a line give d′ and c; (4) the scoreboard: the yes
share is fooled both ways, the counted rules half-way; (5) the two-spoon choice needs no model and a
bias can only lower it; it is the ROC area; (6) sureness ratings give her ROC, the z-ROC slope tests
equal spreads, and unequal spreads make d′ leak; (7) the psychometric function, its bottom and lapse,
a threshold named by its level, the yes/no 50 % level moving 37 % with the line; (8) staircases and
where they settle, the method of limits as the hand rule; (9) how many spoons, extreme counts; (10)
two published animal designs and what a stimulation study must record; then the answer.

---

## Response to design review (round 14, 27 December 2026)

The review is in `design-review.md` beside this file. Each required change, what became of it and
where:

1. **Symbols.** The criterion is *c* (from the halfway point); the line's height above the blank mean
   is written c + μ/2 (c + d′/2 with equal spreads), no new letter; this file's θ was replaced
   throughout. Lapse share **p_lapse**, bottom of the curve **p_guess**, psychometric functions
   **p_yes(x)** (yes/no) and **p_correct(x)** (two spoons); hit and false-alarm shares **p_hit** and
   **p_fa** on the page (this record still writes H and F inside derivations, defined as the same);
   width of the salted spread **σ_sig**; **d′** always with its prime; *x* in g/L (µA in a device),
   defined on the page with its unit.
2. **The rating area leaks.** Answer point 3 rewritten (section 1): the counted rating area is no
   longer grouped with d′ and the two-spoon choice; it "resists most of it", and the reason given is
   labelled as our explanation, a [choice] of the world (cuts moving rigidly with her line). The
   **fitted area** Φ(a/√(1 + b²)), from the least-squares line through the five z-ROC points, is an arm
   in every table of experiment A, marked "added at design review". It is tested with the
   Hanley–McNeil formula at its own value (the same test as the counted area, so the two differ only
   in how the area is computed). Its line, fixed now: **A7** in C1 (equal spreads, p_lapse = 0, 400
   spoons) at most 0.07. A1's 0.08 for the counted area stands as fixed.
3. **Lines for the two arms added after the pilot.** **A8**: the guess-corrected yes share claims in C1
   (equal spreads, p_lapse = 0, 400 spoons) above 0.10 and below the yes share's claim share. B2
   already fixed the guess-corrected yes/no fit (leak between −10 % and −25 %). Both arms are printed in
   the opening's list of rivals, marked "added after the pilot".
4. **The condition on the bias.** Section 1 point 4 and section 5 of the page carry it in the same
   sentence: when the difference of the two sensations is normal (symmetric, single-peaked about a
   positive mean), a preference can only lower the two-spoon score. "Needs no model" is said of the
   score; the proof is said to use the model.
5. **Practice 6** uses invented 40 µA and 55 µA.
6. **[para] numbers unprinted.** Chandra et al.'s microamp values, Kim et al.'s 23.6 µA and its ± are
   not printed unless re-read in one browser tab (stage 2, see the ledger addendum below). Hanley–McNeil
   enters the ledger as "named only, not read".
7. **Experiment B split.** `finals_b.py <seed> <budget>` runs one block and writes
   `runs/b_<seed>_<budget>.json`; each call is wrapped in `timeout 580` inside its slot. Budget for the
   finals 30 processor minutes, asking at 24. First cut: the 300-repeat fits at 160 spoons.
8. **Extreme counts** are "[ours] on our taster at 50 + 50 spoons" everywhere; no source's conclusion
   is implied unless Hautus 1995 is served on the one allowed retry.
9. **Record moved** to this folder with the pilots (`pilots/`) and the review.

---

## Stage 2: final runs and the page (27 December 2026)

**Final runs**, exactly as section 5 and the response above fix them: experiment A on seeds 1400–1409
(20,000 pairs per cell and seed), experiment B on seeds 1410–1413 at 160 and 640 spoons, one call per
block. Processor time 664 s + 539 s = 20.1 minutes of the 30 allowed (no ask needed at 24); two timing
runs on seeds 98 and 99 (11 s) were deleted before the finals. Raw runs:
`public/learn-code/psychophysics/runs/`; printout `judge.stdout.txt`; page numbers from
`src/learn/data/psychophysics-results.js` (written by `make_results.py`).

**Success lines: 13 of 13 held.** A1 (.9887 / .0493 / .0502 / .0671), A2, A3 (.1492, .1644; .2277,
.2892), A4 (.1119 against .0513), A5, A6 (range .0388 to .0637), A7 (fitted area .0566), A8 (.6849),
B1 (−36.9 %, −38.9 %; two spoons −1.0 to +0.2 %), B2 (−16.5 %, −16.8 %), B3 (0.513, 0.515), B4
(1.83 points, interval 0.22 to 3.44), B5 (ratio 0.512).

**Seen after the finals (on the page as such):** the fitted rating area leaks in C4 (.0778 equal
spreads, .0900 unequal) where the counted area does not (.0087); in C2 the yes share (.989) and the
guess-corrected share (.981) find the real change more often than any measure that resists
willingness, so "most often" is restricted on the page.

**Hautus 1995:** Springer answered 503 to the one allowed retry; unread. Extreme counts stay [ours].

**Ledger addendum:** Chandra et al.'s and Kim et al.'s numbers that came back only as the fetch tool's
summary are not printed on the page; the page quotes only fragments returned verbatim (stimulation
rate, early withdrawals, the Quick function, the pegged guess rate, 10 to 106 trials; the two-interval
task, the 75 % definition, the amplitude list, the sigmoid).


## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawn before | Added / changed |
|---|---|---|---|
| the taster as a chain: spoon, tongue, taste nerve, sensation, line, answer | thing itself, flow | ChainFigure | — |
| twelve spoons into the four outcome cells | process step by step | TrialsFigure | — |
| two spreads and a line | data plot (model) | SpreadsFigure, SpreadsLab | — |
| six sureness steps | data plot | StepsFigure | — |
| scoreboard | data plot | ClaimsFigure | — |
| yes/no vs two-spoon trial timelines | timeline, comparison | TimelinesFigure | — |
| ROC and z-ROC | data plot | RocFigure | — |
| psychometric functions; staircases; leak | data plot, process | PsychometricFigure, StaircaseLab, LeakFigure | — |
| the two published set-ups: rat at a nose-poke port with a macro-sieve electrode on the sciatic nerve; macaque with electrodes in somatosensory cortex | thing itself, system in context, comparison | only as timelines (TimelinesFigure 'designs') | **DesignsFigure** (section 10): Rodent (rat) at a chamber wall with the port, ring on the thigh and enlarged PeripheralNerve through a drawn sieve disc; Macaque facing a BrainLateral with the sensory strip and four electrode dots; caption names the simplifications (sieve drawn as a disc with seven holes; electrode type and number not drawn) |
| the "sensory implant" of the opening | — | none | covered by DesignsFigure (the page reads no human study and draws none) |
| maths and data plots (marked separately) | — | Spreads, Steps, Claims, Roc, Psychometric, Leak, two labs | unchanged |

Kit components used: Rodent, Macaque/macaquePoint, BrainLateral/brainPoint, PeripheralNerve. No new kit component (the sieve disc is a small lesson-local drawing).

### Source log (full pass, 29 Dec 2026)
- Prins 2012, J Vis 12(6):25: read via Claude in Chrome in the journal's open full text (the fetch tool had met 403). CONFIRMS; "[source, as quoted by Prins]" replaced by the paper; ADDS the remedy (trials at an asymptotic-performance intensity), used in sections 7 and 9.
- Hautus 1995 and Stanislaw & Todorov 1999: UNAVAILABLE (link.springer.com HTTP 503 in Claude in Chrome on 29 Dec; not in PMC). Kept as a named note in Technical references with what they would have checked.
- Osborn et al. preprint, Cone et al. (PMC6220593), Kim et al. 2015 PNAS (PMC4679002): not read; named in the note; nothing rests on them.
- Every [source] tag now names its source and links to its Technical-references entry.
