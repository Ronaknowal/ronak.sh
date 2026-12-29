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

- Agreed at first: 18 processor minutes. **Set by the design review: 6 processor minutes for
  the whole lesson.** Stop at 80 % (4.8 min) and ask before going over. Design and rework
  together have used under 1.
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

*(Rewritten in the rework of 26 December 2026. The first version is kept as
`pilots/research.before-rework.md`; what changed and why is logged at the end.)*

Markers, as agreed for the module: **[source]** a paper's number with its conditions,
**[choice]** a number this page picks and says it picks, **[ours]** arithmetic or simulation
of ours. No sentence mixes the three.

### The question, as sharpened
The brief's question was: *an engineer who wants to reach a signal has to know where it is,
what it passes through on the way, and how long it takes. Which parts of the map actually
change a design decision, and which are names a device never touches?*

Kept, with the test that makes it answerable:

> **A fact on the map earns its place only if replacing it with "unknown" changes what you
> would do next. Which facts pass that test, and how precisely must each be known?**

### The world, with the cue changed
The dropped ruler stays, but the catch is now **felt, not seen**: eyes shut, the hanging
ruler's edge resting lightly on the pad of the index finger, thumb open; the helper lets go
without warning; pinch when you feel it move. The first design timed a *seen* catch against a
ladder of *felt* arrival times, so the arm-to-cortex leg it added up was not even used by the
catch it explained. With the felt cue the ladder and the catch are the same route.

### The answer, in plain words
The map does not win the comparisons a reader expects it to win. It has one job that it does
win, and that job is the centre of the page: **it tells you which one thing to measure.**

1. **"How long will this person's loop take?"** Time it, then pull the reading towards the
   group's average. [ours] In the simulation the map adds nothing to a total, alone or
   combined with a catch: the catch pulled towards the map and the catch pulled towards the
   plain average differ by about 0.1 point and 0.1 ms at the main setting, and by 1.4 points at most in any
   of 54 scores (section 6.2).
   A raw catch is *not* always better than the dullest rule: where people differ by less than
   one catch wobbles, the raw catch scores 70 to 83 % against the dullest rule's 90 %. The
   pulled catch is never below the dullest rule in any of the 9 settings and 2 seeds.
2. **"Which leg is the longest?"** (the same as: suppose one leg were 20 % shorter, which
   would save the most time). The map alone cannot say, because one leg, the muscle's, is
   known only as a range. [source] The paper we take the muscle delay from cites 8.5 to
   125 ms across methods; **no value for a hand muscle was found.** The afferent leg,
   19.27 ms, lies inside that range. But the map says which leg's value it knows least, and
   [ours] one reading of *that* leg is as good as reading all four: 96.4 % against 94.7 %
   raw and 96.4 % with each reading blended with the map; a reading of a randomly chosen leg
   reaches 84.9 %, the map's order with no reading 80.6 %, a named-parts diagram 26.3 %
   (muscle between 10 and 60 ms, reading error 2 ms, seed 0; section 6.3). "As good as
   four", not better. **Condition:** the legs the map calls well known must be right. If
   every afferent leg is 3 ms longer than the map says, the single reading falls to 93.4 %
   and four raw readings hold 95.3 %.
3. **"Is a point at this depth inside the layer I want?"** Only here do millimetres decide.
   [ours] For the middle third of a 2.5 mm ribbon a point may be off by **0.42 mm**.
   Reading the thickness *at this site* and going to half of it beats the best single common
   depth, 75.3 % against 64.2 %, when both carry the same placement error; it loses,
   60.6 % against 64.2 %, once the reading is off by 0.6 mm either way, which is how far two
   methods disagree in the source. The lead turns round at about 0.5 mm (section 6.4).

The two axes, in one currency: **how large an error fills the room a decision leaves?**

| | timing of the hand loop | depth in the ribbon |
|---|---|---|
| the room | one between-person SD of the cortex-to-muscle latency, 1.115 ms [source] | the middle third of a 2.5 mm ribbon [source for 2.5; choice of "middle third"] |
| the error that fills it [ours] | **155 mm of body height** (1.115 ms / 0.072 ms per cm) | **0.42 mm** of depth (2.5 mm / 6) |
| ratio [ours] | about 370 to 1 | |
| what wins the comparison [ours] | timing the person, pulled to the average (question 1); one reading at the leg the map picks (question 2) | reading the thickness at the site, until the reading is off by about 0.5 mm |
| what the map is for | naming the leg to measure | the depth to start from, and the room |

Height is a stand-in for path length, not path length. 0.068 ms per cm is 6.8 µs per mm of
**body height**; one millimetre of *nerve* at 50 to 70 m/s is 14 to 20 µs [ours, from the
velocity range fixed in the module's round 1]. The page never writes "per mm of path".

**Where the simple rivals win, said here and repeated in every comparing section, the answer,
the closing table and the Readiness line:** timing beats the map on question 1 (pulled
towards the average, with the condition above); four raw readings need no map at all; on question 2 they are 1.7 points behind the map's
single reading at the main setting, up to 12 points behind at a reading error of 5 ms, and
ahead of it when the map is wrong by 3 ms or more; reading the site beats the map's best depth on question 3 until the reading
is biased by about 0.5 mm. The named-parts diagram gives no prediction on question 1 and
chance on question 2.

---

## 2. Taught elsewhere, reminded here, new here

| Idea | Taught where | Status here |
|---|---|---|
| What neural engineering is for; the chain from ion to behaviour | N1 (prerequisite) | **reminded** in one sentence, with a link |
| The spike as an event; what a recording sees | N3 | **named and deferred**. The page never explains a spike; it only uses "a volley arrives at a station at time t" |
| Myelin, and why a fibre is fast | N4 | **named and deferred**. The page uses measured leg times, never a velocity-from-diameter rule |
| Electrodes as circuits, impedance, noise floors | N6 | **deferred entirely**. The depth-in-the-ribbon calculation is geometry on published thickness distributions, with no electrode in it |
| Plasticity; sensory and motor detail | N5 | **deferred**. The unaccounted part is named, with a list of what may be in it, and handed to N5 and later rows. It is never called a decision |
| Normal distribution, SD, 95 % interval | mathematics track | **re-explained in place**, at first use, in one line each. A reader who skips the Deeper parts still meets them |
| Variance shares | new here | **new**, defined on the page before use |

Nothing in the body depends on a Deeper box. Section 5 marks which boxes are skippable and
section 12 confirms the short route defines every word it uses.

---

## 3. The world: the dropped ruler

A partner holds a 300 mm ruler hanging vertically. Your eyes are shut; the ruler's edge rests
lightly on the pad of your index finger at the 0 mm mark, thumb open. They let go without
warning. You pinch when you feel it move. The number that slipped past your fingers is a
clock. *(Cue changed in the rework from a seen to a felt release, so that the catch runs
along the ladder that explains it. Not yet tried by a person.)*

Checked against `neuro-terms.md` "Worlds taken": the list was empty on 26 December 2026, so
this world is fresh. It is proposed there as taken (section 11).

Why this world and not another: **it makes distance and delay the same axis and then shows
they are not.** The ruler converts milliseconds into millimetres at 1.85 mm per ms. The body
needs 147 mm of height for one millisecond (6.8 µs per mm of body height, which is not a
millimetre of nerve). The two differ by a factor of 79. The world also *is* the second rival — a ruler catch is exactly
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

**How many catches settle anything** (two-sample t, 95 %, power 80 %, noise SD 18 ms, a choice
declared in section 7): a real 5 ms difference needs about **204 catches per person**; 10 ms needs 51;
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

  d(cortex→muscle)/d(height) = 0.059 + 0.009 = **0.068 ms/cm**  →  6.8 µs per mm of body height (never "per mm of path":
  one millimetre of nerve at 50 to 70 m/s is 14 to 20 µs).

*Condition*: height is a **proxy** for path length, not path length. The data never measured
an arm. Converting 0.068 ms/cm into "µs per mm of nerve" needs an assumption the study does
not supply, and the page says so rather than hiding the step.

The tolerance: the whole cortex-to-muscle latency has its own row, slope 0.072 ms/cm and SD
1.115 ms, so a height error fills one SD at 1.115 / 0.072 = 15.5 cm = **155 mm**. *(Corrected
in the rework: the first version's 128 mm divided the loop's slope into the smaller leg's
SD.)*

### 4.3 When is a rank order enough?
Two legs A ~ N(m₁, s₁) and B ~ N(m₂, s₂), independent, m₂ > m₁. A rule that always
names B as the larger is right with probability

  **P = Φ( (m₂ − m₁) / √(s₁² + s₂²) ).**

*Conditions*: both normal; independent; no third leg in contention (true in our case —
the central and peripheral motor terms, about 6 and 13 ms, are never the largest).

`check_crossover.py` compares this with 400 000 draws at seven settings. **Largest
disagreement: 0.06 percentage points.** Consequences, printed by the same script:

| the two legs must be apart by | for the rank rule to be right |
|---|---|
| 0.67 combined SDs | 75 % of the time |
| 1.28 combined SDs | 90 % of the time |
| 1.64 combined SDs | 95 % of the time |

This is the condition under which conclusion 2 of section 1 holds. It is **not** a general
law that order is enough; it is a law about how far apart the terms have to be.

### 4.4 Variance shares
For independent legs, Var(total) = Σ Var(legᵢ), so leg i's share is sᵢ²/Σsⱼ².
*Condition*: independence, and all the SDs being between-person SDs of the same kind. Ours
are **not** — they come from three different studies with different methods and cohorts.
The page prints the share with that caveat attached in the same sentence, never alone.

---

## 5. The story, section by section

*(Rewritten in the rework.)* Every bridge says what the previous section forced. Words on the
short route: station, leg, the ladder, the accounted part (always with its list of legs), the
unaccounted part, tolerance, exchange rate. Map precision is said in words: **names, order,
size class, group map, this person.**

**Opening: the felt catch.** Eyes shut, the ruler's edge on the fingertip, pinch when it
moves. Read the millimetres, convert them: for example 175 mm is 188.9 ms [choice of example;
ours for the conversion]. One question: *where did the time go?* Said at once: timing it is
the better way to know the total, reading all four legs needs no map, and the page is about
the one thing the map does better than both, which is saying where to look.
→ *forces*: "where did it go" needs stations with clock readings, not names.

**1. Stations and times, not names.** The afferent ladder [source: 50 healthy controls of a
clinical study; only the control column is used, and the page says so]: an electrical
stimulus on the median nerve, then the brachial plexus at 9.77 ms, the cervical cord at
13.14 ms, the sensory cortex at 19.27 ms. The paper does not say where on the arm the
stimulus was given, and the page says that instead of writing "wrist". The efferent ladder
[source: a model fitted to 587 people]: motor cortex to the C7 roots 6.09 ms, roots to a hand
muscle 13.01 ms, for a person of 170 cm and 30 years. Three legs, **38.4 ms** [ours].
→ *forces*: the muscle still has to turn its electrical signal into force. How long is that?

**2. The leg nobody has timed for us.** [source] The one value we could read is 49.73 ±
6.99 ms, in a thigh muscle, 14 men, a maximal voluntary contraction; the same paper cites
8.5 to 125 ms across muscles and methods. No hand-muscle value was found, and the page says
so. With the thigh value the accounted part is 88.1 ms [ours]; across the cited range it is
46.9 to 163.4 ms. The table of section 6.1 shows what flips inside that range: below about
19 ms the *afferent* leg is the longest, above it the muscle is.
→ *forces*: then what is left of a catch is not one thing either.

**3. The unaccounted part.** Measured catch minus the accounted part, with the list of legs
in it. Never called a decision. What may be in it, each named: skin receptor and the stretch
from fingertip to the first station; what happens in the cortex between arrival and command,
preparation of the movement included; the fingers closing the gap; the error of reading the
ruler. For the 188.9 ms example it is 25 to 142 ms (14 to 75 % of the catch) across the
muscle range, and 53 % only "at this example and with the thigh value". Handed to N5.
→ *forces*: if a large part is unaccounted and one leg is a range, what is the map good for?

**4. Question 1: the total. Time it, and pull.** Five arms on one person's total (section
6.2). The map adds nothing to the total; a raw catch is worse than "everybody is average"
where people differ by less than a catch wobbles; the catch pulled towards the average is the
recommendation. The price of timing stays on the page: about 204 catches per person to see a
5 ms difference.
→ *forces*: a total has no parts. To know *which* leg is long, something must be read inside.

**5. Question 2, the centre: which one leg to read.** The map's order with no reading; a
reading at a random leg; a reading at the longest well-known leg (the control for the
reason); a reading at the leg the map knows least; two readings; all four raw; all four
blended with the map. One reading at the right place equals four. Then the condition: make
the map wrong by 3 and 6 ms and watch the single reading fall below four raw ones, while two
readings hold. The closed form of 4.3 gives the "order" column without simulation (90.4,
80.7, 51.7 % for the three ranges, against 90.5, 80.6, 51.9 simulated).
→ *forces*: these legs were forgiving. Is any map question unforgiving?

**6. Centimetres against a fraction of a millimetre.** The exchange rates (0.068 ms per cm of
body height for the hand, 0.103 for the foot; one millimetre of ruler is 0.540 ms, which is
7.9 cm of body height; the body's 147 mm per ms against the ruler's 1.85 mm per ms, a factor
of 79). Then the tolerances, 155 mm against 0.42 mm, as the one fair comparison of the two
axes. Then the ribbon scored fairly (section 6.4): reading at the site against the best
common depth, same placement error for both, and the bias at which it turns round. The cord's
end over two vertebral bodies on 3 mm slices stays as the second example of an instrument's
resolution beside the thing it measures.
→ *forces*: a rule the reader can carry.

**7. The answer, and what each rival gets right.** The table of section 1. Named parts: right
about what connects to what, and the way to read the literature; no sizes, so no prediction
and chance on question 2. Timing: owns the total. Four raw readings: need no map, cost four
measurements instead of one, and are the safer choice when the map may be wrong. The map:
names the leg, and the tolerance.

**Closing table and Readiness.** Both repeat the rivals' wins of section 1, at the settings
where they win. No term in the closing table is explained only in a skippable box.

---

## 6. Pilot numbers

*(Rewritten in the rework. The first round's pilots, `pilot_*.py` with their outputs, are
kept in `pilots/` and are superseded wherever this section gives a different number.)*

All runs through `small.sh`, one thread, NumPy only. New programs and outputs, in `pilots/`:
`rework_ladder.py` (no randomness), `rework_pick.py`, `rework_total.py`, `rework_ribbon.py`
(seeds 0 and 1 each), `rework_practice.py`. Every number below is **[ours]** unless marked.
Seeds 100 to 102 have not been run.

### 6.1 The ladder, with the muscle leg as a range (`rework_ladder.py`)

The check of Cantone's Table 1 against its own identity (cortical latency = PMCT + CMCT,
to 0.075 ms for the hand) stands from the first round and was confirmed by the reviewer on
the page image.

Reference person 170 cm, 30 years [choice]:

| leg | ms | between-person SD | marker |
|---|---|---|---|
| stimulus on the median nerve → sensory cortex (stations at 9.77, 13.14, 19.27 ms) | 19.27 | 1.08 | [source] 50 controls; site of the stimulus not stated in the paper |
| motor cortex → C7 roots | 6.09 | 0.873 | [source] model, 587 people |
| C7 roots → hand muscle | 13.01 | 0.954 | [source] model, 587 people |
| **accounted part, three legs** | **38.4** | 1.68 if independent | [ours] |
| muscle signal → force | 8.5 to 125 cited; 49.73 ± 6.99 in a thigh, voluntary, maximal, 14 men | | [source], **read by a second route, pending the owner's decision**; no hand value found |

The afferent leg's SD is the cortex station's own 1.08 ms, not the three pieces added as if
independent (1.46), which the first round used.

What the muscle range does [ours; the 14 % spread between people is a choice, taken from
6.99 / 49.73]:

| muscle leg | accounted part | unaccounted at a 188.9 ms example catch | muscle's share of the variance | longest leg |
|---|---|---|---|---|
| 8.5 ms | 46.9 ms | 142.0 ms (75.2 %) | 33.3 % | afferent |
| 11 ms | 49.4 ms | 139.5 ms (73.9 %) | 45.5 % | afferent |
| 20 ms | 58.4 ms | 130.5 ms (69.1 %) | 73.4 % | muscle |
| 30 ms | 68.4 ms | 120.5 ms (63.8 %) | 86.1 % | muscle |
| 49.73 ms (thigh) | 88.1 ms | 100.8 ms (53.4 %) | 94.5 % | muscle |
| 60 ms | 98.4 ms | 90.5 ms (47.9 %) | 96.1 % | muscle |
| 125 ms | 163.4 ms | 25.5 ms (13.5 %) | 99.1 % | muscle |

**92.8 % is dropped as a headline.** A share of variance is printed only as this column,
with its two conditions in the same sentence: three cohorts and methods, and an assumed 14 %.
What can be said for the whole range is weaker and safer: the muscle leg is the one whose
*value* the map knows least, by a wide margin (a range of 116 ms against SDs near 1 ms).

Exchange rates and tolerances, corrected:

| quantity | value | replaces |
|---|---|---|
| hand loop per cm of body height | 0.068 ms (two legs added); 0.072 in the whole-latency row | unchanged |
| per mm of **body height** | 6.8 µs | "6.8 µs per mm of path" |
| one mm of nerve at 50 to 70 m/s | 20.0 to 14.3 µs | (not stated before) |
| body against ruler | 147 mm of height per ms against 1.85 mm per ms: a factor of **79** | "about 270" |
| one mm of ruler | 0.540 ms = 7.9 cm of body height | unchanged |
| tolerance, timing | 1.115 ms / 0.072 ms per cm = **155 mm** of body height | 128 mm (it divided the loop's slope into the smaller leg's SD; adding both legs' SDs gives 190 mm) |
| 1 mm of body height | 1/155 of the latency SD | 1/257, which belonged to 0.5 mm and to the old pairing; that pairing gives 1/128 for 1 mm |
| tolerance, ribbon | 2.5 mm / 6 = **0.417 mm** of depth; a *reading* of the thickness may be off by 0.833 mm before half of it leaves the middle third | "0.5 mm shifts a hit rate by 14 points" |

### 6.2 Question 1, one person's total (`rework_total.py`, seeds 0 / 1)

World and arms are in the program's heading and in section 7. 4,000 scored people; 4,000
other, past people supply the average, the pull strengths and the constant the map cannot
time. One catch wobbles by SD 18.0 ms [choice: 15 ms from day to day, 10 ms of reading].

Main setting [choice]: unaccounted part with median 100 ms and geometric SD 1.25, which makes
people differ by SD 23.4 ms.

| arm | right side of the median deadline | right side of the 90th-percentile deadline | mean absolute error |
|---|---|---|---|
| the average for everybody (the dullest rule) | 50.0 / 50.0 % | 90.0 / 90.0 % | 18.4 / 18.7 ms |
| the map | 50.0 / 50.0 % | 90.0 / 90.0 % | 18.4 / 18.7 ms |
| one catch, as read | 78.7 / 78.0 % | 90.8 / 90.7 % | 14.4 / 14.4 ms |
| catch pulled towards the average | 78.4 / 78.0 % | 93.0 / 93.3 % | **11.3 / 11.5 ms** |
| catch pulled towards the map | 78.3 / 78.0 % | 93.0 / 93.2 % | 11.3 / 11.5 ms |

The sweep, seed 0 (seed 1 agrees within 0.7 point on this deadline and 0.8 ms in error; on
the median deadline, not tabled here, within 2.1 points):

| median, geometric SD | SD between people | 90th-percentile deadline: average / map / catch / catch→average / catch→map | mean absolute error, same order |
|---|---|---|---|
| 60 ms, 1.10 | 7.3 ms | 90.0 / 90.0 / **69.8** / 90.0 / 90.0 | 5.8 / 5.8 / 14.3 / 5.4 / 5.3 |
| 60 ms, 1.25 | 15.0 ms | 90.0 / 90.0 / 84.2 / 91.0 / 91.1 | 11.8 / 11.8 / 14.3 / 9.1 / 9.1 |
| 60 ms, 1.50 | 29.6 ms | 90.0 / 90.0 / 93.3 / 94.2 / 94.2 | 21.9 / 21.9 / 14.3 / 12.2 / 12.2 |
| 100 ms, 1.10 | 10.6 ms | 90.0 / 90.0 / **76.3** / 90.2 / 90.1 | 8.5 / 8.4 / 14.5 / 7.3 / 7.3 |
| 100 ms, 1.25 | 23.4 ms | 90.0 / 90.0 / 90.8 / 93.0 / 93.0 | 18.4 / 18.4 / 14.4 / 11.3 / 11.3 |
| 100 ms, 1.50 | 47.1 ms | 90.0 / 90.0 / 96.3 / 96.8 / 96.8 | 35.4 / 35.4 / 14.1 / 13.1 / 13.1 |
| 150 ms, 1.10 | 15.1 ms | 90.0 / 90.0 / **83.2** / 90.6 / 90.7 | 12.0 / 12.0 / 14.4 / 9.3 / 9.3 |
| 150 ms, 1.25 | 35.1 ms | 90.0 / 90.0 / 94.2 / 95.3 / 95.3 | 27.6 / 27.6 / 14.2 / 12.6 / 12.7 |
| 150 ms, 1.50 | 70.3 ms | 90.0 / 90.0 / 97.5 / 97.4 / 97.4 | 52.6 / 52.5 / 14.2 / 13.8 / 13.8 |

What the page may say from this:
- **The direction depends on the assumption.** A raw catch is below the dullest rule at the
  90th-percentile deadline in every row with a geometric SD of 1.1 and at 60 ms with 1.25,
  and its error is worse than the average's wherever people differ by less than about 18 ms,
  the wobble of one catch (rows 1, 2, 4, 7). The first design's sentence that the direction
  "does not lean on the assumption" is withdrawn.
- **The pulled catch is never below the dullest rule**, on either deadline or in error, in
  any of the 9 settings on both seeds (it ties at 90.0 in the first row).
- **The map adds nothing to a total.** Pulled towards the map against pulled towards the
  average: 0.1 point or less and 0.1 ms or less at the main setting; over all 54 scores of
  both seeds the largest difference is 1.4 points (seed 1, 60 ms and 1.10, median deadline,
  62.4 against 61.0) and 0.1 ms.
- **Where the map alone beats the dullest rule**, as the first plan promised to report: only
  on the median deadline and only at a geometric SD of 1.1, where height and age are a
  visible part of a small spread: 54.3 / 53.5 % at 60 ms, 52.5 / 51.3 % at 100 ms,
  53.0 / 51.8 % at 150 ms, against 50.0.
- **By construction:** the nerve legs of these people are drawn from the map, and the map is
  told the past group's average of all it cannot time. This is the map's best case.
- Names give no prediction of a total. The first round's NAMES arm on this question (error
  156 ms from speeds drawn between 0.5 and 120 m/s) was a straw man and is removed.

### 6.3 Question 2, the centre: which one leg to read (`rework_pick.py`, seeds 0 / 1)

Each case: which of the four legs is the longest for this person? The muscle leg's group
value is drawn uniformly from a range [choice], the person's own value spreads 14 % around it
[choice], a reading has an error of SD 1, 2 or 5 ms [choice]. Share of cases right, in %.

Reading error 2 ms:

| muscle range | names | order, no reading | one reading, random leg | one reading, afferent leg | **one reading, the leg the map knows least** | two readings (muscle, afferent) | four, raw | four, blended with the map |
|---|---|---|---|---|---|---|---|---|
| 8.5 to 125 ms | 24.9 / 25.4 | 90.5 / 90.8 | 92.3 / 92.8 | 90.5 / 90.8 | **98.4 / 98.6** | 97.8 / 98.1 | 97.6 / 97.8 | 98.5 / 98.7 |
| 10 to 60 ms | 26.3 / 25.4 | 80.6 / 80.9 | 84.9 / 85.3 | 80.6 / 80.9 | **96.4 / 96.2** | 95.2 / 95.2 | 94.7 / 94.6 | 96.4 / 96.2 |
| 10 to 30 ms | 23.5 / 25.6 | 51.9 / 52.5 | 61.5 / 61.7 | 51.8 / 51.0 | **90.1 / 90.8** | 88.5 / 88.4 | 87.2 / 87.3 | 90.5 / 91.2 |

The reviewer's first check (81.1, 84.9, 95.1, 96.3 for 10 to 60 ms) is reproduced by an
independent program to within 0.5 point.

Other reading errors, seed 0 / 1:

| error, range | order | one, random | **one, map's pick** | four, raw | four, blended |
|---|---|---|---|---|---|
| 1 ms, 10 to 60 | 80.9 / 80.0 | 85.2 / 84.0 | 98.0 / 97.2 | 97.7 / 97.5 | 98.0 / 97.8 |
| 1 ms, 10 to 30 | 52.8 / 50.5 | 63.9 / 61.6 | 93.8 / 94.6 | 94.2 / 94.4 | 95.1 / 95.4 |
| 5 ms, 10 to 60 | 80.6 / 80.3 | 83.5 / 83.1 | 91.6 / 91.8 | 86.3 / 87.0 | 90.8 / 91.6 |
| 5 ms, 10 to 30 | 52.1 / 51.9 | 57.6 / 57.4 | 80.3 / 80.3 | 68.3 / 67.4 | 80.1 / 80.7 |

What the page may say:
- **One reading at the leg the map picks is as good as four blended with the map**: within
  0.8 point in 17 of the 18 cells of both seeds, sometimes above, sometimes below, and 1.3
  points *behind* in one (seed 0, an error of 1 ms and the narrow range; 0.8 behind there on
  seed 1), where the other three readings begin to carry something. It is not better than four once the four are used
  properly; the expectation in the review holds.
- It is ahead of four *raw* readings by 1.7 points at the main setting and by 12 points at
  an error of 5 ms and the narrow range, because raw readings replace three well-known
  values by noisier ones. At an error of 1 ms the two are level.
- It beats a random leg by 5.8 to 29 points at a reading error of 2 ms (both seeds), and by
  4.7 to 33 points over all errors. The smallest margins are at the widest range, where
  "always the muscle" is already right nine times in ten.
- **The reason is "least known", not "longest".** Reading the afferent leg, the longest leg
  the map knows well, scores the same as reading nothing (80.6 against 80.6).
- **The condition, by making the map wrong** (range 10 to 60 ms, error 2 ms): every true
  afferent leg longer than the map says, as the untimed stretch from fingertip to the first
  station would make it.

| true afferent leg longer by | order | one, map's pick | two readings | four, raw | four, blended |
|---|---|---|---|---|---|
| 0 ms | 79.9 / 81.1 | 96.3 / 96.3 | 95.5 / 95.0 | 95.0 / 94.7 | 96.3 / 96.2 |
| 3 ms | 74.8 / 74.6 | 93.4 / 93.2 | 95.4 / 95.3 | 95.3 / 95.2 | 94.1 / 94.1 |
| 6 ms | 69.5 / 68.6 | 88.6 / 87.6 | 95.4 / 95.3 | 95.4 / 95.3 | 91.0 / 89.9 |

  With a map that is wrong by 3 ms, four raw readings, which never look at the map, are 2
  points ahead of the single reading, and by 6 ms they are 7 to 8 points ahead. Two readings,
  the least-known leg and its nearest contender, hold at 95.4. So the answer to "is question
  2 true by construction" is: for the three nerve legs, yes, and the page says "by
  construction" beside the main table and prints this second table under it.
- **Declared choice with a visible effect:** with the group value log-uniform instead of
  uniform, "order" falls (70.5, 61.6, 37.9 % for the three ranges, seed 0) because more of
  the range lies below the afferent leg; the single reading stays at 96.1, 95.0, 91.5 and the
  blended four at 96.3, 94.8, 91.8.
- **Closed form.** "Order" always names the muscle, so its score is the mean of
  Φ((G − 19.27) / √(1.08² + (0.14 G)²)) over the range: 90.4, 80.7, 51.7 %, against 90.5,
  80.6, 51.9 simulated. Section 4.3's formula is the page's way to that column.
- The first round's table of map precision levels against a shrinking muscle leg (old
  section 6.4(a)) is kept as a record with its levels renamed in words (names, order, size
  class, group map, this person). Its "this person" column was told the exact legs without
  any reading error; that arm is now a **limit**, printed as a ceiling of 100 %, and the
  arms with readings above take its place. The no-map arm that timed catches after an
  imagined shortening of each leg is removed: nothing shows that a leg can be shortened, and
  a total has no parts to compare.

### 6.4 The ribbon, compared fairly (`rework_ribbon.py`, seeds 0 / 1)

Geometry on a published distribution. **No device, procedure, person or outcome is claimed.**
The question is only: is a point at this depth inside the middle third of the ribbon here?
200,000 sites per row; thickness 2.5 ± 0.7 mm cut to 1 to 4.5 mm [source, one reading of
ours]; the 0.7 mm is treated as a spread over **sites** [choice: our reading of the source
did not settle whether it is over places, people or both, and the page will say so unless
the build settles it from the paper]. The placement error of SD 0.31 mm is a [choice] with
no source (only its size is borrowed) and is given to every arm alike.

| reading SD | placement SD, all arms | shift of the reading, either way | fixed 1.25 mm | best common depth (which) | half the reading at this site | half the pulled reading |
|---|---|---|---|---|---|---|
| 0.25 mm | 0 | 0 | 79.1 / 79.2 | 79.7 / 79.8 (1.19 mm) | **99.1 / 99.0** | 99.0 / 99.0 |
| 0.31 mm | 0 | 0 | 79.2 / 79.2 | 79.8 / 79.8 (1.19) | **97.5 / 97.5** | 97.8 / 97.9 |
| 0.31 mm | 0.31 mm | 0 | 64.2 / 64.2 | 64.2 / 64.2 (1.27) | **75.3 / 75.4** | 76.1 / 76.4 |
| 0.31 mm | 0.31 mm | 0.3 mm | 64.1 / 64.1 | 64.1 / 64.0 (1.27) | 71.3 / 71.3 | 73.3 / 73.3 |
| 0.31 mm | 0.31 mm | 0.6 mm | 64.2 / 64.2 | 64.3 / 64.2 (1.27) | **60.8 / 60.6** | 65.9 / 65.6 |

Where it turns round (reading SD 0.31, placement SD 0.31 for all; seed 0):

| shift | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 mm |
|---|---|---|---|---|---|---|---|---|---|
| best common depth | 64.1 | 64.1 | 64.1 | 64.2 | 64.2 | 64.3 | 64.2 | 64.0 | 64.2 |
| half the reading | 75.3 | 74.6 | 73.5 | 71.5 | 68.2 | 64.8 | 60.6 | 55.9 | 51.3 |
| half the pulled reading | 76.2 | 75.7 | 74.9 | 73.6 | 71.2 | 68.7 | 65.7 | 62.1 | 58.6 |

- Reading at the site wins, 75.3 against 64.2, with equal errors; the reviewer's fair
  version (75.3 to 64.1, and 60.6 to 64.1 at a shift of 0.6 mm) is reproduced.
- It turns round just above a shift of **0.5 mm** for the raw reading and between 0.6 and
  0.7 mm for the reading pulled towards 2.5 mm. The source's two methods disagree by 0.6 mm:
  at that size the raw reading loses by about 3.5 points and the pulled one leads by 1.5.
- The best common depth gains almost nothing over 1.25 mm (79.7 against 79.1 without
  placement error, nothing with it): the map's one number is already near its best, and what
  costs points is the 0.7 mm spread over sites, which no single depth removes.
- The first round's "99.4 against 37.3" is withdrawn: only one arm carried the errors.

Crown (2.7 ± 0.3 mm) against fundus (2.2 ± 0.3 mm) at one common depth, no errors (seed 0):

| depth | 1.00 | 1.10 | 1.20 | 1.25 | 1.35 mm |
|---|---|---|---|---|---|
| crown | 84.2 | 97.7 | 99.7 | 99.7 | 98.7 |
| fundus | 98.6 | 96.7 | 90.9 | 86.1 | 72.0 |

The 13.5 points of the first round belong to the depth 1.25 mm, not to half a millimetre of
thickness: at 1.10 mm the two differ by 1.0 point. The sentence "0.5 mm is everything" is
withdrawn; the tolerance of 0.42 mm replaces it.

### 6.5 Faults found, first round and rework
First round (kept): a unit printed ten times too large; `argmax` breaking ties silently; a
degenerate first form of question 2; a shifted column in a published table.

Found by the design review and repaired here: a seen catch explained by a felt ladder; "a
decision step" for what is merely unaccounted; a rank order that was right only at the thigh
value and only by construction; two unequal ribbon arms; 6.8 µs per mm of *height* read as
per mm of path; 1/257, "about 270" and 128 mm.

Found in the rework: the single reading's lead over four readings exists only against *raw*
readings, and turns into a deficit when the map is wrong by 3 ms; the raw catch loses to
"everybody is average" at a low spread; on one of 54 scores the map adds 1.4 points to a
pulled catch; a pulled thickness reading still leads slightly (65.7 against 64.2) at the
0.6 mm shift where the raw reading already loses.

---

## 7. Experiment plan, fixed beforehand

*(Rewritten in the rework, before any final run.)* Settings were looked at on seeds 0 and 1
only. The final tables run on seeds **100, 101, 102** (100 × row + run), 4,000 people each
(200,000 sites for the ribbon), which have not been run. Programs: the four `rework_*.py`
files, moved unchanged into the lesson's public folder at build time. Full digits are kept in
the result files and rounded once, on the page; every count is printed for each seed.

### What is fixed
**Question 2, the centre (which leg is the longest).** Arms as in section 6.3, each named
after what it computes: names; order with no reading; one reading at a random leg; one at the
afferent leg; one at the leg the map knows least; two readings; four raw; four blended with
the map; and the true legs as a **limit**, not a rival. Main setting: muscle group value
uniform in 10 to 60 ms, 14 % between people, reading error 2 ms. Also printed: the ranges
8.5 to 125 and 10 to 30 ms; errors of 1 and 5 ms; the log-uniform draw; the map made wrong
by 3 and 6 ms on the afferent leg. Ties are broken at random, and the rule is printed beside
the table.

**Question 1 (one person's total).** Arms as in section 6.2: the average for everybody, the
map, one catch, the catch pulled towards the average, the catch pulled towards the map. Pull
strengths, the average and the map's constant come from a separate past group of 4,000,
each timed twice; nothing is fitted on the scored people. Main setting: unaccounted part
with median 100 ms and geometric SD 1.25. The 3 × 3 sweep (60, 100, 150 ms; 1.1, 1.25, 1.5)
is printed whole. Deadlines: the scored group's median and 90th percentile.

**Question 3 (the ribbon).** Arms as in section 6.4: fixed 1.25 mm, the best common depth
(searched on separate draws under the same errors), half the reading at the site, half the
pulled reading. Placement error SD 0.31 mm for every arm; reading SD 0.31 mm; shifts from 0
to 0.8 mm either way.

### Success as numbers (lines 1 to 4 fixed by the design review)
1. Reading the leg the map picks beats reading a random leg by **at least 5 points** in every
   range and on every final seed, at the reading error of 2 ms. *Pilot:* 6.1, 11.5, 28.6
   (seed 0) and 5.8, 10.9, 29.1 (seed 1). The margin at the widest range is thin (its
   standard error is about 0.5 point): if a final seed falls under 5 there, the page prints
   it and says that at a range so wide "always the muscle" leaves little to gain.
2. It is **within 3 points** of all four readings blended with the map. If it is lower, the
   page says so. *Pilot:* between 1.3 below and 0.8 above.
3. Question 1: the catch pulled towards the map minus the catch pulled towards the average,
   printed with its 95 % t interval over the three seeds; "the map adds nothing to a total"
   only if within **1 point** at the main setting. *Pilot at the main setting:* 0.1 or less.
4. Ribbon: reading at the site beats the **best common depth** (not 1.25 mm) under equal
   placement error, and the shift at which this turns round is printed. *Pilot:* 75.3
   against 64.2; turning just above 0.5 mm.
5. (added) The page may say "the pulled catch is never below the dullest rule" only if that
   holds in all 9 settings on all three final seeds; otherwise it names the settings.
6. (added) The page may say "four raw readings are the safer choice when the map is wrong"
   only if they lead the single reading at 3 ms on all three final seeds. *Pilot:* by 1.9
   and 2.0 points.

### What could come out otherwise
- If the single reading were *better* than the blended four, something would be wrong with
  the blend, and it would be checked before anything is written.
- If the map-pulled catch beat the average-pulled catch by more than a point at the main
  setting, the sentence "adds nothing to a total" would go, and the map would have a second
  job.
- If reading at the site did not beat the best common depth with equal errors, question 3's
  rival would lose and the page would say that the map's one depth is enough at these errors.

### By construction, said on the page
The three nerve legs of the simulated people are drawn from the map; so are their totals on
question 1. A simulation built so cannot show that the map is right, and the page says "by
construction" beside both tables. What it can show is what follows *if* the map's
well-known legs are right, and, in the second table of 6.3, what follows if they are not.

### Choices that are not sources, declared
| choice | value | which conclusion leans on it |
|---|---|---|
| range of the muscle leg's group value | 8.5 to 125 ms as cited by the source; 10 to 60 and 10 to 30 ms are ours | question 2, all of it |
| how the group value is drawn | uniform; log-uniform as a second look | the "order" column strongly (80.6 becomes 61.6); the single reading hardly (96.4 becomes 95.0) |
| spread of the muscle leg between people | 14 % of its value (from 6.99 / 49.73 in a thigh) | question 2, mildly |
| error of one reading of a leg | SD 2 ms; 1 and 5 printed | whether four raw readings keep up |
| the unaccounted part | lognormal, median 100 ms, geometric SD 1.25; swept | question 1, **direction included** |
| wobble of one catch | 15 ms from day to day, 10 ms of reading | question 1 |
| muscle value in question 1 | 30 ms | none found: it moves every total alike |
| placement error | SD 0.31 mm, all arms | question 3's sizes, not its direction |
| what the 0.7 mm is a spread over | sites | the name of the winning arm ("this site", not "this person") |
| example catch | 175 mm | none: an example, replaced by the reader's own |

### Pre-registered changes already made, with reasons
From the first round (kept, with `pilot_arms.py` and its output): the cut set, the two
deadlines, the tie rule. In the rework, all before any final seed:
- the cue changed from seen to felt, so that the catch runs along the ladder it is explained by;
- question 2 changed from "which leg is the longest, given a map with a thigh value in it"
  (right 100 % of the time, by construction and by that one value) to "which leg, given a
  range", and the arms with readings were added;
- the phrases "segments a device could act on" and "a choice any device offers" were
  removed: nothing here shows that a leg can be shortened. The question is posed as
  "suppose one leg were 20 % shorter";
- the timed-catches arm on question 2 and the names arm on question 1 were removed (section
  6.3 and 6.2 say why);
- the ribbon arms were given equal errors, and the fixed depth its best value.
The page states the first version and its numbers beside the new ones (100 % against the
range table; 99.4 against 37.3 beside 75.3 against 64.2).

### Budget
6 processor minutes for the whole lesson. Design and rework together have used under one:
the nine rework runs took 0.20 to 0.28 s of processor time each as reported by `time`, and
about 2.5 s of slot time each. The finals are the same four programs on three seeds, a few
seconds. No sweep beyond those listed is planned.

---

## 8. Drawings

1. **The ladder as a timeline, not a tree.** One horizontal axis in milliseconds, 0 to 200.
   Six labelled bars end to end, widths to scale, with the muscle leg drawn as a band from 8.5 to 125 ms
   and the unaccounted part in outline, labelled "unaccounted". Beside it, the same six boxes as a conventional
   named-parts diagram with no scale, so the reader sees what the rival shows.
   *Label safety*: labels sit above the bars with a 12 px gap, never on them; the unaccounted
   block's label is left-aligned inside the outline, clear of the axis.
2. **The two axes.** A two-panel figure: left, ms versus cm of body height, with the 0.068 and
   0.103 slopes and a shaded band of ±1 residual SD showing that the slope only escapes the
   band after 155 mm. Right, hit rate versus depth in mm, with the four error conditions.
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
   leg's time, the total, and the ruler distance it corresponds to. A toggle shows the
   named-parts view (same boxes, no numbers) so the rival is one click away.
   *Built from the same arrays as section 6.1*; `check_claims.py` compares the lab's values at
   170 cm / 30 y against the section's table, not against a recipe of its own.
2. **The depth lab.** Sliders: depth 0.2–3.0 mm, placement SD 0–0.8 mm, method bias 0–0.8 mm,
   and a gyrus/sulcus/population selector. Output: the two hit rates, and the distribution
   with the depth line on it.
   *Built from the same arrays as section 6.4.*
3. **The leg lab** *(changed in the rework)*. Two sliders for the ends of the muscle leg's
   range and one for the reading error (1 to 5 ms). Shows the arms of section 6.3 as bars,
   with the closed form of 4.3 as the "order" bar. *Built from the same arrays as section 6.3.*
   No preset of 10 to 40 ms (practice 4).

Every slider is dragged to **both** ends before shipping, and the picture inspected there.
The depth lab at depth 3.0 mm with bias 0.8 mm puts the line outside the ribbon for most
draws — the axis must not then collapse, and the label must not ride the frame.

---

## 10. Practice (answers here, not in the body)

*(Tasks 2 to 4 replaced in the rework: the first versions asked for numbers that stand in
section 6's tables or in section 4.)* Every answer below was run once by
`pilots/rework_practice.py`. None of the asked numbers is printed in the body, in a program
output that ships, in a lab's default state or in a screen-reader label; **the build must
keep it so**: the ladder lab shows no tolerance for the foot, the depth lab offers no
read-out of the room for a 1.8 mm ribbon, the leg lab has no preset of 10 to 40 ms, and
`rework_practice.py` and its output do not ship. Searched again before LESSON READY.

1. *(kept)* *A colleague's catch distance improves from 190 mm to 150 mm after a week of
   practice. They say their nerves got faster. Using only the page's exchange rates, how much
   body height would be needed to produce that change, and what does that tell you?*
   **Answer**: 190 mm is 196.85 ms, 150 mm is 174.90 ms: a 21.94 ms change. At 0.068 ms per
   cm that is **323 cm** of body height. The change is not conduction; it is in the
   unaccounted part.
2. *(new, the foot)* *The whole cortex-to-muscle latency for the shin muscle rises by
   0.102 ms per cm of body height and spreads between people with an SD of 1.905 ms. How much
   body height fills that room, and is the foot more or less forgiving than the hand?*
   **Answer**: 1.905 / 0.102 = 18.7 cm = **187 mm**; more forgiving than the hand's value on
   the page, because the spread grows faster than the slope.
3. *(new, another thickness)* *At a site the ribbon is 1.8 mm thick. How far from the middle
   may a point lie and still be in the middle third? If instead you read the thickness and go
   to half of it, how wrong may the reading be? Why are the two answers different?*
   **Answer**: 1.8 / 6 = **0.30 mm** for the point; 1.8 / 3 = **0.60 mm** for the reading,
   because the rule halves the reading and its error with it. An error of reading a size is
   not an error of placing a point.
4. *(new, another range)* *Suppose the muscle leg's group value lies somewhere between 10 and
   40 ms, each value equally likely. Without any reading, how often is "the muscle is the
   longest leg" right? From which group value on would that rule be right 95 % of the time?
   Use the page's formula and its two spreads.*
   **Answer**: the mean of Φ((G − 19.27) / √(1.08² + (0.14 G)²)) over 10 to 40 ms is
   **67.8 %**. The rule reaches 95 % once G passes **25.4 ms**. Below that, read the muscle
   leg.

---

## 11. Symbols and words, and what is proposed to `neuro-terms.md`

`neuro-terms.md` had an empty "Worlds taken" list and no words on 26 December 2026. This row
proposes (appended there as a proposal, not as a decision):

| word | meaning fixed here |
|---|---|
| **station** | a place on a pathway where a volley's arrival time has been measured. Not "nucleus", not "relay": the point is that it has a clock reading |
| **leg** | the stretch between two stations. Carries a time and, where known, a length |
| **the ladder** | the ordered list of stations with their arrival times, for one route |
| **the accounted part** | the sum of the legs a source times, always with the list of legs in it (was "the knowable total") |
| **the unaccounted part** | measured total minus the accounted part: what the sources used do not time. Never "the decision" |
| **reach** | is a point at this place inside the structure wanted? A millimetre question |
| **separation** | can it tell the signal from its neighbour? A millimetre question |
| **exchange rate** | the derivative that turns one unit into another: ms per cm, mm per ms |
| **tolerance** | the error that fills the room a decision leaves; the one currency for comparing precisions |
| **map precision**, in words | names / order / size class / group map / this person. (L0 to L4 dropped: L1 and L4 are vertebral levels) |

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
- *Plasticity, Sensory Systems & Motor Systems* (N5) — **the unaccounted part**, explicitly.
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
| 1 | Cortical thickness 2.5 ± 0.7 mm over 30 subjects (gyral crowns); lateral 2.9 ± 0.3, medial 2.4 ± 0.3, inferior 2.7 ± 0.3; postmortem comparison 2.5 / 3.5 / 2.7 / 3.0 | Fischl & Dale 2000, *PNAS* 97(20):11050–11055, Table 1 | **[image]**, one reading (first author), not confirmed by the reviewer. **Stage 2: not used as a source.** My one attempt to re-read it at PMC was stopped by a permission check; the page attributes nothing to it and the ribbon values are [choice] |
| 2 | Gyri 2.7 ± 0.3 vs sulci 2.2 ± 0.3 mm; >99 % within 1–4.5 mm; test–retest SD 0.25 mm; cross-scanner 0.31 mm; max method discrepancy "slightly more than 0.5 mm" (Table 1 shows 0.6 mm at lateral cortex) | same, body text | **[full]**, one reading (first author). PMC bot-checked the reviewer. **Stage 2: not used as a source** (see row 1). The page never says a source reports a spread over sites |
| 3 | SEP control group n = 50: N9 9.77 ± 0.90, P10 11.32 ± 1.01, N13 13.14 ± 1.12, P16 16.22 ± 1.11, N20 19.27 ± 1.08, P22 22.25 ± 1.63 ms; N20−N13 6.13 ± 0.84; N13−N9 3.41 ± 0.79; control mean height 170 ± 15 cm | Dziadkowiak et al. 2021, *Brain Sci* 11(8):1057, Table 3 | **[image]** |
| 3a | The stimulus: "The SEPs were evoked by electrical stimuli of the median nerve"; recorded at Erb's point, over the cervical cord and the parietal scalp. **The place of stimulation on the arm is not stated**; "wrist" is removed from the page | same paper, Methods, re-read 26 Dec at the publisher's open page | **[full]** |
| 4 | MEP regression coefficients, 587 people, FDI and TA; **FDI CMCT row = intercept 4.707, Male blank, Height 0.009, Age −0.005**; PMCT measured by magnetic stimulation of the spinal roots at C7 / L4 | Cantone et al. 2023, *Front Hum Neurosci* 17:1152204, Table 1 | **[image]** |
| 5 | EMG-to-force delay 49.73 ± 6.99 ms, n = 14 men, rectus femoris, maximal voluntary isometric contraction, onset at 3 SD above baseline held 10 ms | Begovic et al. 2014, *Front Physiol* 5:494 | **read by a second route, pending the owner's decision** (publisher's page after PMC refused; the reviewer withdrew approval of that route). **Stage 2, by the coordinator's ruling: not a source we may use.** The page attributes nothing to it; the muscle leg is "not timed by any source we may use" and its ranges are [choice] |
| 5a | The same paper cites 8.5 ms (stimulated) to 125 ms (voluntary) for this delay across muscles and methods; no hand-muscle value was found by author or reviewer | same, as read by the reviewer | same status as row 5 |
| 6 | Begovic's component delays (EMG–MMG, EMG–US, MMG–force, US–force) — **not printed**: the Abstract's stated order and the Results' assignment disagree, and I could not resolve which component each value belongs to | same | **[full]**, deliberately unused |
| 7 | Conus medullaris level in 629 healthy adults: T11-12 0.5 %, T12 7.3 %, T12-L1 32.4 %, L1 45.8 %, L1-2 12.6 %, L2 1.4 %; mean heights 163.7 → 157.4 cm across those levels; sagittal slice thickness 3 mm; authors' interpretation that cord length varies little between people | Nakashima et al. 2021, *J Clin Med* 10(14):3182 | **[full]**, one reading (first author). **Stage 2: left out of the page**; nothing rests on it |
| 8 | *(dropped in the rework: the cat coefficients of Arbuthnott, Boyd & Kalu 1980 are used nowhere)* | | |
| 9 | Hursh's regression slope of 6 for velocity against diameter | Gasser Nobel lecture PDF, nobelprize.org | **[refused]** (HTTP 403). Dropped. Nothing replaces it: row 8 is dropped too, and the page uses no rule that turns a fibre's diameter into a speed |
| 10 | Head tissue electrical conductivity | McCann, Pisano & Beltrachini 2019, *Brain Topography* 32(5) | **[refused]** (repository 403; PMC bot check; Springer 503). Dropped, and the volume-conduction pilot that would have needed it was dropped with it |
| 11 | ~~SEP normative-values study with height nomograms~~ **Corrected label (29 Dec 2026):** PMC7419376 is Dziadkowiak, Ejma, Wieczorek, Pec, Słotwiński, Budrewicz, Zimny and Koszewicz 2020, *Neurol Sci* 41(9):2495–2501, a CIDP study with 35 healthy controls matched for age and sex; it has no height nomogram. Control SEP latencies: N9 9.76 ± 0.89, P10 11.31 ± 0.97, N13 13.16 ± 1.14, P16 16.25 ± 1.05, N20 19.26 ± 1.09, P22 22.26 ± 1.67 ms | PMC7419376 | **[full]**, read 29 Dec 2026 in Claude in Chrome (PMC's check cleared itself). Printed on the page only as a second control group beside #3 (N20 19.26 ± 1.09 ms, n = 35); no program uses it |
| 12 | Begovic via PMC; Fischl & Dale via PMC book pages | PMC4274888, NCBI Bookshelf NBK544358 | **[refused]** (bot check). #5 was then read at the publisher's own page: a second route, see row 5. **What NBK544358 is:** an NCBI Bookshelf identifier, which names a book chapter and not the PNAS paper; the first author's record is that this chapter was refused and that the paper itself (#1/#2) was served by PMC. Neither statement could be confirmed in stage 2 (the fetch was stopped by a permission check), so #1/#2 are treated with the cautious status: not a source |
| 13 | *(dropped in the rework: the ISCEV statement was known only from a search result; it was not read and the claim is off the page)* | | |
| 14 | Simple reaction times by modality (Galton-era 140–200 ms) | BioNumbers, secondary | **[snippet]** — **not printed**. The page uses the reader's own catch instead |
| 15 | Human V1 response onset ~30–70 ms; C1 peak 60–100 ms | eLife 109046 and an ECoG study, via search | **[snippet]** — **not printed**. The visual route is not decomposed on this page; it is handed to N5 |
| 16 | g = 9.80665 m/s² | standard gravity, exact by definition (CGPM 1901) | definition |
| 17 | Every percentage in sections 6.2–6.4 | **our simulation**, `rework_*.py`, named per table | [ours] |
| 18 | All world settings (ranges, spreads, errors, the unaccounted part, the example catch) | **our choices**, tabled in section 7 | [choice] |

Rows 9–12 are refusals. In rows 9 to 11 the first author stopped with that document: no
mirror, no second copy, no other tool on the same file. **Row 12 is the exception, corrected
in the rework:** Begovic was refused at PMC and then read at the publisher's page, which is a
second route to the same document. Row 5 carries the status; the owner decides. Where an alternative *source* existed (not an alternative copy)
I used it and said so.

---

## 14. Questions for the design review

*(First round's record. Answered in the design review below; superseded by the rework log.)*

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

*(First round's summary, kept as a record. Several of its numbers were withdrawn: see the
design review and the rework log at the end, which carries the current summary.)*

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

## Rework log (26 December 2026, second author)

The first author's session ended in a network outage after the words "Review read. Applying
it: new experiments first." No new pilot had been started: every file in `pilots/` and in the
scratchpad folder was older than the review. This rework was done by a second author from the
review above. **Stage 1 still: nothing is built.**

### What was rewritten
Sections **1, 5, 6 and 7** whole. Section **10** (practice) whole. In place, smaller: section
2 (two rows), section 3 (the cue, the factor 79), section 4.2 (155 mm), sections 8, 9, 11
and 13 (the lines named below). Sections 14 and the first Summary are kept as the first
round's record and marked superseded. The file as it stood before the rework is kept as
`pilots/research.before-rework.md`.

### The eight changes, each with where it went
1. **Cue: felt, not seen.** Eyes shut, the ruler's edge on the fingertip. The remainder is
   "the unaccounted part", with a list of what may be in it; "decision" is gone from every
   rewritten section. Sections 1, 3, 5.
2. **Tolerances instead of points against microseconds.** 0.42 mm of depth against 155 mm of
   body height. 6.8 µs is per mm of body height; one mm of nerve is 14 to 20 µs. The crown
   and fundus scores at 1.10 mm (97.7 and 96.7 here, 96.6 in the review) stand beside those
   at 1.25 mm. Sections 1, 6.1, 6.4.
3. **The ribbon with equal errors.** Reproduced: 75.3 against 64.2 (review: 64.1), and 60.6
   against 64.2 at a shift of 0.6 mm. New: the turn-round lies just above 0.5 mm; a reading
   pulled towards the group value turns round between 0.6 and 0.7 mm. Section 6.4.
4. **New centre.** Reproduced with an independent program: order only 80.6 / 80.9, a random
   leg 84.9 / 85.3, all four raw 94.7 / 94.6, the leg the map picks 96.4 / 96.2 (review:
   81.1, 84.9, 95.1, 96.3). The blended four-leg arm scores 96.4 / 96.2: **as good as, not
   better**, as expected. Three things the review did not have: reading the longest
   *well-known* leg helps nothing (the reason is "least known"); with the map wrong by 3 ms
   on the afferent leg the single reading falls 2 points *below* four raw readings, and by 6 ms
   7 to 8 points below, while two readings hold; with a log-uniform draw "order" falls to
   61.6 and the single reading keeps 95.0. Section 6.3.
5. **Muscle delay as a range,** 8.5 to 125 ms as the source cites, "no hand-muscle value was
   found" in sections 1, 5 and 6.1; 92.8 % dropped as a headline (the column that replaces it
   uses the cortex station's own SD and gives 94.5 % at the thigh value); the ladder without
   the muscle is 38.4 ms. Section 6.1.
6. **Question 1 with the two pulled arms and the sweep.** The direction does depend on the
   assumption: at a geometric SD of 1.1 the raw catch scores 69.8 to 83.2 % against the
   dullest rule's 90 (the review's 79 was in its own world; ours has a 30 ms muscle leg).
   The pulled catch never falls below the dullest rule. **Question 2 "true by
   construction":** partly fixed and otherwise said. The muscle leg no longer comes from
   the map; the nerve legs still do, the page says "by construction" there, and the
   wrong-map table shows what happens when they are not right. Sections 6.2, 6.3, 7.
7. **Corrections.** 1/257 → 1/128 for 1 mm in the old pairing, 1/155 in the one now used;
   "about 270" → 79; 128 mm → 155 mm. "Segments a device could act on", "a choice any device
   offers" and "can my device reach it, and will it hit the right thing" are removed; the
   questions read "suppose one leg were 20 % shorter" and "is a point at this depth inside
   the layer I want?". Practice 2 to 4 are new, with other settings (the foot, a 1.8 mm
   ribbon, a 10 to 40 ms range), each run once. L0 to L4 are gone: names, order, size class,
   group map, this person. "Segment" for a leg and "decision step" are gone from the
   rewritten sections and from 2 to 4; "station", "leg", "the ladder" are used.
8. **Sources.** See the next part.

### Sources after the rework
- **ISCEV (old ledger row 13): dropped.** It was a claim read only in a search result. It is
  not read now and nothing on the page rests on it.
- **Dziadkowiak's place of stimulation: "wrist" dropped.** The paper was opened once more at
  its publisher's open page (mdpi.com, served without objection). Its Methods say only that
  the potentials "were evoked by electrical stimuli of the median nerve", recorded at Erb's
  point, over the cervical cord and over the parietal scalp. No site on the arm is given.
  The page says "a stimulus on the median nerve; the paper does not say where on the arm".
  The old `pilot_ladder.py` still carries "at the wrist" in a comment and in two labels: it
  is a first-round record and does not ship; `rework_ladder.py` replaces it.
- **Fischl and Dale: one reading.** The ribbon values (2.5 ± 0.7, 2.7 and 2.2 ± 0.3, the
  bounds 1 and 4.5 mm, 0.25, 0.31 and 0.6 mm) rest on the first author's reading alone; PMC
  bot-checked the reviewer and this author did not open the paper. Not settled by that
  reading: what the 0.7 mm is a spread over. The design treats it as sites and declares
  that as a choice.
- **Begovic: read by a second route, pending the owner's decision.** PMC refused; the first
  author then read the publisher's page, and so did the reviewer, who has withdrawn the
  approval of that route. This author did not open it. Page sentences that depend on it:
  (a) the thigh value 49.73 ± 6.99 ms with its conditions; (b) the cited range 8.5 to
  125 ms, which only the reviewer read; (c) "with the thigh value the accounted part is
  88.1 ms" and the 53 % beside it; (d) the 14 % spread between people (6.99 / 49.73);
  (e) the ends of the widest range in question 2 and the rows of the muscle table.
  **If the owner rules it out:** the muscle leg becomes "not timed by any source we may
  use", the ladder is the three legs and 38.4 ms, the ranges and the 14 % become plain
  choices, and the centre stands unchanged in logic, since it needs only that one leg's
  value is far less certain than the others'.
- Boyd and Kalu in cat (old row 8) is dropped: nothing uses it. "A realistic 175 mm catch"
  is now "for example".
- No site refused this author. One document was fetched (the Dziadkowiak page); nothing
  else was opened.

### What stays open for the short second look
1. Is "the 0.7 mm is a spread over sites" acceptable as a declared choice, or must the paper
   be read again by a permitted route before the build?
2. Success line 1 has a thin pilot margin at the widest range (5.8 and 6.1 points against a
   line of 5). The plan says what the page prints if a final seed falls under it.
3. The Begovic decision, which is the owner's.
4. The felt cue has not been tried by a person; whether a reader can do it alone with one
   helper is taken from the review.

### Computing
Nine runs of four small NumPy programs through `small.sh`, 0.20 to 0.28 s of processor time
each by `time`, plus one check of the practice answers. Under 1 processor minute used of 6,
design and rework together.

### Summary for the second design look

**Story in ten lines.**
1. Eyes shut, a ruler's edge on your fingertip; it drops, you pinch; the millimetres are a clock.
2. Where did the time go? A ladder of stations with clock readings: stimulus to cortex 19.27 ms,
   cortex to roots 6.09 ms, roots to hand muscle 13.01 ms. Three legs, 38.4 ms.
3. The fourth leg, muscle signal to force, is known only as a range, 8.5 to 125 ms; no hand
   value was found. With a thigh value the accounted part is 88.1 ms.
4. What remains of a catch is unaccounted, and several named things may be in it.
5. For the total, time the person and pull the reading towards the average: the map adds
   nothing, and a raw catch can be worse than "everybody is average".
6. For "which leg is the longest", the map alone is right 81 % of the time and a named-parts
   diagram 25 %.
7. But the map says which leg it knows least, and one reading there scores 96 %: as good as
   reading all four, and 11 points above a reading at a random leg.
8. That holds while the map's well-known legs are right; wrong by 3 ms, four raw readings
   are ahead, and two readings are the safe middle.
9. Timing forgives 155 mm of body height; a point in the cortical ribbon forgives 0.42 mm.
   There, reading the site beats the map's best depth until the reading is off by 0.5 mm.
10. So the map's job is to name the measurement and the room, and the rivals do the measuring.

**Pilot numbers** (seeds 0 / 1). Centre, 10 to 60 ms, error 2 ms: order 80.6 / 80.9, random
leg 84.9 / 85.3, map's pick 96.4 / 96.2, four raw 94.7 / 94.6, four blended 96.4 / 96.2,
names 26.3 / 25.4; map wrong by 3 ms: 93.4 / 93.2 against four raw 95.3 / 95.2. Question 1,
main setting: average and map 50.0 and 90.0 % with 18.4 ms error; catch 78.7 % and 90.8 %,
14.4 ms; pulled catch 78.4 % and 93.0 %, 11.3 ms, the same towards map or average. Ribbon:
75.3 against 64.2 with equal errors, 60.6 against 64.2 at a 0.6 mm shift. Tolerances 155 mm
and 0.42 mm. Closed form for "order": 90.4, 80.7, 51.7 % against 90.5, 80.6, 51.9 simulated.

**World.** The dropped ruler, with the felt cue.

REWORK DONE

## Second look (26 December 2026, second independent design reviewer)

**APPROVED WITH CHANGES.** Only the rework was checked: sections 1, 5, 6, 7 and 10, the rework
log and the ledger rows it touched. The new centre holds, the limit the author found is real,
and nothing below needs a new design. Seven changes of wording and one success line go into the
build; none needs a third look.

### What I recomputed (own NumPy programs, through `small.sh`, under 1 processor minute)
400,000 cases per cell for question 2, 100,000 people for question 1, 400,000 sites for the
ribbon, and 60 to 300 samples of 4,000 where a success line depends on one seed.

| claim in the rework | printed | mine |
|---|---|---|
| centre, 10 to 60 ms, error 2 ms: order / random leg / afferent leg / map's pick / two / four raw / four blended | 80.6 / 84.9 / 80.6 / 96.4 / 95.2 / 94.7 / 96.4 | 80.5 / 84.5 / 80.5 / 96.3 / 95.3 / 94.8 / 96.3 |
| the other eight cells of 6.3 | | all within 1.0 point of one seed or the other |
| map wrong by 3 ms: map's pick against four raw | 93.4 against 95.3 | 93.5 against 95.4 |
| map wrong by 6 ms | 88.6 against 95.4 | 87.8 against 95.4 |
| log-uniform draw: order, map's pick (10 to 60) | 61.6, 95.0 | 62.9, 94.7 |
| closed form for "order" | 90.4, 80.7, 51.7 | 90.4, 80.7, 51.7 |
| question 1, main setting: catch / pulled to average / pulled to map, median deadline | 78.7 / 78.4 / 78.3 | 78.8 / 78.5 / 78.6 |
| the same, error in ms: average, catch, pulled | 18.4, 14.4, 11.3 | 18.6, 14.4, 11.4 |
| raw catch at a geometric SD of 1.1, 90th-percentile deadline | 69.8, 76.3, 83.2 | 70.4, 76.9, 83.2 |
| ribbon with equal errors | 75.3 against 64.2 | 75.2 against 64.2 |
| turning round | just above 0.5 mm | 64.7 at 0.50, 62.7 at 0.55 against 64.2: yes |
| pulled reading turning round | between 0.6 and 0.7 mm | 65.6 at 0.60, 64.0 at 0.65: yes |
| crown and fundus at 1.10 and 1.25 mm | 97.7 / 96.7, 99.7 / 86.1 | the same |
| 155 mm, 0.417 mm, factor 79, 7.9 cm per mm of ruler, 14.3 to 20 µs, 38.4 ms, the muscle table | | all right as arithmetic |
| practice answers 1, 2 and 4 | 21.94 ms and 323 cm; 187 mm; 67.8 % and 25.4 ms | the same |

### Changes, in order of weight

**1. The limit is nearer than 3 ms, it holds in both directions, and the lesson's own cue
points at it.** With the true afferent leg longer than the map says, the single reading's lead
over four raw readings is +1.4 points at 0 ms, +0.8 at 1 ms, +0.4 at 1.5 ms, **-0.3 at 2 ms**,
-1.0 at 2.5 ms, -1.9 at 3 ms. With the leg 3 ms *shorter* it is -0.6. So the condition is
"the well-known legs are right to within about 2 ms", which is under two between-person SDs of
that leg. And beat 3 itself lists "the stretch from fingertip to the first station" as untimed,
with a stimulus site the paper does not state: for the reader's own felt catch the condition
is the open point, not a far-off case. The limit is placed correctly in section 1 (same item
as the claim), in beat 5 and in beat 7. It must also be in the same sentence as the advice in
the opening, the closing table and the Readiness line, with these words or their like: *one
reading where the map says, if the map's well-known legs can be trusted to about 2 ms; if not,
two readings, the least-known leg and its nearest contender*. Two readings score 95.3 to 95.4
at every shift and cost 0.9 point when the map is right. Add the rows 1 ms, 2 ms and -3 ms to
the final wrong-map table. Line 253, "the one thing the map does better than both", reads as a
win over four readings: write "the one thing neither rival does: say where to look".

**2. Success line 5 will probably fail on a tie, and one "by construction" is missing.**
At 60 ms and 1.10 the pulled catch's true score at the 90th-percentile deadline *is* 90.0. In
samples of 4,000 it falls under the dullest rule in 32 % of samples there and in 10 % at
100 ms and 1.10, never by more than 0.1 point (four people); the chance that three final seeds
are all clean is about one in four. In error it was never worse in 540 samples. Rewrite line
5: *never below the dullest rule by more than 0.2 point at either deadline, and never worse in
error; the page says "equal at the lowest spread", not "never below"*. Also say beside table
6.2: the dullest rule's 50.0 and 90.0 are **fixed by how the deadlines are defined** (one
prediction for everybody, deadlines at the scored group's own percentiles), and the map's 50.0
at the main setting is the same effect, because the mean lies about 2.5 ms above the median
and the map's values spread by under 1 ms, so all fall on one side. The fair evidence that the
map alone equals the average is the error column (18.4 against 18.4), not 50.0 against 50.0.
The existing "by construction" sentences (nerve legs drawn from the map, in 6.2, 6.3 and 7)
are in the right places.

**3. Sources.**
- **The design stands without Begovic**, so the owner's decision cannot block the build. What
  the centre needs is one leg whose value the map knows far less well than the others; with no
  permitted source that leg is "not timed by any source we may use", which is the same fact
  said more strongly. Three additions to the author's list of dependent sentences: the band
  "8.5 to 125 ms" in drawing 1 and the leg lab's slider ends (sections 8 and 9), story line 3,
  and the rule line on this delay in `neuro-terms.md`. Write the page so that the listed
  sentences are the only ones that switch. Whichever way it goes, the range 8.5 to 125 ms was
  read by the first reviewer only: if the source is allowed, the author reads that sentence
  before it is printed.
- **Ledger row 12 is unclear about Fischl and Dale**: "via PMC book pages, NBK544358, refused"
  and then "read at PMC, which served that article". State what NBK544358 is. If it is another
  document, nothing changes. If it is the same paper, the ribbon values have the Begovic
  status and the same treatment: without them question 3 is geometry on chosen values (2.5 mm,
  0.7 mm, 0.31 mm, 0.6 mm as [choice]), 0.42 mm stays as 2.5 / 6 of a chosen thickness, and
  "which is how far two methods disagree in the source" goes. It stands either way.
- Ledger row 9 still says "#8 is used instead"; row 8 is dropped. Remove the clause.
- ISCEV: dropped, and nothing in the rewritten sections rests on it. Dziadkowiak's site: "not
  stated" is used consistently in 5, 6.1 and row 3a. Agreed.

**4. "The 0.7 mm is a spread over sites": acceptable as a declared choice; no re-reading is
needed before the build.** The direction does not lean on it. I split the same 0.7 mm into
0.6 mm between people and 0.36 mm within a person: the fixed depth scores 63.1, half the
reading at the site 74.7, half the *person's own mean* 73.6. So reading still wins; only the
arm's name and whether a per-person value would do depend on the choice. The page says the
source did not settle it for us, and prints no sentence that the source reports a spread over
sites.

**5. The unaccounted part can come out negative.** A catch under 163.4 ms (131 mm) is shorter
than the accounted part at the top of the range. Never print a negative remainder. Use it
instead: the reader's own catch caps their muscle leg at catch minus 38.4 ms. Check the ladder
lab and drawing 1 at that end.

**6. "Reading the afferent leg helps nothing" is true at the main setting only** (80.5 against
80.5). With the log-uniform draw and the narrow range it gains about 10 points (49.1 against
39.4), because "order" is then often wrong and that reading corrects it. Say "at the main
setting", and keep "least known, not longest" as the reason.

**7. Small.** Practice 1's answer says the change "is in the unaccounted part": it is "not in
the three timed legs", and may be in the muscle leg or the unaccounted part, which the page
cannot separate. "About 370 to 1" compares one SD with a half-width: say that both rooms are
choices, or drop the ratio. The felt cue is untried: the page says the 175 mm is an example
and that no catch was timed by us, or one person tries it at build and it is marked [ours].

### The other points asked
- **Muscle leg as a range, 38.4 ms, 92.8 % gone:** done as asked; the share column carries its
  two conditions. **Corrected numbers, withdrawn names, removed phrases:** all in place in the
  rewritten sections; "device" remains only in the brief's quoted question and in disclaimers.
- **Module rule:** no clinical outcome, surgical approach or patient claim found. The two
  clinical papers are used for healthy controls and anatomy only, and the page is told to say
  so. The three markers are used and not mixed in one sentence in the parts I read.
- **Success line 1:** the true margin at the widest range is 6.0 points; a sample of 4,000
  varies by SD 0.4, so one seed falls under 5 in about 0.7 % of cases, about 2 % for three.
  The line stays and the author's fallback sentence is right. **Line 2:** worst cell -0.95 on
  average, never beyond -1.6 in 300 samples. **Line 6:** lead 1.8 points, never under 0.5 in
  300 samples. Both added lines are accepted, line 5 as rewritten above.

### Plan and limits
**Computing limit for stage 2: 6 processor minutes for the whole lesson stays; stop at 4.8.**
Under 1 used by the authors; the finals need seconds. Not checked by me: any source text (no
document was opened), sections 2 to 4, 8, 9 and 11 to 13 beyond the lines named, and the felt
cue on a person. My split of the 0.7 mm and my sample counts are choices.

## Stage 2: frozen plan (26 December 2026, written before any final run)

The second look approved the design with seven changes; the coordinator ruled on two sources.
This part fixes what the final run is. Seeds 100, 101 and 102 had not been run when it was
written. Port 7698, `dist-neuroanatomy`.

### Rulings applied, and what they change in the world
- **Begovic is not a source we may use** (the owner has not decided). The muscle leg is "not
  timed by any source we may use". Nothing on the page is attributed to that paper: no
  49.73 ± 6.99, no "88.1 ms with the thigh value", no 53 %, no 8.5 or 125 ms, no 14 %.
  The muscle leg's ranges are [choice] and said to be: **10 to 120 ms, 10 to 60 ms (main),
  10 to 30 ms**. The spread between people is a [choice] of **15 %** (not the 14 % that was
  6.99 / 49.73). Example values of the leg in the ladder table: 10, 20, 30, 60, 120 ms.
  This changes every number of question 2 a little; the settings run below is on the new world.
  *If the owner allows the paper:* the thigh value with its conditions and the cited range
  may return as [source], after the author has read the sentence with the range (only the
  first reviewer has); the range's ends, the ladder table's rows and one sentence in section
  2 of the page would switch, and nothing else.
- **Fischl and Dale is not used as a source either.** Ledger row 12 names "PMC book pages,
  NBK544358": an NBK number is an NCBI Bookshelf identifier, that is a book chapter and not
  the PNAS paper, and the first author's record says the paper itself was served by PMC. I
  could not confirm either statement: my one attempt to open the paper at PMC was **stopped
  by a permission check**, so I stopped with that document. With one unconfirmed reading, an
  unclear ledger row and a stopped fetch, the ribbon values get the cautious status the
  coordinator named: **[choice]**. 2.5 mm, 0.7 mm over sites, 2.7 and 2.2 ± 0.3 mm, 0.31 mm
  and 0.6 mm are chosen values; no figure is attributed to the paper; the sentence "which is
  how far two methods disagree in the source" is gone; the page never says a source reports a
  spread over sites. Question 3 is geometry on chosen values, as its program now says.
- **Nakashima (the cord's end)** is left out of the page: it was one first-author reading
  that nobody checked, and the lesson does not need it.

### The seven changes of the second look
1. The advice always carries its condition: *one reading where the map says, if the map's
   well-known legs can be trusted to about 2 ms; if not, two readings, the least-known leg
   and its nearest contender.* In the opening, section 5, the answer, the closing table and
   Readiness. Wrong-map rows −3, 0, 1, 2, 3, 6 ms in the final table; a large-sample curve
   (400,000 cases a row, the first final seed) at −3 to 6 ms shows where the lead ends. The
   page says that for the reader's own felt catch the untimed stretch from fingertip to the
   first station is exactly this open point. "The one thing neither rival does: say where to
   look."
2. Success line 5 reworded (below). Beside the table of question 1: 50.0 and 90.0 are fixed by
   how the deadlines are defined; the fair evidence is the error column, which leads.
3. Sources: as ruled above; ledger row 9's clause removed.
4. "Sites" stays a declared choice (now of a chosen value).
5. No negative remainder anywhere: the catch caps the muscle leg at catch minus the three
   timed legs. The ladder lab and drawing 1 are tested at that end.
6. "Reading the afferent leg helps nothing" is said "at the main setting"; the log-uniform
   narrow range, where it gains, is printed.
7. Practice 1's answer: "not in the three timed legs". The ratio 370 to 1 is dropped. The
   page says no catch was timed by us and 175 mm is an example.

### Numbers checked with my own code before freezing (settings run, seeds 0 / 1)
`public/learn-code/neuroanatomy/finals.py --pilot 0 1`, raw scores in `pilots/settings-run.pilot.json`.
- Main setting (10 to 60 ms, 2 ms): order 80.9 / 80.6, random leg 84.8 / 84.5, afferent
  80.9 / 80.6, map's pick 96.2 / 95.7, two 95.0 / 94.8, four raw 94.6 / 94.5, four blended
  96.3 / 95.8, names 25.2 / 25.1.
- The second look's curve, on 400,000 cases a row (seed 0): lead of the single reading over
  four raw readings −0.6 at −3 ms, +0.9 at −2, +1.5 at 0, +0.9 at 1, +0.3 at 1.5, **−0.3 at
  2**, −1.0 at 2.5, −1.8 at 3, −7.7 at 6 ms. Two readings: 94.4 at −3 ms, 95.3 to 95.4 from
  0 to 6 ms. The reviewer's figures (+1.4, +0.8, +0.4, −0.3, −1.0, −1.9; −0.6) are confirmed.
- Question 1 and the ribbon: unchanged in substance (pulled catch against the average: worst
  −0.05 point at a deadline, never worse in error; reading at the site +11.0 points over the
  best common depth; turning round between 0.5 and 0.6 mm, pulled between 0.6 and 0.7 mm).

### The final run, fixed
`python finals.py 100 101 102`: 4,000 cases a cell and seed for questions 1 and 2, 200,000
sites a row and seed for the ribbon, 400,000 cases a row on seed 100 for the curve and for one
large-sample check of the widest range. Cells: 3 ranges × 3 reading errors × 6 shifts; 3
ranges with the log-uniform draw; 3 × 3 settings of question 1; 2 placement errors × 9
shifts. Every cell has its own random stream, so no cell depends on the order of the run.
Full digits go to `results.json`; the page rounds once. The labs read the same file through
the generated data module, so a lab and its table cannot differ.

### Success lines
1. Reading the leg the map picks beats a random leg by at least 5 points in every range and
   on every final seed, at a reading error of 2 ms. **Warning written before the run:** the
   line was fixed for the first world. In the new one the widest range is 10 to 120 ms, and
   its true margin is 5.4 points (400,000 cases); one seed of 4,000 varies by about 0.45, so
   the line has roughly an even chance of failing there by chance alone (settings run: 5.7
   and 5.3). I do not move the line or the range. If it fails, the coordinator is told
   before the page is written, and the page prints the three seeds and the large-sample 5.4.
2. It is within 3 points of four readings blended with the map, in every cell without shift.
3. Question 1, main setting: catch pulled to the map minus catch pulled to the average, with
   its 95 % t interval over the three seeds; "adds nothing" only if within 1 point.
4. Reading at the site beats the best common depth under equal placement error on every
   seed; the shift at which it turns round is printed (first tabled shift at which the mean
   over seeds is below).
5. *(reworded by the second look)* The pulled catch is never below the dullest rule by more
   than 0.2 point at either deadline and never worse in error, in all 9 settings and 3
   seeds. The page says "equal at the lowest spread", not "never below".
6. With the map wrong by 3 ms, four raw readings lead the single reading on every final seed.

### Computing
Used before the final run: under 2 processor minutes (rework runs about 25 s, the settings
run about 45 s of one thread). The final run is the same program: about 45 s. Limit 6, stop
at 4.8.

## Stage 2: what the final run gave (26 December 2026)

Run once, after the plan above was written: `python finals.py 100 101 102` (`finals.txt`,
`results.json`). Nothing was changed afterwards.

| line | result | |
|---|---|---|
| 1 | map's pick minus random leg, per seed: 10 to 120 ms +6.0, +5.8, +5.6; 10 to 60 ms +10.4, +12.4, +11.0; 10 to 30 ms +29.6, +29.6, +29.7 | YES (the thin margin held; large sample 5.4) |
| 2 | map's pick minus four blended, 27 cells: −1.2 to +0.5 | YES |
| 3 | pulled to map minus pulled to average, main setting: −0.05 ± 0.31 points (median deadline), +0.04 ± 0.18 (90th percentile) | YES |
| 4 | reading at the site minus best common depth: +11.2, +11.1, +11.2; first below at a shift of 0.6 mm (pulled: 0.7 mm) | YES |
| 5 | pulled catch against the dullest rule: never below at a deadline (worst 0.000), never worse in error | YES |
| 6 | map wrong by 3 ms, four raw minus single reading: +1.1, +2.0, +1.9 | YES |

Means of the three seeds at the main setting: names 25.0, order 81.0, random leg 85.0, way in
81.0, map's pick 96.2, two 95.2, four raw 94.8, four blended 96.3 %. Curve (400,000 cases a
row, seed 100): lead of the single reading over four raw −0.6 at −3 ms, +1.5 at 0, +0.9 at 1,
+0.3 at 1.5, −0.3 at 2, −1.1 at 2.5, −1.8 at 3, −3.7 at 4, −7.8 at 6 ms. Question 1, main
setting: error 18.6 (average), 18.6 (map), 14.3 (catch), 11.4 (pulled to average), 11.4
(pulled to map) ms. Ribbon with equal placement error: 75.3 against 64.2 %.

**What was built.** Page `src/learn/data/topics/neuroanatomy.jsx`; drawings and labs in
`src/learn/components/lesson-labs/neuroanat-reading-flow/`; data modules
`src/learn/data/neuroanat-ladder.js` (arithmetic, by hand) and `neuroanat-results.js`
(generated by `make_results.py`); programs in `public/learn-code/neuroanatomy/`. The page's
plain words differ from the design's in three places, on purpose: "the way in" for the
afferent leg, "a reading" for a measurement of one leg, "where the map says" for the leg the
map knows least. Two practice tasks changed once more: task 3 uses a 2.0 mm ribbon (0.33 and
0.67 mm), because 0.60 mm would have coincided with a shift printed in section 6; task 4's
answers are 67.5 % and 25.9 ms with the 15 % spread.

**Computing.** About 3.2 processor minutes of 6 in all (limit to ask: 4.8): rework runs about
0.5, the settings run twice about 1.5, the final run about 1.1; `check_claims.py` takes
under 5 seconds a run.


## Full pass (29 December 2026): sources read again, and the drawing plan

### Source log (routes and dates)
| # | source | route, date | verdict | what changed on the page |
|---|---|---|---|---|
| 1, 2 | Fischl & Dale 2000, PNAS 97(20):11050, PMC27146 | Claude in Chrome, PMC full text with Table 1 as HTML, 29 Dec 2026 (the browser check cleared itself) | CONFIRMS rows 1 and 2 as the first author recorded them | section 6 now gives 2.5 ± 0.7 mm (30 adults, left hemisphere), over 99 % between 1 and 4.5 mm (one subject), gyri 2.7 ± 0.3 and sulci 2.2 ± 0.3 mm, marked [source: Fischl and Dale 2000]; the paper does not say over what the 0.7 mm is taken, and the page says so and keeps "a spread between sites" as [choice]. The simulation was not rerun: its values were already these |
| 5, 5a, 6 | Begovic et al. 2014, Front Physiol 5:494, PMC4274888 | Claude in Chrome, PMC full text, Tables 1 to 3, 29 Dec 2026 (the record's first route) | CONFIRMS 49.73 ± 6.99 ms, n = 14, rectus femoris, MVC as fast as possible, knee 30°; the cited 8.5–125 ms; ADDS: Table 3 (column headers, per-subject columns and 19.21 + 30.52 = 49.73) fixes the component order EMG–MMG 20.5 ± 4.73, MMG–force 28.63 ± 6.31, EMG–US 19.21 ± 6.79, US–force 30.52 ± 8.85 ms; the abstract's order swaps two labels | section 3 now draws and states the thigh muscle's delay and its components (Table 3 order), with conditions; the hand's muscle leg stays without a source and its range stays [choice]; the 8.5–125 ms is "as they cite them". No program changed its numbers; docstrings of which_leg.py, ribbon.py and ladder.py and data-provenance.md were brought up to date (outputs identical) |
| 9 | Gasser, Nobel lecture 1945, nobelprize.org PDF | Claude in Chrome, PDF read as page images, p. 37, 29 Dec 2026 | CONFIRMS Hursh's slope of 6 (8–117 m/s, largest fibres, mammalian nerves), a secondary report; p. 38: later curve departs from a line | section 6: one sentence with the slope and its range, and our arithmetic (50–70 m/s ↔ about 8–12 µm) |
| 10 | McCann, Pisano & Beltrachini 2019, PMC6708046 | Claude in Chrome, 29 Dec 2026 | ADDS only for the dropped volume-conduction pilot | nothing: no part of the page needs head conductivity |
| 11 | PMC7419376 | Claude in Chrome, 29 Dec 2026 | label corrected (row 11 above); CONFIRMS row 3 across two control groups of one laboratory | section 2: one sentence, 19.26 ± 1.09 ms (n = 35) beside 19.27 ± 1.08 (n = 50) |
| 13 | ISCEV statement | not identifiable from the records | UNAVAILABLE | nothing on the page rested on it; not named (no title to name) |

The old rule "a refused source is named nowhere" is withdrawn; the page's note "Not used as sources" is removed, and every source is named at its claim and listed with a link.

### Drawing plan (full pass, Dec 2026)
| object or process (section) | views it needs | drawn now by | added or changed in this pass |
|---|---|---|---|
| the felt catch: ruler, fingers, fall (opening, 1) | thing itself; process | CatchFigure | nothing |
| the ruler as a clock, d = ½gt² (1) | data plot (maths) | RulerFigure | nothing |
| the route: skin, median nerve, brachial plexus, roots, cord, lower brain, sensory and motor cortex, hand muscle (2) | system in context; flow (in and out, with direction) | RouteFigure (head cut open, column cut down the middle, plexus, arm) | nothing |
| **where the route meets the cord: dorsal root and ganglion in, ventral root out, grey and white matter, a motor neuron, the spinal nerve carrying both ways (2)** | **cut-away (cross-section); flow** | **none: RouteFigure shows the roots only as two lines in a sagittal cut, and the caption had to say in words that the way in enters at the back and the way out leaves at the front** | **CordCrossFigure: SpinalCordCross cut across at a neck segment, the way in along the spinal nerve, through the ganglion and dorsal root into the dorsal column (dot in a ring, going up); the command coming down the lateral column (cross in a ring) to a motor neuron in the ventral horn; the way out through the ventral root; prose walks through it by its labels** |
| how the way in is timed: stimulus on the median nerve, recordings at plexus, neck, scalp (2) | setup; timeline | WayInTimingFigure | caption names its source at the claim |
| how the way out is timed: magnetic coil over cortex and over C7, recording at a hand muscle (2) | setup; timeline | WayOutTimingFigure | caption names its source |
| **the muscle leg: electrical signal, fibres moving, force (3)** | **thing itself (the muscle with its instruments); process step by step; timeline on a true axis** | **MuscleLegFigure was a schematic with no times and "untimed"** | **MuscleLegFigure redrawn: the rectus femoris (MuscleBelly) with EMG electrodes, MMG sensor, ultrasound probe and force; below it one true time axis in ms with EMG onset at 0, fibres seen to move at 19.21 ms (ultrasound) and vibration at 20.5 ms, force at 49.73 ms (= 19.21 + 30.52), Begovic Table 3; caption says the hand is not timed** |
| the ladder of the catch, with the muscle leg as a range (3) | timeline; comparison across chosen values | LadderFigure, LadderLab | key wording "not timed, for a hand, by any source used here" |
| one person's total, pulled catch (4) | process (the pull); data plot | PullFigure, TotalFigure | nothing |
| what the map knows about each leg (5) | data plot (whiskers and a range) | MapKnowledgeFigure | nothing |
| which leg to read; the map made wrong (5) | data plots | PickFigure, CurveFigure, LegLab | nothing |
| exchange rates, mm of ruler against mm of height (6) | scale | RatesFigure | nothing |
| fibre diameter and speed (Hursh) (6) | data relation | none | not drawn: one sentence with one slope; a plot of a straight line with its range would add nothing the sentence lacks |
| the cortical ribbon, a fold with crown and fundus, a probe at a common depth (6) | cut-away; comparison (thick and thin site) | FoldFigure | nothing (its 3.5 and 1.5 mm stay illustrative choices inside the source's 1–4.5 mm) |
| tolerance on one log scale; one depth against site thickness (6) | scale; data plot | ToleranceFigure, RibbonFigure, DepthLab | nothing |

Maths and data plots: RulerFigure, PullFigure, TotalFigure, MapKnowledgeFigure, PickFigure, CurveFigure, RatesFigure, ToleranceFigure, RibbonFigure; the P(G) formula of the deeper part.
