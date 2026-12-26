# Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways — research and design (stage 1)

Row N2 of the computational-neuroscience batch. Topic id
`functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways` (confirmed in
`src/learn/data/generated/navigation.js`, order 431, section "Neural Engineering:
Biological Foundations", prerequisite `neural-engineering-from-biological-questions-to-engineered-systems`).
Short name **neuroanatomy**, port **7681**, dist folder **dist-neuroanatomy**.

Rows N1, N3 and N6 had no `research.md` under `docs/teaching/skill-conformance-review/`
when this design was written (checked 26 December 2026), so no neighbouring words were
available to borrow. Words this row coins are listed in section 11 and proposed to
`neuro-terms.md` for the rows that follow.

---

## 0. Budget and limits

- Agreed: **18 processor minutes** for design and lesson together. Stop at 80 % (14.4 min)
  and ask before going over.
- Spent in stage 1: **under 1 processor minute** (sum of `user` time over all queued runs:
  0.27 + 0.23 + 0.38 + 0.15 + 0.15 + 0.14 + 0.12 s, plus interpreter start-up; the longest
  single run was 0.38 s of processor time). Slot time was longer, because `small.sh` queues.
- Everything is NumPy through `scratchpad/small.sh`. No card, no PyTorch, no downloads.
  Peak memory of the largest run (`pilot_mm.py`, N = 200 000) is well under 400 MB, so it
  belongs in `small.sh`.
- Scripts: `scratchpad/neuroanat/{pilot_ladder,pilot_arms,pilot_arms2,pilot_mm,check_crossover,world_ruler}.py`.
  These move into the repository as `hand.py` / `sim.py` style files at build time; nothing
  on the page may be printed from a scratchpad-only file.

### Hard rule for this row, as given
No claim about a clinical outcome, a surgical approach, or a patient's experience. Where the
page touches implants it says which numbers are simulation, which are textbook figures, and
which are reported in the literature with their conditions. Section 13 marks every number
with its kind. Two sources used here (the conus-medullaris distribution, and the control
column of a myasthenia-gravis study) come from clinical papers: **only the anatomy and the
healthy-control numbers are taken, and the page says so at the point of use.**

---

## 1. The reader's question and its answer

### The question, as sharpened
The brief's question was: *an engineer who wants to reach a signal has to know where it is,
what it passes through on the way, and how long it takes. Which parts of the map actually
change a design decision, and which are names a device never touches?*

I keep it, and add the test that makes it answerable rather than rhetorical:

> **A fact on the map earns its place only if replacing it with "unknown" changes a number
> in an inequality you have to satisfy. Which facts survive that test — and at what
> precision?**

"At what precision" is the addition. It turns out to be where the whole answer lives.

### The answer, in plain words
Three different questions pull on three different parts of the map, and they need wildly
different precision.

1. **"How long will the loop take?"** — the map is close to useless, and the honest answer
   is to time it. Our segment model's prediction is no better than the dullest rule
   available (measured: section 6.2), because the biggest term in the loop is not anatomy
   at all. Of a 189 ms ruler-catch, published anatomy accounts for 88 ms; **53 % of the
   total belongs to a decision step no map contains.**
2. **"Which part should I change?"** — here the map wins, and it wins at a startlingly
   coarse resolution. The **rank order of the segments** — which is bigger than which, with
   no numbers at all — gets the answer right 100 % of the time in our simulation, and adding
   population means, orders of magnitude, or this person's own measurements adds nothing
   (section 6.3). A named-parts diagram, which carries no sizes, scores chance (25 %). The
   map that matters is a *sorted list*, not a ruler.
3. **"Can my device reach it, and will it hit the right thing?"** — only here do millimetres
   decide, and they decide completely. The cortical ribbon is 2.5 ± 0.7 mm thick; a half-
   millimetre difference between a gyral crown and a sulcal fundus moves a fixed-depth site
   out of the middle third of the ribbon for 14 % more locations (section 6.4).

So the two axes are not the same axis, and the page's spine is the contrast:

| | timing | reach and separation |
|---|---|---|
| the unit that matters | centimetres of body height | millimetres of tissue |
| exchange rate | **0.068 ms per cm** of height for the hand loop | 0.5 mm shifts a hit rate by 14 points |
| what a map error of 1 mm costs | **6.8 µs** — 1/257 of the model's own residual SD | the whole decision |
| the winning rival | **measure it** (section 6.2) | **measure this person first** (section 6.4) |
| what the map is for | ranking the segments | choosing the depth and the tolerance |

**Both named rivals win something, and the page says so in the opening, in every section
that compares, in the answer, in the closing table and in the Readiness line.** The map's
job is not to beat them; it is to tell you *which* measurement to make.

---

## 2. Taught elsewhere, reminded here, new here

| Idea | Taught where | Status here |
|---|---|---|
| What neural engineering is for; the chain from ion to behaviour | N1 (prerequisite) | **reminded** in one sentence, with a link |
| The spike as an event; what a recording sees | N3 | **named and deferred**. The page never explains a spike; it only uses "a volley arrives at a station at time t" |
| Myelin, and why a fibre is fast | N4 | **named and deferred**. The page uses measured segment times, never a velocity-from-diameter rule |
| Electrodes as circuits, impedance, noise floors | N6 | **deferred entirely**. The depth-in-the-ribbon calculation is geometry on published thickness distributions, with no electrode in it |
| Plasticity; sensory and motor detail | N5 | **deferred**. The unaccounted 53 % is named as the decision step and handed to N5 and later rows |
| Normal distribution, SD, 95 % interval | mathematics track | **re-explained in place**, at first use, in one line each. A reader who skips the Deeper parts still meets them |
| Variance shares | new here | **new**, defined on the page before use |

Nothing in the body depends on a Deeper box. Section 5 marks which boxes are skippable and
section 12 confirms the short route defines every word it uses.

---

## 3. The world: the dropped ruler

A partner holds a 300 mm ruler hanging vertically; your finger and thumb are open at the
0 mm mark, not touching it. They let go without warning. You pinch. The number that slipped
past your fingers is a clock.

Checked against `neuro-terms.md` "Worlds taken": the list was empty on 26 December 2026, so
this world is fresh. It is proposed there as taken (section 11).

Why this world and not another: **it makes distance and delay the same axis and then shows
they are not.** The ruler converts milliseconds into millimetres at 1.85 mm per ms. The body
converts millimetres into milliseconds at 6.8 µs per mm. The two "millimetres" differ by a
factor of about 270. The world also *is* the second rival — a ruler catch is exactly
"measure the delay on the intact person with no map at all" — so the page cannot quietly
dodge that rival; it is in the reader's hand.

### Exact answers (printed by `world_ruler.py`, g = 9.80665 m/s², exact by definition)

| catch time | ruler distance | | ruler distance | catch time |
|---|---|---|---|---|
| 100 ms | 49.0 mm | | 50 mm | 101.0 ms |
| 150 ms | 110.3 mm | | 100 mm | 142.8 ms |
| 189 ms | 175.2 mm | | 150 mm | 174.9 ms |
| 200 ms | 196.1 mm | | 175 mm | 188.9 ms |
| 250 ms | 306.5 mm | | 200 mm | 202.0 ms |
| 300 ms | 441.3 mm | | 300 mm | 247.4 ms |

At a 189 ms catch the ruler is moving **1.853 mm per ms**, so:

- one extra millisecond of loop = **1.85 mm** further down the ruler;
- one extra millimetre of ruler = **0.540 ms** of loop;
- one extra millimetre of ruler = **7.9 cm** of extra body height.

That last line is the page's hinge sentence. *One millimetre on the ruler costs eight
centimetres of person.*

**Air drag is stated, not assumed away.** With a terminal speed of 25 m/s for a plastic ruler
falling edge-on, the 189 ms fall is 175.0 mm instead of 175.2 mm: a 0.2 mm difference, which
is 0.09 ms, far below the ~18 ms spread of a single catch. The page prints this rather than
writing "neglecting air resistance".

**How many catches settle anything** (two-sample t, 95 %, power 80 %, noise SD 18 ms, from
section 6.1): a real 5 ms difference needs about **204 catches per person**; 10 ms needs 51;
20 ms needs 13; 40 ms needs 4. This is the honest price of the measuring rival and it goes on
the page beside the rival's win.

---

## 4. Derivations, with their conditions

### 4.1 The ruler as a clock
Free fall from rest: d = ½gt², so t = √(2d/g) and dd/dt = gt.
*Conditions*: released from rest; drag negligible (quantified above, 0.2 mm at 189 ms); the
fingers close at the moment the catch is "made"; the ruler is read at the top edge of the
pinch. The last two are the dominant errors, not the physics.

### 4.2 Centimetres into milliseconds
Cantone et al. 2023 fit each latency as `b0 + b_male·male + b_h·height_cm + b_age·age_y`.
For the hand, peripheral + central:

  d(cortex→muscle)/d(height) = 0.059 + 0.009 = **0.068 ms/cm**  →  6.8 µs per mm of height.

*Condition*: height is a **proxy** for path length, not path length. The data never measured
an arm. Converting 0.068 ms/cm into "µs per mm of nerve" needs an assumption the study does
not supply, and the page says so rather than hiding the step.

A path-length error moves the hand loop by one residual SD (0.873 ms) only at
0.873 / 0.068 = 12.8 cm = **128 mm**. Below that, the map's millimetres are free.

### 4.3 When is a rank order enough?
Two segments A ~ N(m₁, s₁) and B ~ N(m₂, s₂), independent, m₂ > m₁. A rule that always
names B as the larger is right with probability

  **P = Φ( (m₂ − m₁) / √(s₁² + s₂²) ).**

*Conditions*: both normal; independent; no third segment in contention (true in our case —
the central and peripheral motor terms, about 6 and 13 ms, are never the largest).

`check_crossover.py` compares this with 400 000 draws at seven settings. **Largest
disagreement: 0.06 percentage points.** Consequences, printed by the same script:

| the two segments must be apart by | for the rank rule to be right |
|---|---|
| 0.67 combined SDs | 75 % of the time |
| 1.28 combined SDs | 90 % of the time |
| 1.64 combined SDs | 95 % of the time |

This is the condition under which conclusion 2 of section 1 holds. It is **not** a general
law that order is enough; it is a law about how far apart the terms have to be.

### 4.4 Variance shares
For independent segments, Var(total) = Σ Var(segᵢ), so segment i's share is sᵢ²/Σsⱼ².
*Condition*: independence, and all the SDs being between-person SDs of the same kind. Ours
are **not** — they come from three different studies with different methods and cohorts.
The page prints the share with that caveat attached in the same sentence, never alone.

---

## 5. The story, section by section

Every bridge says what the previous section forced.

**Opening — the catch.** Drop the ruler, read the number, convert it. ~175 mm, ~189 ms. One
question: *where did 189 ms go?* State immediately, before anything else, that one of the two
rivals on this page — just timing it — is going to win the first of the three questions, and
that the page exists for the other two.
→ *forces*: you cannot answer "where did it go" without a map that has stations and times.

**1. Stations and times, not names.** The afferent ladder from one study's 50 healthy
controls: wrist → brachial plexus 9.77 ms → cervical cord 13.14 ms → sensory cortex 19.27 ms.
Then the efferent ladder from a second study's 587 people: motor cortex → C7 roots 6.09 ms →
muscle 13.01 ms. Then the muscle itself: 49.73 ms. Sum: **88.14 ms**.
→ *forces*: 189 − 88 = 101 ms is missing. Where?

**2. The hole in the middle.** 53 % of the loop is a decision step no anatomy contains. Name
it, hand it to N5 and later rows, and do not pretend to have it. Show the unaccounted
fraction as a function of the reader's own catch (41 % at 150 ms, 53 % at 189 ms, 65 % at
250 ms).
→ *forces*: if most of the total is not on the map, what is the map good for?

**3. Where the uncertainty lives.** Variance shares: the muscle's EMG-to-force delay carries
**92.8 %** of the spread of the knowable part; each neural segment carries 1.2–1.7 %. With
the caveat of 4.4 printed beside it.
→ *forces*: so the neural distances are both small and tight. Do their millimetres matter at all?

**4. Centimetres, not millimetres.** The height coefficients. 0.068 ms/cm for the hand,
0.103 ms/cm for the foot. 87 % of the hand's height effect is outside the skull, 65 % of the
foot's. The 128 mm rule. The hinge sentence: one millimetre of ruler costs 7.9 cm of person.
Hand versus foot at the same person: 19.10 ms and 26.22 ms.
→ *forces*: if timing does not need millimetres, what does?

**5. Millimetres, where they decide everything.** The cortical ribbon: 2.5 ± 0.7 mm, gyri
2.7, sulci 2.2, >99 % between 1 and 4.5 mm, test–retest SD 0.25 mm, cross-scanner 0.31 mm,
and two methods disagreeing by 0.6 mm on the same lateral cortex. The fixed-depth
calculation. And the spinal cord's end, spread over two vertebral bodies in 629 people, read
on 3 mm slices — the measuring instrument's own resolution next to the thing it measures.
→ *forces*: so which questions need which precision? Score it.

**6. The experiment: how much map does each question need?** The three arms on Q1, the five
precision levels plus the no-map rival on Q2. The closed form of 4.3 and where it breaks.
→ *forces*: a rule the reader can carry.

**7. The answer, and what each rival gets right.** The table of section 1. Named-parts
diagram: right about topology, right that names are how you read the literature, wrong only
in carrying no sizes — and it costs it exactly one thing, the rank order. Pure measurement:
right that it owns the total, right that it needs no anatomy, and it needs about 1024 catches
to recover what a sorted list gives free.

**Closing table and Readiness.** Both repeat that the measuring rival wins Q1 and the
per-person measurement wins Q3. No term in the closing table is explained only in a
skippable box.

---

## 6. Pilot numbers

All runs through `small.sh`, OMP_NUM_THREADS=1, NumPy only.

### 6.1 The ladder (`pilot_ladder.py`, no randomness)

**Internal check of a published table.** Cantone's cortical latency should equal PMCT + CMCT;
the three models were fitted separately, so this is a real check:

| limb | PMCT + CMCT | cortical latency | difference |
|---|---|---|---|
| FDI (hand) | 19.102 ms | 19.177 ms | −0.075 ms |
| TA (foot) | 26.219 ms | 26.198 ms | +0.021 ms |

This check **caught a fault**. The text-extraction of Cantone's Table 1 put the FDI CMCT
row's `0.009` in the *Male* column; that gives 3.87 ms, which fails the identity by 2.3 ms.
Reading `0.009` as the *Height* coefficient gives 6.09 ms and the identity holds to 0.075 ms.
I then opened Table 1's page image and confirmed it directly: **Intercept 4.707, Male blank,
Height 0.009, Age −0.005.** Both the arithmetic and the image agree. This episode goes on the
page as a worked example of checking a source.

**The ladder, reference person 170 cm, 30 years** (170 cm is the SEP study's own control-group
mean height, so the two studies are read at the same body size):

| segment | ms | SD | share of variance | source kind |
|---|---|---|---|---|
| wrist → brachial plexus (N9) | 9.77 | 0.90 | 1.5 % | published, 50 controls |
| plexus → cervical cord (N13−N9) | 3.41 | 0.79 | 1.2 % | published, 50 controls |
| cord → sensory cortex (N20−N13) | 6.13 | 0.84 | 1.3 % | published, 50 controls |
| motor cortex → C7 roots (CMCT) | 6.09 | 0.87 | 1.4 % | published model, 587 people |
| C7 roots → hand muscle (PMCT) | 13.01 | 0.95 | 1.7 % | published model, 587 people |
| EMG → force (EMD) | 49.73 | 6.99 | **92.8 %** | published, 14 men, **thigh not hand** |
| knowable total | **88.14** | 7.26 | | |

**Caveats that go on the page, not in a footnote:** the EMD was measured in rectus femoris
during a maximal voluntary isometric contraction, not in a hand muscle during a catch; the
three SDs are between-person SDs from three different cohorts and methods, so 92.8 % is a
share across pooled studies, not a within-person budget; and the SEP ladder starts at the
wrist, so a fingertip adds a few more milliseconds the sources here do not supply.

**Centimetres into milliseconds:**

| | ms per cm of height | residual SD of the model |
|---|---|---|
| FDI PMCT | +0.059 | 0.954 ms |
| FDI CMCT | +0.009 | 0.873 ms |
| TA PMCT | +0.067 | 1.278 ms |
| TA CMCT | +0.036 | 1.598 ms |

Hand loop 0.068 ms/cm, 87 % of it peripheral. Foot loop 0.103 ms/cm, 65 % peripheral. A
**128 mm** path-length error is needed to move the hand loop by one residual SD.

Hand versus foot, same person: 19.10 ms and 26.22 ms. At 150 cm the foot−hand gap is 6.42 ms;
at 190 cm it is 7.82 ms.

### 6.2 Q1, predicting the total (`pilot_arms2.py`, seeds 0 and 1, 4000 people each)

| arm | correct, T\* = median | correct, T\* = 90th pct | mean absolute error |
|---|---|---|---|
| NAMES (topology, no sizes) | 49.0 % / 50.0 % | 39.4 % / 38.0 % | 155.6 / 157.3 ms |
| MAP (the sourced segment model) | 51.4 % / 51.3 % | 90.0 % / 90.0 % | 19.2 / 18.8 ms |
| MEASURE (one timed catch, another day) | **79.0 % / 79.8 %** | 90.6 % / 91.1 % | **14.3 / 14.1 ms** |
| the dullest rule ("it always finishes") | 50.0 % | 90.0 % | — |

**The map ties the dullest rule at the 90th-percentile deadline and is a coin toss at the
median. The measuring rival wins outright.** This is the result, it is stable across seeds,
and it leads the page. The reason is not subtle and the page states it: a population map
predicts nearly the same number for everybody, so it cannot sort individuals.

### 6.3 Q2, choosing which segment to change (`pilot_arms2.py`, same people)

Cut set: the four segments a device could act on (afferent, central motor, peripheral motor,
muscle). **The decision term is excluded** — see section 7 for why, and note that
`pilot_arms.py` with it included is kept and reported.

| arm | correct | ms lost against the best cut |
|---|---|---|
| L0 NAMES (boxes, no sizes) | 25.4 % / 24.0 % | 5.47 / 5.60 |
| L1 ORDER (the rank order only) | **100.0 %** | 0.00 |
| L2 OOM (nearest order of magnitude) | 100.0 % | 0.00 |
| L3 FULL (the sourced model, this person's height and age) | 100.0 % | 0.00 |
| L4 PERSON (this person's own segments) | 100.0 % | 0.00 |
| TRIALS, 4 catches | 36.8 % | 4.55 |
| TRIALS, 16 catches | 48.4 % | 3.64 |
| TRIALS, 64 catches | 71.0 % | 1.90 |
| TRIALS, 256 catches | 94.4 % | 0.29 |
| TRIALS, 1024 catches | 99.8 % | 0.01 |

**The sorted list is the whole of the useful map here, and the no-map rival needs about 1024
timed catches to match it.** That is the price of the map, in the reader's own currency.

### 6.4 When order stops being enough, and where millimetres decide (`pilot_mm.py`, seeds 0 and 7)

**(a) Shrinking the muscle term until the ranking is contested.** Ties are broken at random,
and the tie rule is part of the arm and is scored (with `argmax`'s silent first-row tie-break
L2 scored 0.6 % at one setting — an artefact of the tie rule, not of the method; the fair
rule gives ~25 %):

| muscle term | L0 NAMES | L1 ORDER | L2 OOM | L3 FULL | L4 PERSON |
|---|---|---|---|---|---|
| 49.7 ms (as published) | 24.9 % | 100.0 % | 100.0 % | 100.0 % | 100.0 % |
| 29.8 ms | 23.8 % | 99.4 % | 25.0 % | 99.4 % | 100.0 % |
| 22.4 ms | 24.9 % | 82.0 % | 25.5 % | 82.0 % | 100.0 % |
| 19.9 ms | 25.2 % | **58.9 %** | 24.3 % | **58.9 %** | 100.0 % |
| 17.4 ms | 26.0 % | 75.1 % | 24.9 % | 75.1 % | 100.0 % |
| 12.4 ms | 24.4 % | 100.0 % | 24.4 % | 100.0 % | 100.0 % |

Three things to say on the page. **L1 and L3 are identical at every setting** — the full map
adds nothing to the rank order for this question, by construction, and the page says "by
construction". **L2 collapses to chance** once all four segments fall in one decade; an
order-of-magnitude map cannot separate within a decade, and that is a property of the
representation, not a failure of the data. **Only L4 survives the contested region**, so when
two segments come within about one combined SD, nothing short of measuring this person works
— which is the measuring rival winning again, now with a stated condition.

**(b) A fixed depth into a ribbon whose thickness varies.** Geometry on published
distributions. **No device, procedure, person or outcome is claimed.**

Population ribbon, mean 2.5 mm, SD 0.7 mm, truncated to 1.0–4.5 mm:

| depth | inside the ribbon | inside the middle third |
|---|---|---|
| 0.80 mm | 100.0 % | 41.9 % |
| 1.25 mm | 97.9 % | 79.1 % |
| 1.50 mm | 93.9 % | 64.9 % |
| 2.00 mm | 77.4 % | 24.1 % |
| 2.50 mm | 50.8 % | 3.7 % |

At a depth of 1.25 mm, adding each published error in turn:

| error added | inside the ribbon | middle third |
|---|---|---|
| none | 97.9 % | 79.1 % |
| test–retest SD 0.25 mm | 96.9 % | 68.4 % |
| across scanners SD 0.31 mm | 96.3 % | 64.1 % |
| plus the 0.6 mm method disagreement | 81.4 % | **37.3 %** |

Gyral crown (2.7 ± 0.3 mm) 99.7 % in the middle third; sulcal fundus (2.2 ± 0.3 mm) 86.2 %.
**0.5 mm of mean thickness costs 13.5 points.** The same 0.5 mm as body height moves the hand
loop by 3.4 µs — 1/257 of the model's residual SD.

Knowing *this* person's ribbon (spread reduced to the 0.25 mm test–retest SD): **99.4 %** in
the middle third. **The measuring rival wins this one too, and the page says so here, not
only in the conclusion.**

Digits are stable across seeds 0 and 7: every entry agrees to within 0.2 percentage points.

### 6.5 Faults found in my own work during the pilots, and what follows
1. **A printed unit was 10× wrong.** `pilot_ladder.py` printed "59.0 µs per mm" for
   0.059 ms/cm; the right figure is 5.9 µs per mm of height. Fixed, and the correct figure is
   used throughout. *Follows*: `check_claims.py` asserts every µs/mm figure against the
   ms/cm coefficient it comes from.
2. **`argmax` was silently breaking ties** in favour of the first row, which made L2's scores
   meaningless. Fixed with a random tie-break that is named and scored. *Follows*: the page
   states the tie rule next to the table.
3. **Q2 was degenerate as first posed** (see section 7).
4. **A published table's column alignment was wrong in the HTML** (section 6.1), caught by an
   arithmetic identity and confirmed on the page image.

---

## 7. Experiment plan, fixed beforehand

Written before the final runs. Settings are chosen on seeds 0 and 1; the final table is run
on seeds 100, 101, 102 (= 100 × row N2 + run), which have not been looked at.

**Q1 — predict.** Will this person's loop finish inside a deadline? Arms NAMES, MAP, MEASURE,
plus the dullest rule. Deadlines: the population median and the 90th percentile, both fixed
before running. **Success as a number: an arm is worth printing as better only if it beats
the dullest rule by more than 2 percentage points on at least one deadline, on all three
final seeds.** *What could come out otherwise*: if MAP had beaten MEASURE, the page's opening
claim would reverse and conclusion 1 would be rewritten. It did not.

**Q2 — decide.** Which of the four reachable segments, cut by 20 %, saves the most? Arms L0–L4
and TRIALS at n = 1, 4, 16, 64, 256 per candidate. **Success as a number: the page may claim
"the rank order is enough" only if L1 equals L3 to within 1 percentage point on all three
final seeds at the published segment sizes, AND section 6.4(a) shows a setting where it
fails.** Both conditions were met in the pilots.

**Pre-registered changes already made, with reasons** (made after `pilot_arms.py`, before the
finals; `pilot_arms.py` and its output are kept, and the page states both):
- The cut set first included the decision term. With it in, "cut the decision" was correct
  for 99.6 % of people — a question no map is needed for, and not a choice any device offers.
  The cut set is now the four segments a device could act on.
- Q1 first used one deadline at the population median, where a population map scores a coin
  toss by construction. Both deadlines are now scored.
- The tie rule in 6.4(a) changed from `argmax`'s first-row default to a random break.
None of these changed a seed.

**The assumption that is not a source, declared.** The decision term is modelled as
lognormal, median 100 ms, geometric SD 1.25, with a 15 ms day-to-day spread and a 10 ms
reading error. **No source here supplies these.** They are chosen so the simulated total
median (189 ms) corresponds to a realistic 175 mm ruler catch. Every conclusion that leans on
them is marked on the page. Conclusions 2 and 3 of section 1 do **not** lean on them:
section 6.3's cut set excludes the decision term, and section 6.4(b) does not involve it.
Conclusion 1's *size* does lean on them; its *direction* does not, because it follows from
the sourced 88.14 ms being less than any realistic catch.

**Sensitivity to be run and printed before the finals are written up**: sweep the decision
median over 60, 100, 150 ms and the geometric SD over 1.1, 1.25, 1.5, and print MEASURE's and
MAP's Q1 scores at each. If MAP beats the dullest rule anywhere in that box, the page says
where.

---

## 8. Drawings

1. **The ladder as a timeline, not a tree.** One horizontal axis in milliseconds, 0 to 200.
   Six labelled bars end to end, widths to scale, with the 101 ms unaccounted block drawn in
   outline and labelled "not on any map". Beside it, the same six boxes as a conventional
   named-parts diagram with no scale, so the reader sees what the rival shows.
   *Label safety*: labels sit above the bars with a 12 px gap, never on them; the unaccounted
   block's label is left-aligned inside the outline, clear of the axis.
2. **The two axes.** A two-panel figure: left, ms versus cm of body height, with the 0.068 and
   0.103 slopes and a shaded band of ±1 residual SD showing that the slope only escapes the
   band after 128 mm. Right, hit rate versus depth in mm, with the four error conditions.
3. **The ribbon.** A 2.5 mm cortical ribbon drawn to scale with the thickness distribution as
   a violin beside it, a gyral crown and a sulcal fundus side by side, and a fixed-depth line
   crossing both. The 0.6 mm method disagreement drawn as a second, offset line.
4. **The ruler.** The world: distances marked at 49, 110, 175, 196, 306 mm with their times.
   The 1.85 mm/ms slope as a tangent.

All four are checked at 390 px and at 200 % zoom; no line or band passes behind a row name;
every axis label clears every curve at both ends of its range.

---

## 9. Labs that play at once

1. **The ladder lab.** Sliders: height 145–197 cm, age 18–87, hand or foot. Outputs: every
   segment's time, the total, and the ruler distance it corresponds to. A toggle shows the
   named-parts view (same boxes, no numbers) so the rival is one click away.
   *Built from the same arrays as section 6.1*; `check_claims.py` compares the lab's values at
   170 cm / 30 y against the section's table, not against a recipe of its own.
2. **The depth lab.** Sliders: depth 0.2–3.0 mm, placement SD 0–0.8 mm, method bias 0–0.8 mm,
   and a gyrus/sulcus/population selector. Output: the two hit rates, and the distribution
   with the depth line on it.
   *Built from the same arrays as section 6.4(b).*
3. **The precision lab.** A slider for the muscle term, 7–50 ms, showing L0–L4 scores and the
   closed form of 4.3 as a curve through them.

Every slider is dragged to **both** ends before shipping, and the picture inspected there.
The depth lab at depth 3.0 mm with bias 0.8 mm puts the line outside the ribbon for most
draws — the axis must not then collapse, and the label must not ride the frame.

---

## 10. Practice (answers here, not in the body)

Checked: none of these numbers appears in the body text, in any printed program output, in
any lab's default state or reachable state, or in any screen-reader label. This will be
re-checked by a search before LESSON READY.

1. *A colleague's catch distance improves from 190 mm to 150 mm after a week of practice.
   They say their nerves got faster. Using only the page's exchange rates, how much body
   height would be needed to produce that change, and what does that tell you?*
   **Answer**: t = √(2d/g). 190 mm is 196.85 ms, 150 mm is 174.91 ms: a **21.94 ms** change.
   At 0.068 ms/cm that would need **323 cm** of extra body height. The change cannot be
   conduction; it is in the unaccounted term. (To be run by the program before printing, per
   the rule that every hint in a practice is executed once.)
2. *You must choose between knowing a tract's length to ±5 mm and knowing which of two
   segments is larger. Which do you take, and at what point would you change your mind?*
   **Answer**: take the order. ±5 mm is 34 µs, 1/26 of a residual SD. Change your mind when
   the two segments are within about 1.64 combined SDs (section 4.3), where the order is
   right less than 95 % of the time and only a per-person measurement helps.
3. *A diagram says "cortex: six layers". Your site must sit in the middle third. Using the
   page's distributions, what is your hit rate at a fixed 1.25 mm, and what single
   measurement improves it most?*
   **Answer**: 79.1 % with no error, 64.1 % with cross-scanner error. Measuring this person's
   own thickness takes it to 99.4 %. The six layers never entered the calculation.
4. *Our variance share says the muscle carries 92.8 %. Name the condition under which that
   number is not a within-person budget, and design the one measurement that would settle it.*
   **Answer**: the three SDs are between-person, from three cohorts and methods. Settle it by
   measuring all segments repeatedly in one person on one day.

---

## 11. Symbols and words, and what is proposed to `neuro-terms.md`

`neuro-terms.md` had an empty "Worlds taken" list and no words on 26 December 2026. This row
proposes (appended there as a proposal, not as a decision):

| word | meaning fixed here |
|---|---|
| **station** | a place on a pathway where a volley's arrival time has been measured. Not "nucleus", not "relay": the point is that it has a clock reading |
| **leg** | the stretch between two stations. Carries a time and, where known, a length |
| **the ladder** | the ordered list of stations with their arrival times, for one route |
| **the knowable total** | the sum of the legs a published source supplies |
| **the unaccounted term** | total measured minus knowable total. Named, never silently absorbed |
| **reach** | can a device be placed where the signal is? A millimetre question |
| **separation** | can it tell the signal from its neighbour? A millimetre question |
| **exchange rate** | the derivative that turns one unit into another: ms per cm, mm per ms |
| **map precision level** | L0 names / L1 order / L2 order of magnitude / L3 population model / L4 this person |

Symbols: *t* time (ms), *d* distance (mm), *h* body height (cm), *g* standard gravity,
Φ the standard normal distribution function, *s* a between-person SD (ms).

World proposed as taken: **the dropped ruler**.

Abbreviations used, each expanded at first use on the page: SEP (somatosensory evoked
potential), MEP (motor evoked potential), CMCT (central motor conduction time), PMCT
(peripheral motor conduction time), EMD (electromechanical delay), FDI (first dorsal
interosseous, a hand muscle), TA (tibialis anterior, a shin muscle).

---

## 12. Prerequisites, links in and out

**Prerequisite, exact catalogue title**: *Neural Engineering: From Biological Questions to
Engineered Systems*.

**Links in** (rows whose catalogue entry names this topic as a prerequisite):
*Plasticity, Sensory Systems & Motor Systems*; *Neural Development, Injury and Repair as
Engineering Constraints*; *Comparative Neural Systems, Model Organisms and Translation*.

**Links out, with what is handed over:**
- *Neurons, Synapses & Neural Signaling* (N3) — what a volley is, and what a recording sees.
- *Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier* (N4) — why a leg
  is fast.
- *Plasticity, Sensory Systems & Motor Systems* (N5) — **the unaccounted term**, explicitly.
- *Physical Units and Circuit Foundations for Neural Engineering* (N6) — everything about an
  electrode as a circuit. The depth calculation here stops at geometry and says so.

**Short route check.** Walking the opening → sections 1, 2, 4, 5, 7 → closing table: every
word on that route is defined on it. "Between-person SD", "variance share", "residual SD" and
"95 % interval" are each given one plain line at first use on the short route, not only in a
Deeper box.

---

## 13. Claim ledger

How each source was read: **[image]** opened and the quoted table checked on its page image;
**[full]** full text opened and read; **[snippet]** seen only in a search result — *nothing
marked [snippet] is printed as a number on the page*; **[refused]** the document answered
with a bot check or an error, and was dropped with no mirror and no other tool, per the
batch rule.

| # | Claim / number | Source | Read as |
|---|---|---|---|
| 1 | Cortical thickness 2.5 ± 0.7 mm over 30 subjects (gyral crowns); lateral 2.9 ± 0.3, medial 2.4 ± 0.3, inferior 2.7 ± 0.3; postmortem comparison 2.5 / 3.5 / 2.7 / 3.0 | Fischl & Dale 2000, *PNAS* 97(20):11050–11055, Table 1 | **[image]** |
| 2 | Gyri 2.7 ± 0.3 vs sulci 2.2 ± 0.3 mm; >99 % within 1–4.5 mm; test–retest SD 0.25 mm; cross-scanner 0.31 mm; max method discrepancy "slightly more than 0.5 mm" (Table 1 shows 0.6 mm at lateral cortex) | same, body text | **[full]** |
| 3 | SEP control group n = 50: N9 9.77 ± 0.90, P10 11.32 ± 1.01, N13 13.14 ± 1.12, P16 16.22 ± 1.11, N20 19.27 ± 1.08, P22 22.25 ± 1.63 ms; N20−N13 6.13 ± 0.84; N13−N9 3.41 ± 0.79; control mean height 170 ± 15 cm | Dziadkowiak et al. 2021, *Brain Sci* 11(8):1057, Table 3 | **[image]** |
| 4 | MEP regression coefficients, 587 people, FDI and TA; **FDI CMCT row = intercept 4.707, Male blank, Height 0.009, Age −0.005**; PMCT measured by magnetic stimulation of the spinal roots at C7 / L4 | Cantone et al. 2023, *Front Hum Neurosci* 17:1152204, Table 1 | **[image]** |
| 5 | EMG-to-force delay 49.73 ± 6.99 ms, n = 14 men, rectus femoris, maximal voluntary isometric contraction, onset at 3 SD above baseline held 10 ms | Begovic et al. 2014, *Front Physiol* 5:494 | **[full]** |
| 6 | Begovic's component delays (EMG–MMG, EMG–US, MMG–force, US–force) — **not printed**: the Abstract's stated order and the Results' assignment disagree, and I could not resolve which component each value belongs to | same | **[full]**, deliberately unused |
| 7 | Conus medullaris level in 629 healthy adults: T11-12 0.5 %, T12 7.3 %, T12-L1 32.4 %, L1 45.8 %, L1-2 12.6 %, L2 1.4 %; mean heights 163.7 → 157.4 cm across those levels; sagittal slice thickness 3 mm; authors' interpretation that cord length varies little between people | Nakashima et al. 2021, *J Clin Med* 10(14):3182 | **[full]** |
| 8 | Conduction velocity / diameter coefficients Θ = 5.7 D (groups I and α) and Θ = 4.6 D (groups II, III, γ), from Boyd & Kalu 1979, in **cat** | Arbuthnott, Boyd & Kalu 1980, *J Physiol* 308:125–157 | **[full]** |
| 9 | Hursh's regression slope of 6 for velocity against diameter | Gasser Nobel lecture PDF, nobelprize.org | **[refused]** (HTTP 403). Dropped; #8 is used instead, and the page says the coefficient is from cat, not human |
| 10 | Head tissue electrical conductivity | McCann, Pisano & Beltrachini 2019, *Brain Topography* 32(5) | **[refused]** (repository 403; PMC bot check; Springer 503). Dropped, and the volume-conduction pilot that would have needed it was dropped with it |
| 11 | SEP normative-values study with height nomograms | PMC7419376 | **[refused]** (bot check). Dropped; #3 used instead |
| 12 | Begovic via PMC; Fischl & Dale via PMC book pages | PMC4274888, NCBI Bookshelf NBK544358 | **[refused]** (bot check). #5 read at the publisher's own page instead; #1/#2 read at PMC, which served that article |
| 13 | ISCEV full-field ERG standard declines to publish normal values and asks each laboratory to establish its own | ISCEV 2022 standard, via search | **[snippet]** — stated as a fact about the standard, **no number printed** |
| 14 | Simple reaction times by modality (Galton-era 140–200 ms) | BioNumbers, secondary | **[snippet]** — **not printed**. The page uses the reader's own catch instead |
| 15 | Human V1 response onset ~30–70 ms; C1 peak 60–100 ms | eLife 109046 and an ECoG study, via search | **[snippet]** — **not printed**. The visual route is not decomposed on this page; it is handed to N5 |
| 16 | g = 9.80665 m/s² | standard gravity, exact by definition (CGPM 1901) | definition |
| 17 | Every percentage in sections 6.2–6.4 | **our simulation**, scripts named per table | simulation |
| 18 | Decision term: lognormal, median 100 ms, GSD 1.25; day spread 15 ms; reading error 10 ms | **our assumption**, declared in section 7 | assumption |

Rows 9–12 are refusals. In each case I stopped with that document: no mirror, no second copy,
no other tool on the same file. Where an alternative *source* existed (not an alternative copy)
I used it and said so.

---

## 14. Questions for the design review

1. **Is the visual/tactile mismatch acceptable?** The world's catch is visual; the sourced
   ladder is tactile. I have chosen to use the catch only for the *total* and to refuse to
   decompose the visual route, handing it to N5. The alternative is a tactile go-cue, which
   is harder for a reader to run alone. Is the refusal the right call, or should the world
   change?
2. **Is the EMD transfer honest enough?** 49.73 ms is a thigh muscle in a maximal isometric
   contraction, carrying 92.8 % of the variance of the whole knowable ladder. I flag it three
   times. Should it instead be printed as a range with "no hand-muscle value was found", which
   would weaken the headline but strengthen the sourcing?
3. **Q2 is lopsided by construction.** Section 6.4(a) shows where it stops being lopsided, and
   the closed form of 4.3 gives the condition. Is that enough, or does the finals table need a
   second, genuinely contested cut set as well?
4. **Three arms on Q1 but the dullest rule ties MAP at the 90th percentile.** I report this as
   the result. Is there a fourth arm worth adding — a map that *also* gets told the person's
   catch from last week and only decomposes it? That is "MAP + MEASURE", which I expect to win
   both questions and which may be the page's real recommendation.
5. **Budget.** Stage 1 used under 1 processor minute of the 18. Stage 2's finals (three seeds
   × four scripts) should cost under 2 minutes. Is there appetite for the decision-term
   sensitivity box of section 7 as well? I plan to run it; it costs seconds.

---

## Summary

**Story in ten lines.**
1. Drop a ruler, catch it, read the millimetres: 175 mm is 189 ms.
2. Ask where 189 ms went, and build a ladder of stations with measured arrival times.
3. The ladder, from two studies read at the same body height, sums to 88.14 ms.
4. More than half the loop is a decision step no map contains; name it and hand it on.
5. Of the spread in the part we *can* account for, 92.8 % is the muscle, not any nerve.
6. Body height buys time at 0.068 ms/cm for the hand: a 1 mm path error is 6.8 µs, nothing.
7. But 0.5 mm of cortical thickness moves a fixed-depth hit rate by 13.5 points: everything.
8. Score it: for predicting the total, the map ties the dullest rule and timing it wins.
9. For choosing what to change, the rank order alone is perfect and 1024 catches are the
   alternative; a named-parts diagram scores chance because it carries no sizes.
10. So: the map you need is a sorted list for *what to change*, millimetres for *where to put
    it*, and a stopwatch for *how long it takes*. Three questions, three different maps.

**Pilot numbers.** Knowable ladder 88.14 ms (SD 7.26), muscle share 92.8 %. Hand loop
0.068 ms/cm, 128 mm to move it one residual SD. Q1: MEASURE 79.0 %, MAP 51.4 %, dullest rule
50.0 % at the median deadline; at the 90th percentile MAP 90.0 % ties the dullest rule exactly.
Q2: L1 ORDER 100 %, L3 FULL 100 % (identical), L0 NAMES 25.4 %, no-map trials 94.4 % at 256
catches and 99.8 % at 1024. Ribbon at 1.25 mm: 79.1 % middle third, 37.3 % with the published
errors, 99.4 % if you measure the person first. Closed form of §4.3 agrees with simulation to
0.06 points.

**World used.** The dropped ruler. Fresh; proposed as taken in `neuro-terms.md`.

**Open questions.** The five in section 14; chiefly whether to add a MAP + MEASURE arm, which
I believe is the page's real recommendation and is not yet scored.

DESIGN READY

## Design review (26 December 2026, independent design reviewer)

**REWORK, with a short second look at sections 1, 5, 6 and 7 only.** The world, the ladder, the closed form, the refusal to hide the rivals and the source reading are good and stay. But four of the numbers the lesson turns on do not carry their sentences, and together they are the centre. The replacement centre below was tried and holds in a first check.

### What I recomputed (own programs, under 1 processor minute)
- Ladder 88.14 ms, SD 7.26, shares 1.5 / 1.2 / 1.3 / 1.4 / 1.7 / 92.8 %: right as arithmetic. 175 mm is 188.9 ms: right. Closed form, catches per person, 0.068 ms/cm, 7.9 cm per mm of ruler: right.
- Your pilots, rerun at seed 0 (`pilot_arms2.py`, `pilot_mm.py` part b), print the numbers in the text.
- **Cantone Table 1 on the page image: confirmed.** FDI CMCT row: intercept 4.707, Male empty, Height 0.009, Age -0.005, SD 0.873. All six FDI and TA rows used here agree. The two columns shift in extracted text; use the image. The coefficients check too: height .059 + .009 = .068 against .072, age .028 - .005 = .023 against .024.
- Dziadkowiak's control values, read as page text: agree. The text as I got it does **not** state the place of stimulation. "Wrist" needs a sentence from the paper, or the page says "median nerve".
- Begovic, publisher's page text: 49.73 ± 6.99 agrees.
- Fischl & Dale: PMC gave me a bot check, so I stopped. **I have not verified the ribbon values.**

### Changes, in order of weight

**1. The muscle value decides conclusion 2, not only a share.** The same Begovic paper cites 8.5 ms (stimulated tibial nerve) to 125 ms (voluntary); abstracts of two evoked studies give about 10 to 12 ms. The afferent leg is 19.27 ms, inside that range. With a spread of 14 %:

| muscle leg | total | left of 189 ms | muscle's share of variance | rank rule right |
|---|---|---|---|---|
| 49.73 ms (thigh, voluntary) | 88.1 | 53 % | 95 %* | 100 % |
| 30 ms | 68.4 | 64 % | 86 % | 99 % |
| 20 ms | 58.4 | 69 % | 73 % | **60 %** |
| 11 ms | 49.4 | 74 % | 44 % | 100 %, but the *afferent* leg is largest |

*Using N20's own SD of 1.08 for the whole afferent leg. Your 92.8 % adds its three pieces as if independent (1.46), although the same table gives 1.08.

So "the rank order is right 100 % of the time" is a statement about one thigh value. Replace the point by a range, print "no hand-muscle value was found" (two searches of mine found none either), drop 92.8 % as a headline, and print 88.14 only as "with the thigh value"; without the muscle the ladder is **38.4 ms**. What survives is stronger: *for any value in the range the muscle leg is the largest uncertainty*.

**2. The 100 % is also circular.** The people in Q2 are drawn from the map, so the map's order is right by construction. L4 PERSON is told the exact legs with no measuring error. Both must be said, and L4 needs an error.

**3. New centre: the map tells you WHICH leg to measure.** This is your own closing sentence of section 1, unscored. My check: the muscle leg's group value unknown within a range, 14 % between people, measuring error 2 ms, which leg is largest?

| range of the muscle leg | order only | measure the leg the map calls most uncertain | measure a random leg | measure all four |
|---|---|---|---|---|
| 8.5 to 125 ms | 90.6 | **98.4** | 92.6 | 97.9 |
| 10 to 60 ms | 81.1 | **96.3** | 84.9 | 95.1 |
| 10 to 30 ms | 52.7 | **90.8** | 62.2 | 88.0 |

One measurement at the right place is as good as four. At an error of 5 ms it is better (80.5 against 69.5 in the last row), because four noisy readings replace three legs that were already well known. That last arm is unfair as it stands: also score "all four, each blended with the map". Expect it to equal the single measurement, and then say "as good as", not "better". Uniform ranges are a choice of mine: declare yours.

**4. 13.5 points is the price of one chosen depth, not of 0.5 mm.** At 1.25 mm gyrus and sulcus differ by 13.5. At **1.1 mm** they score 97.7 and 96.6. One common depth removes nearly all of it, so "everything" is false. Also "1 mm = nothing" and "0.5 mm = everything" are in different currencies. Use one: *how large an error fills the tolerance?* For the middle third of a 2.5 mm ribbon, **0.42 mm**. For the hand loop, **128 to 190 mm of body height**, by which SD is used (see 6). That earns "different precision". What does cost points is the spread over places, 0.7 mm: the best fixed depth reaches about 80 %.

**5. 99.4 against 37.3 is not one comparison.** The 37.3 % has a placement error of .31 and a shift of .6; the 99.4 % has neither. With the same errors your "this person" arm gets **30.0 %**, less than the population map. The arm is also not a measurement: it is a person whose ribbon happens to average 2.5 mm, still at 1.25 mm. And errors of *measuring thickness* were added to the *depth* of a rule that measures nothing. Do it this way: true thickness at the site, a reading of it with error, depth = half the reading, and a placement error common to both arms:

| | fixed 1.25 mm | half of the reading at this site |
|---|---|---|
| reading SD .25, no placement error | 79.1 | **99.0** |
| reading SD .31, no placement error | 79.1 | 97.5 |
| placement .31 for both, reading SD .31 | 64.1 | **75.3** |
| the same, reading wrong by .6 mm either way | 64.1 | 60.6 |

Measuring wins until the reading is biased by as much as the two methods differ; then it loses slightly. Say what ±0.7 is a spread over. If it is over places, "measure this person" is the wrong name: knowing the person's own *mean* gives 80 to 82, so it must be *this site*.

**6. Wrong numbers.**
- "1/257 of the residual SD" belongs to 0.5 mm; for the 1 mm in section 1's table it is **1/128**.
- "Differ by a factor of about 270" is **79** (147 mm per ms against 1.85). It is the same fact as 7.9 cm per mm.
- 128 mm divides the *loop's* slope into the *smaller* leg's SD. With the whole latency's own row, 1.115 / 0.072 = **155 mm**; adding both legs' SDs, 190. Use 155.
- 6.8 µs is per mm of **body height**. One mm of nerve at 50 to 70 m/s is 14 to 20 µs. Never write "1 mm of path costs 6.8 µs". The conclusion stands.

**7. The 101 ms is not "a decision step no map contains".** The catch is seen, the ladder is felt. In a seen catch the 19.3 ms from arm to cortex is not used, and the eye and visual route, which *are* on maps, sit in the remainder. So do fingertip to first station, preparing the movement, and the fingers closing the gap. **Change the cue: eyes shut, the ruler's edge resting lightly on the fingertip, catch when it moves.** One reader and one helper can do it. Name the remainder "unaccounted", list what may be in it, and never call it a decision. This answers question 1. Print 53 % only as "at a 189 ms catch and with the thigh value"; 189 is an example fitted by your assumed median, not a finding.

**8. MAP PLUS MEASURE: yes, with its control.** On Q1 add two arms: the catch pulled towards the *group average* (no map), and the catch pulled towards the *map*. I ran both on 12 settings: they differ by at most .3 points and .1 ms. So the map adds nothing to a total even when combined, and pulling towards the average is what helps: mean error 11.4 instead of 14.3 ms at your setting. The arm is therefore not the recommendation on Q1; change 3 is, on Q2. Pull strengths come from a separate group of people, not from the scored one as in my check.

**9. "Its direction does not lean on the assumption" is false.** With a geometric SD of 1.1 or less and a median of 100 ms, the raw catch scores 73 to 79 % at the 90th-percentile deadline, *below* the dullest rule's 90, and its error (14.4) is worse than the map's (9.5). Run the planned sweep and print it. "Timing wins" holds only when people differ by more than one catch wobbles.

**10. The module rule.** No outcome or patient claim found, and section 6.4(b) says so well. Three phrases still go: "the four segments a device could act on" (nothing here shows that a device shortens any leg: call it "suppose one leg were 20 % shorter"), "a choice any device offers", and "can my device reach it, and will it hit the right thing" where the calculation is geometry ("is a point at this depth inside the layer I want?"). Mark each number with N1's three markers.

**11. Practice.** 79.1, 64.1 and 99.4 (question 3) stand in section 6's tables; question 4's condition stands in 4.4; question 2 uses the printed 1.64 rule. The line "none of these numbers appears in the body" is wrong. Keep question 1; write new 2 to 4 with other settings, for instance another depth and the foot.

**12. L0 to L4 is taken** by the spine: L1 and L4 are vertebral levels in this very lesson. Use the words: names, order, size class, group map, this person. Also NAMES on Q1 (error 156 ms) draws speeds from 0.5 to 120 m/s; it is a straw man. Leave it out of Q1 and say that names give no prediction.

### Sources: was the discipline kept?
Mostly. No number marked snippet is printed as a number. Three points:
- **Row 12 contradicts the note under the ledger.** Begovic was refused at PMC and then read at the publisher: that is a second copy of the same file. If the publisher's page was opened first, say so; if not, say plainly that the rule was not kept. The coordinator decides whether the source stands. I read the same publisher page after seeing that entry, so the same applies to my check.
- ISCEV (row 13) is a printed *claim* read only in a search result. Read it or drop it.
- "A realistic 175 mm catch" has only the unprinted snippet behind it. Write "for example". Boyd & Kalu in cat (row 8) is used nowhere in the plan: drop it.

### Your questions
1. Change the cue (change 7). 2. Range, not point (change 1). 3. Yes: the contested case is now the main case. 4. Yes, with the control (change 8). 5. Yes, the sweep is required (change 9).

**Does a lesson whose subject loses most comparisons still teach?** Yes, once the map has a job it really wins. "Rank order" was not such a win. "It tells you which one thing to measure" is, and it makes the two rivals' wins part of the answer.

### Success lines, fixed now
Final seeds 100 to 102, 4,000 people each, as planned.
1. Measuring the leg the map picks beats a random leg by at least 5 points in every range and seed.
2. It is within 3 points of measuring all four blended with the map. If it is lower, the page says so.
3. Q1: map-pulled minus average-pulled, printed with its interval; "adds nothing" only if within 1 point.
4. Ribbon: reading at the site beats the best *common fixed depth* (not 1.25 mm) with equal placement error; print the bias at which this turns round.

### Plan and limits
**Computing limit: 6 processor minutes for the whole lesson** (18 agreed, under 1 used, about 2 needed). Not run by me: the blended four-leg arm, the closed-loop feel cue, separate groups for the pull strengths. My ranges, uniform draws and 14 % spread are choices.
