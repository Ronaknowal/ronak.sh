# N19 research and design (stage 1)

Topic id: `neural-population-coding-tuning-curves`
Catalogue title: **Neural Population Coding & Tuning Curves**
Module `computational-neuroscience`, section "Neural Coding, Dynamics & Signal Analysis", position 19 in
reader order (after *Spike Trains, Local Field Potentials & Neural Population Activity*, N18, written in
parallel; before *Internally Generated States & Neural Correlates of Behavior*, N20). Catalogue
prerequisites: *Spike Trains, Local Field Potentials & Neural Population Activity*; *Probability
Distributions & Bayes' Theorem*. Short name proposed `population-coding`, drawing classes `pop-*`, port
7735, dist folder `dist-population-coding`.

Curriculum entry (`src/learn/data/curriculum/neural-expansion.js`, line 925): outcomes "Interpret a
tuning curve as a conditional response summary" and "Explain how noise and population structure affect
a simple decoder"; sequence "one neuron's responses across movement directions → tuning curve from
repeated trials → population response → toy direction estimate → vary noise, coverage and correlations
→ connect coding assumptions to information and bias"; visual question **"Can several unreliable neurons
support a reliable estimate?"**; lab "change population size, tuning coverage and shared noise"; practice
"Predict which of two synthetic populations decodes better ... using coverage and noise structure rather
than neuron count alone"; misconceptions "A preferred stimulus does not mean a neuron responds only to
that stimulus" and "Independent-noise assumptions may fail in real populations"; review focus "State
tuning-model and noise assumptions; distinguish empirical coding from the brain's actual readout
mechanism". This design keeps all of them. The lab will not "reveal" decoder error after a commitment
(the skill forbids prediction gates): the error is shown live.

Owns (brief, wave three): tuning curves, population vectors, decoding a stimulus from many noisy
neurons, Fisher information at an intuitive level, noise correlations. Leaves: spike statistics (N18),
information measures (row 26, *Neural Information Measures and Communication Metrics*), decoding
pipelines (later rows: *Neural Encoding Models: GLMs...*, *Movement, Speech & Sensory-State Decoding*).

Pilots: `pilots/ring.py` (the model and readouts), `pilots/pilot1.py`, `pilots/pilot2.py`, outputs
`pilot1.out`, `pilot2.out`. Seeds 11, 12, 21, 22 and 111, 112 (the uneven-ring sub-seeds). Processor time
15 s in all (9.5 + 5.1 s, read inside the programs). Peak memory well under 400 MB (largest array
4,000 × 1,024 counts).

N18's research.md did not exist when this design was written (checked twice, 27 Dec). Section 11 lists
what this page assumes N18 teaches; the assumptions are to be checked against N18's design before
building, and the design changes if N18 differs.

---

## 1. The reader's question, and the answer in plain words

**Question.** One cell in motor cortex fires a few more spikes when an arm reaches one way than
another, and on any single reach its count wobbles by about as much as the difference. Can a
reader of many such unreliable cells say where the arm went, and how well? The same question in the
page's world: a lantern stands somewhere around a field; a ring of cheap light meters on a pole each
counts clicks for a quarter of a second, more when the lantern is in front of it. Can a keeper read the
lantern's direction from the counts, to within how many degrees, and what decides it: the number of
meters, how they are spread around the ring, how wide each one looks, or noise they share?

**Answer, in plain words (pilot numbers, to be replaced by finals; every number [ours, pilot]).**

1. **Yes, and the error shrinks like one over the square root of the number of meters, while the
   noise in each is independent and the window and the set of tuning curves stay fixed.** With broad
   tuning, a quarter-second window and an even ring, the likelihood readout's error fell from 16.2°
   (8 meters) to 3.7° (128): one quarter at 16 times as many, as 1/√N says, and, for the likelihood
   readout at these counts (window 0.25 s), within 2 % of the Fisher-information bound from 16 meters up.
   The plain **vector sum** (each meter votes for its facing direction with its count) did as well as the
   likelihood readout (within 0.1°) **on an even ring of meters with the same tuning shape and peak
   rate, under independent noise**. With unequal peak rates (lognormal, SD of log 0.5) it was 1.2 to 2.2
   times worse (pilot 3); dividing each count by its meter's own peak repaired most of that. **The
   brightest meter** (the hand rule) was 2.6 to 6 times worse (27.8° at 16 meters, 22.2° at 128).
2. **Spread matters more than count once the ring is uneven.** With 32 meters bunched towards one side
   (density 1 + 0.8 cos), the vector sum was pulled towards the bunch by up to 62° (RMS 52.8°), while the
   likelihood readout stayed unbiased (RMS 7.6°). The simplest repair, dividing each vote by how crowded
   its part of the ring is, brought the vector sum back to 9.6°; the fitted line (least squares on past
   trials) to 8.0°.
3. **The most active meter is not the most useful one for small turns.** One meter's Fisher information
   is zero at its preferred direction and largest about 64° off it (broad tuning; 37° and 19° for
   narrower meters) [ours, exact]: where its count changes fastest for a small turn. Fisher information
   predicts how small a turn the keeper can tell apart: d′ = turn × √J, checked at 2°, 5° and 10°
   (simulated 0.27, 0.67, 1.35 against 0.27, 0.67, 1.35).
4. **Fisher information is a promise about small errors only.** At a 0.05 s window with 16 meters, the
   bound kept falling as the meters were made narrower (23.5° → 6.4°) while the real error rose again
   past a moderate width (best 18° at ν = 4; 62.5° at ν = 64, with 28 % of readings more than 45° off):
   narrow meters with few clicks leave gaps where no meter sees the lantern. At a 0.25 s window and 64
   meters, bound and error agreed at every width.
5. **Shared noise decides the limit, and its size in correlation is not what matters.** Mist, which dims
   every meter together, gave a mean pairwise correlation of 0.29 and cost the likelihood readout almost
   nothing on an even ring (2.78° against 2.59° at 256 meters). A sway of the pole by 3°, which turns the
   lantern's direction for every meter at once, gave a mean correlation of 0.000 (mean absolute 0.015, at
   most 0.095) and set a floor no readout passes: 3.3° at 1,024 meters, where independent noise alone
   gave 1.3°. Analysing shuffled trials, the usual way of "removing" correlations, hid the floor
   (1.33° shuffled against 3.36° real).

What the engineer does differently after reading: report a tuning curve with its trial-to-trial spread
and the window; choose a readout by the coverage and the gains of the recorded cells (a vector sum only
for an even, broadly tuned set of similar peak rates, otherwise a likelihood or fitted readout, or at
least reweight by crowding and divide by each cell's own peak); expect
error to fall as 1/√N only while noise is independent, and test for a floor by plotting decoding
error against the number of cells, not by the size of pairwise correlations or by shuffling; quote a
Fisher-information bound only together with a decoder's actual error; and never read a decoder's
accuracy as how well the animal knows the stimulus (the brain's readout is not measured by it).

Simple rivals, named unsoftened wherever the page concludes: **the brightest meter** (the hand rule:
the facing direction of the meter with most clicks), **the vector sum** (the counted rule: Georgopoulos's
population vector), **the fitted line** (fitted rival in N1's sense: least squares from counts to the
direction's cosine and sine on past trials), and **the fixed guess** (no model: always the same
direction; mean error 90°, RMS 103.9° by construction). In our pilots the vector sum ties the likelihood
readout on an even ring and loses badly on an uneven one unless reweighted; the fitted line is within
about 6 % of the likelihood readout everywhere except under mist at 256 meters (3.7° against 2.8°).

---

## 2. The world: the lantern and the ring of light meters

A pole stands in a field at night. Around its top, N small light meters face outwards, evenly spread
or not. Each meter counts the clicks of its light cell in a window (a quarter of a second unless
said). A walker holds a lantern somewhere around the field at direction ξ; the keeper sees only the
counts. A meter clicks more when the lantern is in front of it and still clicks a little when it is
behind (a glow from the sky). Clicks of light cells come at random times: Poisson counts given the rate.
Three things can go wrong:

| what | effect | in tissue |
|---|---|---|
| **each meter's own clicks** | independent Poisson spread around the meter's rate | each cell's own variability |
| **mist** | one shared factor dims or brightens every meter on a trial | a shared gain (arousal, attention: N20) |
| **the pole sways** | every meter sees the lantern turned by the same small angle | noise upstream of the population: a shift that looks exactly like a change of stimulus |

The lantern is **the stimulus**, a meter is **a cell**, its facing direction is the **preferred
direction**, a click count in a window is a **spike count in a bin** (N18), and the keeper is **a
decoder**: an analyst, not the brain. All numbers in the world are [choice]: rate R_i(ξ) = R_0 + R_max
exp(ν(cos(ξ − ξ_i) − 1)) clicks/s with R_0 = 2, R_max = 40, ν = 1 (broad, cosine-like) unless varied;
window Δt = 0.25 s (peak 10.5 clicks); mist: gain lognormal, SD of its log 0.3, mean 1; sway SD 3°.
**Nothing on the page is a claim about real light meters**; the meters are a stand-in for cells and are
said to be one, once, near the top. The smooth bump is chosen because cells' tuning is smooth; real
flat light cells follow a cosine law, which the page does not use.

Checked against neuro-terms.md "Worlds taken" (all thirteen, waves one and two) and the repository:
no lantern world ("lantern" appears only as a restaurant name in `dialogue-systems.jsx` and a picture in
`text-to-image-systems.jsx`), "light meter" only in one practice of
`algebra-functions-exponentials-logarithms.jsx`, no pole, sway or mist world. No water (brook, lock,
tank), no clock (N8), no ruler, no microphone. Entered in neuro-terms.md with this design.

---

## 3. Biology first, then the question

The page opens with the biology the curriculum asks for: **one neuron's responses across movement
directions.** Georgopoulos and colleagues recorded single cells in monkey motor cortex while the arm
moved in eight directions, 45° apart; a cell fired most for one direction and less for others, broadly.
We could not read the 1982 paper (PMC bot check, 27 Dec; not retried elsewhere) and print **no** count of
cells or share of tuned cells. What we print comes from the authors' 2013 review [source: Mahan &
Georgopoulos 2013, read in full text]: tuning "is broad and is readily captured by a cosine tuning
function"; the eight directions "every 45°"; the population vector is "the vectorial average of
preferred directions weighted by the change in cell activity", "a population signal that predicts
accurately the direction of an upcoming reaching movement". The same review warns that the cosine shape
may partly reflect the use of only eight directions: printed beside the word cosine.

Then the engineering question: a decoder for a reaching prosthesis, or an analyst asking how much a
recorded area "knows", has to turn many such counts into one direction. What decides how well it can?

---

## 4. The story, section by section (with the bridge and the need)

1. **One cell, many trials: a tuning curve.** Draw the meter's counts on 40 trials at each of 8
   directions as dots, and their means as the curve: a tuning curve is the **mean count given the
   stimulus**, E[K | ξ], with its spread beside it. Poisson: variance equals the mean (link N18 for the
   Fano factor; the probability lesson, section 7, for the Poisson count). The misconception answered
   here: the preferred direction is where the mean is highest, and the meter answers over half the
   ring. Need: the object everything else uses. Bridge: "one meter's count at one trial could have come
   from two directions, one on each side of its peak. A second meter facing elsewhere breaks the tie."
2. **Many meters: the population response.** One trial's counts plotted against facing direction: a
   noisy hill whose top sits near the lantern. Drawing 1 (the ring, the lantern, counts as bars) and
   drawing 3 (the hill). Need: the thing a decoder reads. Bridge: "how to turn a hill into an angle?"
3. **Three plain readouts, then the likelihood.** The brightest meter (hand rule); the vector sum
   (Georgopoulos, counted rule); the fitted line (least squares on past trials; link *Linear & Logistic
   Regression*). Then Bayes' rule over directions: with Poisson counts and known tuning curves,
   log p(ξ | K) = Σ K_i log R_i(ξ) − Δt Σ R_i(ξ) + const (derivation 6.2); its peak is the
   likelihood readout (link *Maximum Likelihood & MAP Estimation*; with a flat prior the posterior peak
   is the same point), the curve drawn under the hill. Lab A here. Need: a readout that uses everything the
   model knows. Bridge: "which one should the keeper trust, and how good can any of them be?"
4. **How the error falls with the number of meters (experiment E1).** Error against N on log-log
   axes: the brightest meter stalls at about half the spacing plus noise; the other three fall as
   1/√N and lie on top of each other on an even ring. Derivation 6.3 says why the vector sum is nearly
   as good there. The fixed guess as the ceiling line. Need: "several unreliable neurons support a
   reliable estimate", with its first condition (independent noise). Bridge: "every meter so far
   faced a different, evenly spaced way. Real recordings are not so kind."
5. **Coverage: an uneven ring (experiment E2).** Meters bunched to one side: the vector sum drifts to
   the bunch (drawing 6: bias arrows around the ring), the likelihood readout does not; reweighting by
   crowding repairs most of it (derivation 6.4). The practice item "which of two populations decodes
   better" is built on this and on section 7. Bridge: "the likelihood readout seems to be the best we
   can do. Is there a number that says how good the best can be?"
6. **Fisher information: how much one meter tells about a small turn.** For one meter,
   J_i(ξ) = Δt R_i′(ξ)² / R_i(ξ) (derivation 6.5): slope squared over variance. Drawing 4: the tuning curve
   with its information curve beneath, zero at the peak and highest on the flanks. Meters add: J = Σ J_i
   (independent noise). Two readings of J: the smallest RMS error an unbiased readout can reach,
   1/√J (Cramér-Rao, named with its conditions; link the MLE lesson's section 6 and the IRT lesson, where
   the same formula picks test items), and the d′ for telling ξ from ξ + Δ: Δ√J (derivation 6.6; link
   *Psychophysics and Signal Detection*, where d′ is taught). Need: a number for "how good can it be"
   that comes from the tuning curves, not from trying readouts. At first use the body says: 1/√J bounds
   the error of an **unbiased** readout, and the likelihood readout meets it only as counts grow (6.6a).
   Bridge: "a bound is a promise about small
   errors. What happens when the keeper has only a few clicks?"
7. **Where Fisher information stops: width and window (experiment E3).** Narrower meters (a hood)
   raise J; with few clicks they leave gaps and the readout makes large errors the bound never counts.
   The plain rule the page gives: trust 1/√J only where the readout's share of errors over 45° is near
   zero, and check it by simulation. **Where the description stops**, with the numbers. Bridge:
   "every meter's clicks so far were its own. Now let the meters share something."
8. **Shared noise: mist and sway (experiment E4).** Drawing 7 (the canonical picture): two meters'
   counts on repeated trials at one direction, as clouds: round (own), stretched along the diagonal
   (mist), stretched along the direction the pair moves when the lantern turns (sway). Only the last
   hides the signal, because it looks exactly like a turn (derivation 6.7: noise along R′ caps J at
   1/σ_sway²). Drawing 8: error against N with the sway floor. The pairwise correlations printed beside
   it (mist 0.29, sway 0.015 in absolute value) and the shuffled analysis that hides the floor. Lab B here.
   Biology: a real measurement of this kind, mouse V1, read and quoted with its conditions (section 9).
   Need: the second condition for 1/√N, and the right test for it. Bridge: "mist did no harm here only
   because the ring was even."
9. **Mist on an uneven ring (experiment E5).** The likelihood readout told gain 1 loses (16° against
   7.5°); one that also fits the shared gain recovers most of it. Lesson: a readout must model the
   shared factor that the code does not cancel by symmetry. Forward link to N20 (states such as arousal
   as shared gain). Bridge: "everything so far is the keeper's skill. What does it say about the cells, and
   about the brain?"
10. **What a decoder's accuracy does and does not show.** Written from the page's own evidence (design
    review round 17, change 3): the same counts gave 52.8° with the vector sum and 7.6° with the
    likelihood readout (E2), and 16.1° against 8.9° depending on whether the readout models the shared
    gain (E5); accuracy is a property of the counts **and** the readout together. Azeredo da Silveira &
    Rieke: Fisher information gives "only a lower bound on the coding resolution, which may or may not
    be tight". So decoding shows what is *available* in the recorded counts under the analyst's model
    (at least the accuracy achieved); it does not show which cells, which readout, or what accuracy the
    animal uses. "Never read a decoder's accuracy as how well the animal knows the stimulus" stays; no
    claim is made about what the brain does read. Eight-direction designs and the cosine; trials are not
    animals (link N13).
11. **Answer, closing table, Readiness.** The question and numbers of section 1 come back answered; the
    simple rivals named in each.

Deeper (skippable, marked, after the core): 6.3 why the vector sum is good on an even ring; 6.4 the
crowding weights; 6.7 the Sherman–Morrison step; the posterior mean against the posterior peak. The
plain answer stands outside every Deeper part; a term a skipper meets later (J, d′, floor) is explained
again where met.

---

## 5. Overlaps

| idea | taught where | reminded here | new here |
|---|---|---|---|
| Poisson count, its mean and variance | *Probability Distributions & Bayes' Theorem* (section 7) | one sentence, link | counts of many cells at once |
| spike counts in bins, Fano factor, Poisson and its failures, rates | **N18** (being written now) | the bin is the window; linked | a count conditioned on a stimulus |
| Bayes' rule, prior and posterior | *Probability Distributions & Bayes' Theorem* (section 2, 8) | used to build the posterior over directions | the posterior over a circle from many cells |
| likelihood, MLE, MAP, Fisher information as curvature, plug-in SE | *Maximum Likelihood & MAP Estimation* (sections 1–6; section 6 has Fisher information n/[p(1−p)]) | named, linked; that lesson's caution ("expected information, observed curvature and finite-sample coverage are not interchangeable") is cited and then **shown** in section 7 | Fisher information of a tuning curve, its flank peak, its sum over cells |
| item information, Cramér-Rao, "the most informative item is the one at 50 %" | *Item Response Theory (IRT)* | one sentence: a cell is an item, the stimulus is the ability | the same geometry with Poisson counts; the flank peak |
| d′, two spreads, discrimination | *Psychophysics and Signal Detection for Neural Engineering* (N14) | d′ named and linked | d′ = Δ√J from a population |
| least squares, ridge | *Linear & Logistic Regression* | the fitted line uses it; linked | - |
| the experimental unit, trials are not animals | **N13** | one sentence | - |
| noise in one recording (the hash), a unit as a hypothesis | **N3** | "cell" on this page means a sorted, well-isolated unit in a real study (N3's caution) | - |
| N3's dial test bench (tuning used as a bench) | **N3**, section 7, which links here as the owner | linked back | the idea itself |
| arousal and movement as shared signals | **N20** (parallel) | forward link only | mist as shared gain, at the level of a decoder |
| PCA, manifolds of population activity | the PCA lesson, **N21** | forward link only | - |
| mutual information of a code | row 26 | forward link: J is a local, linear-noise quantity; information measures are row 26's | - |
| encoding models (GLM) and production decoders | later rows | forward links | - |

---

## 6. Derivations, with conditions

Notation: ξ lantern direction (rad on paper, degrees in text), ξ_i facing direction of meter i, R_i(ξ)
rate (clicks/s), Δt window (s), K_i clicks (count), N meters, J Fisher information (rad⁻²).

6.1 **Tuning curve as a conditional mean.** E[K_i | ξ] = Δt R_i(ξ); Var[K_i | ξ] = Δt R_i(ξ) (Poisson).
Estimated from repeats: mean of counts at each direction; its standard error √(mean/repeats).

6.2 **The posterior over directions.** Independent Poisson given ξ: p(K | ξ) = Π (ΔtR_i)^{K_i} e^{−ΔtR_i}/K_i!.
With a flat prior, log p(ξ | K) = Σ K_i log R_i(ξ) − Δt Σ R_i(ξ) + const. On an even ring with many
meters, Σ R_i(ξ) does not depend on ξ, so the readout is the template match Σ K_i log R_i(ξ).
Conditions: tuning known, independence, no shared gain.

6.3 **Why the vector sum is nearly the likelihood readout on an even ring** (Deeper). With
log R_i(ξ) = log(R_0 + R_max e^{ν(cos−1)}); for R_0 = 0, log R_i = const + ν cos(ξ − ξ_i), and
Σ K_i ν cos(ξ − ξ_i) = ν Re[e^{−iξ} Σ K_i e^{iξ_i}] is largest at the angle of Σ K_i e^{iξ_i}: **exactly
the vector sum.** With a baseline the two differ a little (pilot: within 0.1° RMS). Condition: an even
ring (Σ R_i constant) and von Mises tuning with no baseline; otherwise only approximately.

6.4 **The vector sum is biased on an uneven ring.** Its expectation is Σ ΔtR_i(ξ) e^{iξ_i}; with facing
directions of density ρ(φ) this tends to N ∫ ρ(φ) ΔtR(ξ − φ) e^{iφ} dφ, a direction pulled towards where
ρ is large unless ρ is flat. Dividing each vote by ρ(ξ_i) restores the flat integral (the crowding
weights). With baseline subtracted the remaining bias comes from noise only. Pilot: 52.8° → 9.6°.

6.5 **One meter's Fisher information.** For a Poisson count with mean λ(ξ) = ΔtR(ξ),
J(ξ) = λ′²/λ = Δt R′(ξ)²/R(ξ). Zero where R′ = 0 (the peak and the trough); largest on the flank. For
R_0 = 2, R_max = 40, ν = 1 the peak is at 64.1° off the preferred direction (ν = 4: 37.0°; ν = 16:
19.1°) [ours, exact, grid of 0.1°]. Independent meters: J = Σ J_i.

6.6 **Two uses of J, with conditions.** (a) Cramér-Rao: an unbiased readout has variance ≥ 1/J; the
likelihood readout reaches it as counts grow (asymptotically); on a circle with large errors the
statement fails (section 7). Named, not proved; the MLE lesson's section 6 gives the one-parameter case.
(b) Discrimination: the log-likelihood-ratio readout between ξ and ξ + Δ has d′ ≈ Δ√J for small Δ.
To first order its weights are w_i = Δ R_i′/R_i; the difference of its means between the two
directions is Σ w_i ΔtR_i′Δ = Δ²J, and its variance is Σ w_i² ΔtR_i = Δ²J, so d′ = Δ²J/√(Δ²J) = Δ√J. Pilot check: 0.265/0.292 vs 0.269
(2°), 0.666/0.680 vs 0.674 (5°), 1.347/1.346 vs 1.347 (10°), N = 32.

6.7 **Noise along the signal caps information** (Deeper for the algebra, core for the statement).
A sway ζ ~ N(0, σ²) adds to every meter K_i ≈ K_i(ξ) + λ_i′ζ: covariance Σ = Σ_0 + σ² λ′λ′ᵀ. Linear
Fisher information J = λ′ᵀΣ⁻¹λ′; by Sherman–Morrison, 1/J = 1/J_0 + σ². So J ≤ 1/σ² for every N and RMS
≥ σ = 3°; pilot RMS² ≈ (independent RMS)² + 3²: at 256, √(2.63² + 3²) = 3.99 against 3.98 measured.
This is the form Moreno-Bote et al. 2014 call "differential correlations" [source: as quoted by
Kafashan et al. 2020; the 2014 paper itself bot-checked]. Pairwise correlation under sway:
σ² λ_i′λ_j′/√(var_i var_j): positive for two meters on the same flank, negative for opposite flanks,
mean over pairs near zero. Mist: covariance adds σ_g² λλᵀ, along λ (the mean pattern), which on an
even ring is perpendicular to λ′ on average (Σ λ_iλ_i′ = ½ d/dξ Σ λ_i² = 0), so it costs little;
on an uneven ring it is not perpendicular and costs (section 9 of the story, E5).

6.8 **The fixed guess.** For a uniform lantern, |error| is uniform on [0°, 180°]: mean 90°, RMS 180/√3 =
103.9°.

---

## 7. Experiment plan, fixed beforehand

Final seeds **1900–1909** (row 19 × 100 + run), nothing else; pilots and tuning used 11, 12, 21, 22,
111, 112. No setting is chosen on the finals. Every cell: 20,000 test trials per seed, lantern
direction uniform; the fitted line gets 2,000 past trials from the same world (and, in E1 only, also
200, so that its cost in past data is visible), ridge chosen on a 25 % validation split of the past
trials from the list 10⁻³ … 10⁴ (×10); **its chosen ridge is printed for every cell, and if any cell
picks an end of the list the list is widened for every cell before the finals are read.** Printed for
each arm: RMS error (degrees), median, share of errors over 45°, and the 95 % t interval over the ten
seeds; digits must agree between seed halves (1900–1904 against 1905–1909) to the printed place.
Ties in "the brightest meter" are broken at random among the tied meters (stated on the page; also
scored with "lowest facing direction wins" as a side row so the rule is visible).

**E1. Count.** Even ring, ν = 1, Δt = 0.25 s, own noise only; N = 4, 8, 16, 32, 64, 128, 256. Arms:
fixed guess, brightest meter, vector sum, likelihood readout, posterior mean, fitted line (2,000 and 200
past trials), and the bound 1/√J (averaged over directions, J averaged then inverted).
- L1: likelihood RMS within 5 % of 1/√J at every N ≥ 16.
- L2: vector sum RMS within 3 % of the likelihood readout at every N (even ring, same tuning shape and
  peak rate, independent noise). If it fails at N = 4 only, the sentence is printed "from 8 meters" and
  the failure at 4 is printed.
- **E1h/E2h, unequal peak rates (added at design review, round 17).** R_max,i = 40 × lognormal (SD of
  log 0.5, mean 1) drawn once per world; even ring, ν = 1, Δt = 0.25 s, own noise; N = 32 and 128; one
  world per final seed (ten worlds). Arms: vector sum; vector sum on counts divided by each meter's own
  peak (R_max,i Δt); likelihood readout told each meter's curve; fitted line. Printed per world and as
  median over worlds, plus the vector sum's largest |bias| over eight direction bins.
  - L15: median over the ten worlds of (vector sum RMS ÷ likelihood RMS) at least 1.2 at N = 128 and at
    least 1.4 at N = 32; the share of worlds below 1.2 is printed beside it (pilot: 1 of 6 at N = 128).
  - L16: median of (own-peak vector sum ÷ likelihood) at most 1.3 at both N (pilot 1.12–1.22).
- L3: brightest meter RMS at least twice the likelihood readout at every N ≥ 16.
- L4: likelihood RMS at 256 over RMS at 16 between 0.23 and 0.27 (1/√16 = 0.25).

**E2. Coverage.** N = 32, unevenness 0, 0.4, 0.8 (density ∝ 1 + u cos φ, facings at even quantiles);
lantern at 8 fixed directions (−135° … 180°) × 2,500 trials and uniformly; arms: vector sum, vector sum
with crowding weights, likelihood readout, fitted line, brightest meter. Signed circular bias per
direction.
- L5: at u = 0.8 the vector sum's |bias| at −135° and +135° exceeds 30°; the likelihood readout's |bias|
  is under 1° at every direction (each ±interval inside 1.5°).
- L6: at u = 0.8 the crowding-weighted vector sum's RMS is at most 1.5 × the likelihood readout's.

**E3. Width and window.** N = 16 and 64; Δt = 0.05 and 0.25 s; ν = 0.5, 1, 2, 4, 8, 16, 32, 64; likelihood
readout only (with its tuning known), against 1/√J and share over 45°.
- L7: at N = 16, Δt = 0.05 s the width with the lowest RMS has ν ≤ 8, while 1/√J is lowest at ν = 64;
  at ν = 32 RMS exceeds 3 × 1/√J.
- L8: at N = 64, Δt = 0.25 s, RMS within 10 % of 1/√J at every ν.
(The bound falls with ν at every listed width by derivation 6.5; that it reaches the list's end is not a
search result and needs no widening.)

**E4. Shared noise.** Even ring, ν = 1, Δt = 0.25 s; N = 16, 64, 256, 1024; noise own, mist (σ of log
gain 0.3), sway (σ 3°); arms: vector sum, likelihood readout, fitted line, and two **limits** (they read
the generator): the likelihood readout told the trial's sway, and told the trial's gain. Also at
ξ = 0°, 3,000 repeats: mean pairwise correlation, mean |correlation|, largest correlation, and the
likelihood readout's RMS on real and on **shuffled** trials (each meter's counts permuted across the
repeats).
- L9: sway, N = 1024: likelihood RMS ≥ 2.9° while own-noise RMS ≤ 1.5° at the same N; sway mean
  |correlation| < 0.03.
- L10: mist, N = 256, even ring: mean correlation > 0.2 and likelihood RMS within 10 % of own noise.
- L11: sway, N = 1024: shuffled RMS less than 0.5 × real RMS.
- L12 (control): own noise, mean |correlation| below 0.01 and shuffled within 5 % of real.

**E5. Mist on an uneven ring.** N = 32, u = 0.8, own and mist; arms: likelihood readout (gain 1),
likelihood readout fitting the gain (profile over G for each candidate direction), vector sum with
crowding weights, fitted line.
- L13: under mist the gain-1 readout's RMS is at least 1.5 × the gain-fitting readout's, and the
  gain-fitting readout is within 25 % of the own-noise likelihood readout. The cost of fitting the gain
  when there is no mist is printed (pilot 8.3° against 7.5°).

**E6. d′ check.** N = 32, turns of 1°, 2°, 5°, 10°, 20°; simulated d′ of the log-likelihood-ratio readout
against Δ√J, 20,000 trials each. L14: within 5 % for turns ≤ 10° (the page prints where it parts at 20°).

**Runs and budget.** Pilot cost per full set about 10 s; finals about 10 × 3 min ≈ 4–6 processor
minutes, one call per seed, each saving `runs/seed_19xx.json`. Limit asked: 15 processor minutes, ask at
12; cut first: N = 1024 in E4 at seeds 1905–1909.

**What could come out otherwise** (each printed as failed if it fails): L1 at N = 16 (pilot 2 %, edge
of the 5 %); L2 could fail at N = 4 where the baseline matters (then the sentence says "from 8 meters");
L7's best width may move to ν = 2 or 4 at other seeds (stated as a range); L10 depends on the even ring,
which E5 tests; the fitted line could catch the likelihood readout under mist with more past trials (the
page then says how many).

---

## 8. Pilot numbers (seeds 11–22; not for the page)

**E1** (pilot1.out, seed 11; seed 12 within 0.5°): RMS in degrees.

| N | brightest | vector sum | likelihood | fitted line | 1/√J |
|---|---|---|---|---|---|
| 8 | 31.9 | 16.19 | 16.18 | 16.20 | 14.85 |
| 16 | 27.8 | 10.74 | 10.72 | 10.77 | 10.50 |
| 32 | 25.1 | 7.57 | 7.56 | 7.60 | 7.42 |
| 64 | 23.6 | 5.32 | 5.31 | 5.35 | 5.25 |
| 128 | 22.2 | 3.74 | 3.74 | 3.78 | 3.71 |

**E2** (pilot1, u = 0.8, N = 32): vector sum bias +62.4, +38.6, +18.4, 0.0, −18.6, −38.6, −62.3, +5.0
at −135 … 180°, RMS 52.8; likelihood |bias| ≤ 0.2, RMS 7.6; fitted line ≤ 3.1, RMS 8.0; brightest ≤ 14.8,
RMS 28.5; even ring vector sum |bias| ≤ 0.4. Pilot2: crowding weights 7.9 (u = 0.4) and 9.6 (u = 0.8)
against likelihood 7.5 and 7.6; plain vector sum 19.2 and 50.6.

**E3** (pilot1, likelihood RMS / share > 45° / 1/√J): N 16, Δt 0.05: ν 0.5 47.0/.265/37.6; 1 27.8/.090/23.5;
2 19.7/.028/16.9; 4 18.2/.016/13.4; 8 24.8/.038/11.0; 16 36.1/.086/9.2; 32 49.4/.168/7.7; 64 62.5/.277/6.4.
N 64, Δt 0.25: within 2 % of 1/√J from ν 1 to 64 (ν 0.5: 8.5 against 8.4). N 16, Δt 0.25: agrees to ν 16,
parts at 32 (6.2 vs 3.4) and 64 (16.6 vs 2.9). N 64, Δt 0.05 parts from ν 16.

**E4** (pilot1 and pilot2): own 2.59 (256); mist 2.78 (256), mean correlation +0.29; sway 3.94 (256),
3.29/3.32 (1024), told the sway 2.63 and 1.30/1.34; sway mean correlation 0.000, mean |corr| 0.015,
largest 0.058 (64), 0.080 (256), 0.095 (1024); shuffled at 0°: 1.33 against 3.36 (1024), 2.59 against
3.98 (256). Fitted line under mist at 256: 3.65 against own 2.64.

**E5** (pilot2, u = 0.8): own: likelihood gain 1 7.52, gain fitted 8.27; mist: 16.1/16.9 against 8.9/8.7;
vector sum (unweighted) about 50 in both.

**E6** (pilot2): above, within 2 % except one seed at 2° (0.292 vs 0.269, sampling noise at d′ 0.27).

**Honest-effect check (launch rule).** Every planned claim exceeds its noise by far: 1/√N slope and bound
agreement (seed-to-seed 0.5°); vector-sum bias 62° vs likelihood 0.2°; E3 gap 49° vs 8° at ν = 32;
sway floor 3.3° vs 1.3° with intervals of about ±0.05°; shuffle 1.3 vs 3.4; mist cost 16 vs 9. The
weakest is L1 at N = 16 (2 % against a 5 % line).

---

## 9. Drawings

1. **The ring** (section 2): pole seen from above, N meters as short ticks facing out, the lantern at
   ξ, each meter's count as a bar along its facing direction. Labels outside the ring, none on a bar.
2. **One meter, many trials** (section 1): direction on x (8 directions), counts as jittered dots
   (40 trials each), the mean curve and ±1 SD band; preferred direction marked; "still answers here"
   arrow at 90° off.
3. **One trial's hill and its posterior** (section 3): counts against facing direction (bars), and
   beneath on the same x-axis the log posterior over ξ with its peak, the vector-sum angle and the
   brightest meter marked with three shapes (colour plus shape).
4. **Information on the flank** (section 6): tuning curve on top, J_i(ξ) below on the same axis, peaks
   at ±64° labelled, zero at the peak labelled.
5. **Error against count** (section 4): log-log, four readouts and the 1/√J line; fixed guess as a
   horizontal line at 103.9°.
6. **Coverage bias** (section 5): ring with bunched meters, arrows from the true lantern direction to the
   mean vector-sum estimate at 8 directions; likelihood readout's arrows as dots (no visible bias).
7. **Three clouds** (section 8): two meters (facing 0° and 60°), lantern at 30°, 500 trials each as a
   scatter: own (round), mist (stretched along the line from the origin through the mean), sway
   (stretched along the pair's direction of change); the arrow of a 5° turn drawn in each.
8. **The floor** (section 8): error against N for own, mist, sway, with the 3° line and the shuffled
   sway points.
9. **Width and window** (section 7): RMS and 1/√J against ν at two windows; share over 45° as a second
   panel.

## 10. Labs (both play at once, no prediction asked or graded)

**Lab A, the keeper's readouts.** Dials: number of meters (4–256), width ν (0.5–64), window (0.05–0.5 s),
unevenness (0–0.8); a "new trial" button and a lantern drag on the ring. Shows drawing 1 and 3 live, the
four estimates, and a running RMS over the last 200 trials for each readout beside 1/√J. Error table
values in the text come from finals; the lab samples live with the same `ring` model (ported to JS,
tested equal on fixed seeds against the Python), and check_claims compares the lab's model with the
section's table at the table's settings.

**Lab B, shared noise.** Dials: kind (own / mist / sway), its size (mist 0–0.6, sway 0–10°), number of
meters (16–1024). Shows drawing 7 (two-meter cloud) and drawing 8 (error against N with the floor
computed from 6.7), plus the mean and mean absolute pairwise correlation. Every dial is swept to both ends
for labels and finite readouts.

## 11. What this page assumes from N18 (to check when N18's design exists)

Spike count in a bin; rate in Hz as R; Poisson with variance = mean and the Fano factor; that real counts
are often over-dispersed (Fano > 1), which this page does not model (said in section 10: mist is one
source of over-dispersion, N18 may name others). If N18 uses another symbol for the count, this page
follows N18 (first in reader order).

## 12. Practice (answers nowhere on the page, in outputs, lab states or labels)

1. **Which population decodes better?** (the curriculum's practice). Population P: 64 meters, all facing
   within a 120° sector; population Q: 16 meters evenly around the ring; the lantern may be anywhere.
   Predict which has the lower RMS with the likelihood readout and with the vector sum, and whether the
   answer flips if the lantern only ever stands inside P's sector; then run the page's program to check.
   (Settings not used anywhere in the body; solution run once before printing.)
2. **Fisher information by hand.** Three meters' rates and slopes at one direction given in a table (not
   the page's parameters): compute J, the smallest RMS any unbiased readout could reach, and the turn
   that gives d′ = 1.
3. **Where to test a cell.** A cell's tuning curve is given (a different shape: R_0 = 5, R_max = 20,
   ν = 3). An experimenter wants to measure how well this one cell tells two nearby directions apart.
   Where should the pair of directions sit, and why not at the preferred direction?
4. **"Correlations are tiny, so we can treat cells as independent."** A fictional report gives a mean
   pairwise correlation of 0.01 among 300 cells. Say what the number does and does not exclude, and
   design two analyses that would reveal a floor (one without shuffling).
5. **Crowding weights.** Five meters facing 0°, 20°, 40°, 180°, 270° (given): compute the weights, the
   weighted and unweighted vector sums for a given set of counts, and say which is nearer the likelihood
   readout's answer (counts given; run once).
6. **A decoder is not the animal.** A lab decodes reach direction from 100 motor-cortex cells with a
   fitted line at 8° RMS, and the monkeys reach with about 12° scatter (invented numbers, stated as
   invented, set away from every source). List three reasons the two numbers need not agree and what
   each would predict.

## 13. Prerequisites and links

Catalogue prerequisites stand: **Spike Trains, Local Field Potentials & Neural Population Activity**
(N18) and **Probability Distributions & Bayes' Theorem**. Linked in the text: **Maximum Likelihood & MAP
Estimation** (likelihood, Fisher information as curvature, its caution), **Item Response Theory (IRT):
1PL, 2PL, 3PL Models** (item information, the same geometry), **Psychophysics and Signal Detection for
Neural Engineering** (d′), **Linear & Logistic Regression** (the fitted line), **Neuroscience Experimental
Design, Pseudoreplication and Statistical Power** (trials are not animals), **Neurons, Synapses & Neural
Signaling** (a unit is a hypothesis; its tuning bench links here). Forward: **Internally Generated States
& Neural Correlates of Behavior** (N20, shared gain), **Dimensionality Reduction & Manifold Analysis for
Neural Data** (N21), **Neural Information Measures and Communication Metrics**, **Neural Encoding Models:
GLMs, Point Processes and Receptive Fields**, **Movement, Speech & Sensory-State Decoding**. Links in
expected from N3 (already there), N20, N21, row 26 and the encoding-model row (all list this topic as a
prerequisite).

## 14. Words and symbols (proposals; entered in neuro-terms.md)

| word | meaning |
|---|---|
| **tuning curve** | the mean count (or rate) given the stimulus, always with its trial-to-trial spread and the window |
| **preferred direction** | where the tuning curve is highest; never "the direction it responds to" |
| **coverage** | how the preferred directions of the recorded cells are spread over the stimulus range |
| **the brightest meter** | hand rule: the preferred direction of the cell with most spikes ("most active cell" in tissue) |
| **the vector sum** | counted rule: angle of Σ (K_i − baseline) e^{iξ_i}; "population vector" once, as Georgopoulos's name |
| **crowding weights** | each vote divided by the density of preferred directions at its place |
| **the likelihood readout** | the peak of the posterior over directions under independent Poisson counts and known tuning |
| **the fitted line** | least squares from counts to (cos, sin) of the direction on past trials; "optimal linear estimator" once (Salinas & Abbott 1994, named only) |
| **the fixed guess** | no-model rival; always one direction |
| **own noise / mist / sway** | independent, shared-gain and shared-shift noise; in tissue "independent", "shared gain" and "noise along the signal" (the field's "differential correlations" once, quoted) |
| **the floor** | **clash**: N6's word. This page says **the sway limit** / "a limit on error that no number of cells removes" and never "floor" (see below) |
| **shuffled trials** | each cell's counts permuted across repeats of one stimulus |

Symbols (all checked against the file): **ξ** stimulus (lantern) direction, ξ_i preferred direction,
ξ̂ an estimate (θ is N9's mark, φ N7's, s N2's, x N7's input); **R_i(ξ)** rate in clicks/s (round 3's R);
**R_0**, **R_max** baseline and peak rate; **K_i** count in a window (n is N6's exponent, k N1's
neighbours); **Δt** window in s (T is N3's threshold); **N** number of cells (a count, as N6); **J** Fisher
information, rad⁻² (I is N9's current; J is common in the field); **ν** tuning concentration (κ is N4's
thermal conductivity), half-width stated in degrees beside it; **G** shared gain (capital G is free: the
course writes conductances g_X); **σ_mist** SD of log gain, **σ_sway** SD of the sway (degrees); the sway
angle itself has no symbol (ζ and δ are N16's); correlation in words ("correlation", ρ is N5's, r N3's);
**u** unevenness of coverage **clash**: N5's *u* (the user's correction); fallback: unevenness in words
with its number. Φ stays N2's. d′ as round 14 rules it.

Clashes for the coordinator: (1) "floor" (avoided as above); (2) *u* (I will write "unevenness" in words
unless the coordinator frees it); (3) whether **J** is agreed for Fisher information batch-wide (rows 26
and later decoding rows will need it); (4) ν is used as a frequency in physics; this module writes
frequency *f*, so ν is free here.

## 15. Claim ledger

| claim | source | how read | status |
|---|---|---|---|
| motor-cortex tuning "is broad and is readily captured by a cosine tuning function"; tuning "typically broad, with widely distributed preferred directions"; eight directions "every 45°" and the caution that the cosine may reflect it; population vector "the vectorial average of preferred directions weighted by the change in cell activity", "predicts accurately the direction of an upcoming reaching movement" | Mahan & Georgopoulos 2013, *Front Neural Circuits* 7:92 | full text via the fetch tool, quoted fragments (first 100,000 characters) | quotes solid; animal (monkey); stage 2 re-reads the eight-direction caution in one browser tab before printing |
| Georgopoulos et al. 1982 (*J Neurosci* 2:1527) counts of cells and tuned share | PMC6564361 | **bot check, 27 Dec; not retried by any route** | unread; no number printed; named only as the study the review describes |
| Moreno-Bote et al. 2014 "differential correlations" | PMC4486057 | **bot check; not retried** | unread; the decomposition Σ = Σ_0 + ε f′f′ᵀ printed as [source: as quoted by Kafashan et al. 2020] |
| mouse V1, layer 2/3, two-photon imaging, awake, drifting gratings in eight directions, 10 % contrast; information "scales sublinearly, due to the presence of correlated noise"; shuffling trials across neurons makes it scale linearly; "tens of thousands of neurons are required to encode 95% of the information"; one example asymptote 4651 rad⁻² and about 48,000 neurons for 95 % | Kafashan et al. 2020, bioRxiv 10.1101/2020.01.10.902171 (**preprint**, later published; the published version not read) | PDF served by bioRxiv through the fetch tool; text extracted locally with PyMuPDF and searched; fragments read in their sentences | quotes solid; **published version (Nat Commun 12:473, 2021) tried once on 27 Dec: nature.com 503, not retried. So the page keeps "a preprint reports" and prints only "tens of thousands of neurons are required to encode 95% of the information"; 4651 rad⁻² and 48,000 are not printed**; animal, layer 2/3, 10 % contrast, two-photon imaging beside it |
| "noise correlation can be harmless or appreciably beneficial"; Fisher information "is local in stimulus space" and gives "only a lower bound on the coding resolution, which may or may not be tight"; c ≈ 0.1 "a typical value for cortical and retinal neurons" | Azeredo da Silveira & Rieke 2021, *Annu Rev Neurosci* (arXiv 2102.00772, ar5iv) | full text via the fetch tool, quoted fragments (first 100,000 characters) | solid as the authors' words; used in sections 7 and 8 |
| OLE "provides the best possible linear reconstruction", fewer neurons than the vector method | Salinas & Abbott 1994, *J Comput Neurosci* 1:89 | abstract only (search result summaries); Springer not opened | named only; no claim printed beyond the name; the bias of the vector sum is our derivation 6.4 and simulation |
| Butts & Goldman 2006, *PLoS Biol* 4:e92: the best-encoded stimulus moves between slope and peak with noise level | PLOS | fetch tool; its summary did not give the single-neuron Fisher statement | used only for the sentence "with more noise the most useful stimulus moves towards the peak" if re-read in stage 2; otherwise dropped. The flank peak is our derivation 6.5 |
| every RMS, bias, correlation, d′ and bound | this design's programs | run by me | [ours] |

**Refused or unread, not retried by another route:** PMC bot-checked Georgopoulos et al. 1982
(PMC6564361) and Moreno-Bote et al. 2014 (PMC4486057) on 27 Dec; their other copies (a university page,
a lab PDF) were **not** opened. Zohary, Shadlen & Newsome 1994 and Averbeck, Latham & Pouget 2006
(Nature group) were not attempted; they are named only through Kafashan et al. and Azeredo da Silveira
& Rieke, as quoted.

## 16. Files

`pilots/ring.py`, `pilots/pilot1.py`, `pilots/pilot2.py`, outputs `pilots/pilot1.out`, `pilots/pilot2.out`.
Finals program, `runs/`, `check_claims.py` are stage 2.

---

DESIGN READY

**Story in ten lines.** (1) One motor-cortex cell's counts over eight reach directions: a tuning curve
is the mean count given the stimulus, with spread, and answers over half the circle. (2) In the world, a
ring of light meters and a lantern; one trial's counts make a noisy hill. (3) Four readouts: the brightest
meter, the vector sum, the fitted line, and Bayes' rule over directions (the likelihood readout). (4)
With independent noise error falls as 1/√N; the vector sum ties the likelihood readout on an even ring;
the brightest meter stalls. (5) An uneven ring pulls the vector sum by up to 62°; crowding weights repair
it. (6) Fisher information: slope² over variance, zero at the peak, largest on the flank; 1/√J bounds
error and Δ√J is d′. (7) The bound stops with few clicks and narrow tuning: gaps, large errors. (8) Mist
(correlation 0.29) costs little, sway (correlation about 0) sets a 3° limit no readout passes, and
shuffling hides it; a mouse V1 preprint as the real case. (9) Mist on an uneven ring needs a readout that
fits the gain. (10) A decoder's accuracy is the analyst's, not the brain's readout; then the answer.

**Pilot numbers.** E1 likelihood 16.2° → 3.7° (8 → 128 meters), within 2 % of 1/√J from 16; vector
sum within 0.1°; brightest 27.8° → 22.2°. E2 vector-sum bias up to 62° (RMS 52.8° vs 7.6°), crowding
weights 9.6°. E3 at 16 meters, 0.05 s: best ν = 4 (18.2°) while the bound falls to 6.4° at ν = 64 (real
62.5°). E4 sway: 3.3° at 1,024 vs 1.3° independent; mean |corr| 0.015; shuffled 1.33° vs 3.36° real;
mist corr 0.29 at a cost of 0.2°. E5 mist on an uneven ring 16.1° (gain 1) vs 8.9° (gain fitted).
E6 d′ = Δ√J within 2 %. 15 processor seconds.

**World.** The lantern and the ring of light meters (entered in neuro-terms.md).

**Open questions.** (a) N18's design did not exist: check its symbol for a count and its treatment of
over-dispersion before building. (b) Symbol clashes for the coordinator: "floor" (N6), *u* (N5), J
batch-wide, ν. (c) Kafashan et al.'s 4651 rad⁻² and 48,000 neurons must be tied to their session on the
page image, or dropped to "tens of thousands". (d) Whether a second real dataset (e.g. Allen Brain
Observatory orientation tuning) is wanted; none is used, since no data may be downloaded. (e) Butts &
Goldman sentence kept only if re-read.

---

## Response to design review (round 17, 27 December 2026)

1. **Unequal peak rates added** (E1h/E2h in section 7, lines L15 and L16 fixed before any final run).
   Pilot 3 (`pilots/pilot3.py`, `pilot3.out`; seeds 31, 32, three worlds each, 20,000 test trials,
   5.3 processor seconds). R_max lognormal, SD of log 0.5, even ring, ν = 1, 0.25 s, own noise. RMS in
   degrees, vector sum / own-peak vector sum / likelihood / fitted line:
   - N = 32: 14.8/8.8/7.8/7.9; 15.2/8.2/6.8/7.0; 12.8/8.4/7.4/7.6; 13.2/8.5/7.3/7.4; 11.3/8.7/7.4/7.5;
     9.3/8.3/7.1/7.2. Ratio vector sum ÷ likelihood 1.31 to 2.23 (median about 1.8); vector sum's largest
     |bias| over eight bins 10.0° to 21.9°.
   - N = 128: 5.6/4.3/3.8/3.9; 4.3/4.4/3.7/3.8; 6.0/4.4/3.8/3.9; 5.0/4.6/3.8/4.0; 4.5/4.3/3.6/3.8;
     4.6/4.6/3.8/3.9. Ratio 1.18 to 1.61 (median about 1.27; one world of six below 1.2).
   - Own-peak vector sum ÷ likelihood 1.12 to 1.22 at N = 32 and 1.13 to 1.22 at N = 128: the repair takes
     most of the loss but not all (dividing by the peak also down-weights loud cells, whose counts are the
     least noisy relative to their swing; the likelihood readout weights by log rate). Likelihood within
     1 % of 1/√J in every world. Because worlds differ this much, L15 is stated on the median over ten
     worlds with the share below 1.2 printed.
   The tie sentence everywhere (answer point 1, section 4, L2, closing table) now reads "on an even ring
   of meters with the same tuning shape and peak rate, under independent noise". The engineer's advice
   adds "similar peak rates ... or divide by each cell's own peak". Section 4 of the story gets one more
   paragraph and one row in drawing 5's caption; the closing table one row.
2. **Conditions in the same sentence.** Answer point 1 now carries "independent noise, a fixed window and
   a fixed set of tuning curves" for 1/√N, and "for the likelihood readout at these counts (window
   0.25 s)" for "within 2 %". Story section 6 states at first use that 1/√J bounds an **unbiased**
   readout and is met only as counts grow. L2 keeps N = 4 with the "from 8 meters" fallback written into
   the line.
3. **Section 10 rewritten** from E2 (52.8° against 7.6° on the same counts), E5 (16.1° against 8.9°) and
   Azeredo da Silveira & Rieke's "only a lower bound ... may or may not be tight"; decoding shows what is
   available under the analyst's model, not which cells, readout or accuracy the animal uses. No claim
   about the brain's actual readout.
4. **Kafashan et al. 2021, Nat Commun 12:473**: one request to nature.com/articles/s41467-020-20722-y on
   27 Dec returned 503; not retried, no other copy opened. Fallback applied: "a preprint reports" and only
   the words "tens of thousands of neurons are required to encode 95% of the information"; 4651 rad⁻² and
   48,000 are not printed (ledger updated). Animal, layer 2/3, 10 % contrast and two-photon imaging stand
   beside it.
5. **N18 check**: sections 1 and 2 of the page are not built until the reviewer records it. N18's folder
   held only `pilots/` at this response.

Rulings noted: "the sway limit" (never "floor"), unevenness in words, **J** module-wide with rad⁻², ν with
half-width in degrees, G, and the other symbols as accepted; K_i only if N18 has no count symbol. Optional
item taken: drawing 7's 5° turn arrow at the same length in all three panels. Butts & Goldman stays out
unless re-read.

Budget: pilots now 20.4 processor seconds. Finals estimate rises by about 1 minute (E1h/E2h), still about
5 to 7 processor minutes against the 15 asked.

DESIGN REVISED

---

## Explanatory diagrams: the thing itself, before the plots (owner's visual rule, 27 Dec 2026)

Original SVG in the module's charcoal-and-amber style, no copied images. Each sits in the reading flow
**before** the plot that measures what it shows, is labelled in place, and must be understandable from
the drawing and its caption alone. Colour encodes identity consistently across all of them: each
meter/cell keeps one hue from its tuning curve to its bar in the hill to its vote arrow; readouts are
told apart by shape as well as colour (brightest meter: square; vector sum: arrow; likelihood: diamond;
fitted line: circle). Schematic anatomy says "schematic" in its caption. Results plots (drawings 4–9 of
section 9) come after these.

D1. **The experiment, schematic** (section 3, before the tuning-curve plot). A monkey's arm on a
    two-dimensional handle at the centre of eight targets 45° apart; a microelectrode in motor cortex
    (schematic brain outline, labelled "schematic, not to scale"); one cell's spikes as ticks on a
    trial-by-trial raster beside each target, more ticks towards one target. Must show: what is
    varied (reach direction, eight values), what is recorded (spikes of one cell, counted in a window,
    window drawn as a bracket on the raster), and that each direction is repeated over trials. No cell
    counts printed (the 1982 paper is unread); the eight directions and broad tuning only, as quoted.

D2. **From trials to a tuning curve** (section 4.1, before drawing 2's measured version). Three
    panels left to right: (a) rasters at three directions with the window bracket; (b) the counts of each
    trial as dots stacked over each direction; (c) the mean of each stack joined into the curve, a band
    of ±1 SD, the preferred direction marked, and an arrow at 90° off labelled "still answers here".
    Must show: a tuning curve is a mean over trials of counts in a window at each stimulus, with its
    spread; the spread is about as wide as the curve's swing (Poisson: variance = mean).

D3. **The ring and its tuning curves** (section 4.2). Centre: the pole seen from above with N = 8
    meters as ticks facing outwards, each in its own hue, the lantern at ξ with rays to the meters.
    Around it, below: the eight tuning curves overlaid on one axis of lantern direction (each in its
    meter's hue), a vertical line at the lantern's ξ cutting every curve: the dots where it cuts are the
    eight expected counts. Must show: each meter has the same shape shifted to its facing direction
    (coverage), and one stimulus gives one expected count per meter.

D4. **One trial: expected hill and noisy hill** (section 4.2, before the readout plots). Bars of one
    trial's counts against facing direction (meter hues), the expected hill as an outline over them, the
    lantern's ξ marked on the axis. Must show: the hill's top sits near ξ, the bars scatter around it,
    and the same lantern on another trial gives other bars (a second faint set).

D5. **How each readout combines the counts** (section 4.3). Four small panels on the same trial:
    (a) brightest meter: the tallest bar picked, its facing direction is the answer (square); (b) vector
    sum: each meter's count as an arrow along its facing direction, arrows laid head to tail, the
    resultant's angle is the answer (arrow), baseline subtracted shown as shortening every arrow by the
    same amount; (c) likelihood: for three candidate directions the expected hills drawn over the
    observed bars, the log posterior curve over ξ beneath with the best match at its peak (diamond);
    (d) fitted line: counts × learned weights summed into a cosine and a sine, an angle (circle), with
    "weights learned from past trials" written on the weights. Must show what each uses: one meter;
    all counts and facing directions; all counts and the full tuning curves (Bayes' rule, flat prior);
    past trials only.

D6. **Why the vector sum drifts on an uneven ring** (section 4.5, before drawing 6's bias plot). Ring
    with meters bunched on one side; the lantern off the bunch; the vote arrows: many medium arrows from
    the bunch, few long ones from the lantern's side; the resultant pulled towards the bunch; beside it
    the same arrows after crowding weights, resultant back on the lantern. A second small panel for
    unequal peak rates (design review change 1): one loud meter's long arrow pulling the resultant, and
    the arrows after dividing by each meter's own peak.

D7. **Information is slope over spread** (section 4.6, before drawing 4). One meter's tuning curve with,
    at two places (the peak and the flank), the count distributions for ξ and ξ + 5° drawn sideways as
    small Poisson bars: at the peak they overlap almost entirely (no slope), on the flank they are shifted
    apart (steep slope). Caption: J_i = Δt R_i′² / R_i, slope squared over variance. Must show why the most
    active direction is the least informative for a small turn.

D8. **Where the bound stops: gaps** (section 4.7, before drawing 9). Ring of 16 narrow meters (hooded),
    their narrow tuning curves leaving gaps between them; a lantern in a gap where every meter sees only
    its baseline; the posterior over ξ with several equal peaks (a large error), against the broad-meter
    case with one peak. Must show what a "large error the bound never counts" is.

D9. **Three kinds of noise as causes** (section 4.8, before drawing 7's clouds and drawing 8's limit).
    A cause-and-effect sketch: the lantern → the pole (sway turns every meter's view by the same angle,
    curved arrow on the pole) → the air (mist dims every ray together, a grey band over all rays) → each
    meter's own clicks (a separate dice icon per meter) → counts. Beneath, for two meters: own noise moves
    them independently; mist moves both up or down together (along the line to the origin); sway moves
    them exactly as a small turn of the lantern would (along the direction the pair moves when ξ changes).
    Must show why only sway is indistinguishable from the signal; the 5° turn arrow the same length in all
    three (design review, optional item, taken).

D10. **Shuffling, drawn** (section 4.8). A table of trials × meters at one direction; arrows permuting
     each meter's column independently; the cloud of two meters before (stretched) and after (round).
     Must show that shuffling removes shared noise from the analysis, not from the cells, and so hides
     the sway limit.

Placement summary: D1 → D2 → D3 → D4 → D5 precede every results plot; D6 precedes the bias plot; D7
precedes the information curve; D8 precedes the width/window plot; D9 and D10 precede the clouds and
the limit plot. Lab A reuses D3–D5's drawing as its live view; Lab B reuses D9's two-meter panel.
Every label sits clear of curves and arrows at both lab extremes (checked by sweep in stage 2).

## Response to the round-19 addendum (N18 cross-check)

- (a) Δt is written with its unit (s) at every use and on every axis; where N18's ms figures are recalled
  they are converted in words ("0.25 s, that is 250 ms").
- (b) At mist (story section 8) the page adds: "a trial gain shared by every cell; *Spike Trains, Local
  Field Potentials & Neural Population Activity* showed what one cell's trial gain does to its Fano
  factor. A gain shared by all cells also correlates them." with the link. K and Δt follow N18.
- D9's caption names the tissue counterpart of mist as "a shared gain" (where it comes from is N20's).

---

## Stage 2: final runs and the page (27 December 2026)

**Finals.** `public/learn-code/population-coding/finals.py`, seeds 1900–1909, one call per seed through
small.sh; 11.9 processor minutes (limit 15, ask at 12: not reached for the finals; pilots 0.3 min and two
development-seed runs of the final program about 4.5 min are outside the finals' count and are stated
here). Peak memory 234 MB after chunking. `judge.py` writes `judge.stdout.txt` and
`src/learn/data/population-coding-results.js`.

**Changed before the finals, after a development-seed run (seeds 5 and 6), and said on the page:**
(1) the fitted line's ridge list widened from 1e-3…1e4 to 1e-3…1e8, because the development run picked
1e4 in almost every cell (rule: widen for every arm before the finals); in the finals 0 of 330 picks fell
at the top end and 5 at the bottom end, all at N = 4, where every strength scores the same and the first
is taken; (2) line L12b added: own-noise mean |correlation| on 3,000 repeats is 0.0146 by counting alone
(√(2/π)/√2999), so L12's "below 0.01" cannot pass; L12 was kept as written and fails; (3) the model's
correlations (Gauss–Hermite rule over the sway, exact for the mist) added to the printout.

**Success lines: 15 of 17 hold.** Failed: **L12** (its first half, as explained) and **L15** at 32 meters
(median ratio vector sum ÷ likelihood 1.383 against a line of 1.4 fixed after a six-ring pilot with
median about 1.8; one ring nearly tied, 1.006). Both are printed as failed on the page, in section 4 and
section 8, and in the success-line output.

**Main numbers (final).** E1: likelihood 15.72° (8) → 3.72° (128), ratio 256/16 = 0.2455; within 2.1 % of
1/√J from 16 meters; vector sum within 0.4 % at every N; brightest 2.6 to 7.9 times worse. E1h: median
ratio 1.38 (32) and 1.61 (128); own-peak repair 1.13 and 1.18. E2 (0.8): vector-sum bias up to 62.3°,
RMS 50.6° vs 7.59°; crowding weights 9.76°; fitted line 8.13°. E3: best ν = 4 at 16 meters, 0.05 s
(18.4°), 63.0° at ν = 64 with 27 % large errors; 64 meters, 0.25 s within 3 % at every ν. E4: sway
3.27° at 1,024 vs own 1.32°, told the sway 1.32°; model mean |corr| 0.0039 vs counting floor 0.0146;
shuffled 1.33° vs 3.28°; mist corr 0.287, cost 2.75° vs 2.63° at 256. E5: 15.98° (gain 1) vs 8.81°
(gain fitted) vs 7.60° (own). E6: within 1.3 % up to 10°.

**Departures from the design, on the page:** readouts are told apart by shape and printed name, not by
colour, because the eight meter hues use the colour (PopShared.jsx header); D9 and D10 are drawn with a
10 s window, mist 0.1 and sway 10° so the shapes show (stated in the captions; the experiments use 0.25 s,
0.3 and 3°); D7 with a 2.5 s window and a 10° turn; Lab A leaves the fitted line out (it needs 2,000 past
trials per setting), and Lab B draws no formula for the mist. The fitted line's mist cost (1.54° vs 1.38°
at 1,024) is printed with "why was not studied". Practice 1's answer flipped from what was expected (inside
P's sector, P's vector sum still loses: 25.1° vs 10.6°); the solution says so.

**Files.** Page `src/learn/data/topics/population-coding.jsx`; drawings, labs and primitives in
`src/learn/components/lesson-labs/population-coding-reading-flow/`; model
`src/learn/data/population-coding-model.js`; results `src/learn/data/population-coding-results.js`;
programs `public/learn-code/population-coding/`; checks `check_claims.py` (47 checks; `--break` fails),
`check_practice.py` (+ stdout), `check_page.mjs`; manifest line added for the topic.

## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawing now | Added or changed in this pass |
|---|---|---|---|
| The reaching experiment: monkey's arm, handle, eight targets, brain, motor cortex, central sulcus, electrode | thing itself; system in context | ExperimentFigure (redraw F; kit Arm, BrainLateral, Microwire) | checked: brain faces left, motor strip in front of the central sulcus, wire enters it; the caption says the brain follows a human's outline. Kept |
| The recorded cell under the wire (cortical layers, layer-V pyramidal cell, the wire's tip, a farther cell) and the voltage at the tip | zoom (brain → cortex → cell); process (spikes → count in a window); timeline | none: "single cells" only in words | **CellZoomFigure** (section 1): cortex slab with layers I–VI (CortexSlab), a layer-V Pyramidal cell beside the Microwire tip, a farther cell, and the tip voltage with the 0.25 s window and the counted spikes |
| Spike raster per direction, window | timeline | ExperimentFigure lower half | kept |
| Tuning curve from trials | data | TuningFromTrialsFigure | kept |
| Ring of light meters on a pole, lantern (stand-in) | thing itself (top view); comparison | RingFigure, HillFigure | kept (the stand-in's top view is what the readouts use) |
| Readouts: brightest, vector sum, likelihood, fitted line | process (one trial through each) | ReadoutsFigure, ReadoutLab | kept |
| Coverage, bias, Fisher information, gaps, width, noise causes, limit, shuffle | data plots and mechanism sketches | Coverage/Bias/Flank/InfoCurve/Gaps/Width/NoiseCauses/Limit/Shuffle figures, two labs | kept |
| Mouse V1 imaging study (Kafashan) | — | words | quoted study; no apparatus drawn (no claim depends on the rig) |

## Sources re-read by the ladder (full pass, 29–30 Dec 2026)

| Source | Route | Date | Verdict and use |
|---|---|---|---|
| Georgopoulos et al. 1982, J Neurosci 2:1527 | Claude in Chrome, PMC6564361 (abstract as text; body scanned, not read) | 29 Dec 2026 | ADDS: 606 examined, 323 active, 241 (74.6%) tuned, ~75% of these cosine. Printed in section 1 with its consequence (a quarter untuned, a quarter non-cosine); "prints none of its counts" note removed. |
| Kafashan et al. 2021, Nat Commun 12:473 | nature.com 503; PMC7817840 in Chrome; Fig. 4 looked at | 29 Dec 2026 | CONFIRMS the qualitative claims; 273–386 neurons per session, 16 sessions, 4 mice. 4651 rad⁻² and ~48,000 are not in its text; Fig. 4c reads ~60 rad⁻² by eye, all pairs ~10–1,000 rad⁻². The page now cites the published paper for the conclusion and attributes 4651 and 48,000 to the 2020 preprint only, beside the published reading. Supplement not opened (download only). |
| Moreno-Bote et al. 2014, Nat Neurosci 17:1410 | Claude in Chrome, PMC4486057 (text; equations are images) | 29 Dec 2026 | CONFIRMS: differential correlations, the only ones that saturate information, at 1/ε. Cited directly now instead of "as quoted by Kafashan". |
| Salinas & Abbott 1994 | not attempted | — | named only; nothing rests on it. |
