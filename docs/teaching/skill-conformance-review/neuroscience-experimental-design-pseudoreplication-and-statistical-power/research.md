# N13 research and design (stage 1)

Topic id: `neuroscience-experimental-design-pseudoreplication-and-statistical-power`
Catalogue title: **Neuroscience Experimental Design, Pseudoreplication and Statistical Power**
Category `computational-neuroscience`, section "Experimental Reasoning & Responsible Research",
order 442, level intermediate, `prerequisiteIds: ["hypothesis-testing-confidence-intervals",
"probability-distributions-bayes-theorem"]`, status `planned` (read from
`src/learn/data/generated/navigation.js`, 27 Dec 2026). Review port 7714. Short name
`expdesign`; drawing classes will be `xdes-*`.

Curriculum plan (`neural-expansion.js`): summary "Plan comparisons that respect subjects,
sessions, trials and neurons as different levels of evidence"; outcomes "Identify the
experimental unit and appropriate split or resampling unit" and "Simulate how effect size,
noise and sample structure change uncertainty"; visual question "Do 1,000 neurons equal 1,000
independent subjects?"; misconceptions "More recorded channels do not automatically solve low
subject count" and "A non-significant result does not prove equivalence or absence of
effect"; review focus "Verify hierarchical assumptions and avoid post-hoc observed-power
reasoning". All six sequence steps are covered in section 3.

Stage 1 only: research, design, pilots. Nothing is built. Pilots are in `pilots/` (p1 to p3,
outputs `p1.out`, `p2.out`, `p3.out`); processor time used by pilots: about 7.5 minutes.

---

## 1. The reader's question, and the answer in plain words

**Question.** A bench report says: "Coated electrodes recorded larger spikes: 150 cells against
150 cells, p < 10⁻⁶." The cells came from six rats, three implanted with coated probes and
three with bare ones. How much does this show, how many animals would show it, and what should
the engineer have done instead?

**Answer, in plain words (pilot numbers [ours], to be replaced by the finals).**

1. **The coating was handed out six times, not 300 times.** The experimental unit is what
   was independently assigned to coated or bare (ARRIVE: "the biological entity subjected to an
   intervention independently of all other units"); here, the rat. A cell is where the
   measurement was taken. Cells of one rat share that rat's implant depth, tissue response and
   surgery, so they agree with each other more than with cells of another rat.
2. **Treating cells as units makes "significant" cheap.** With three rats per arm, 50 cells
   each and a share of 0.2 of the variance lying between rats (all [choice]), the cell-level
   t test calls a coating that does nothing "significant" in **.56 to .60** of simulated
   studies instead of .05 (p1: .595 at 600 repeats; p2: .562 at 4,000). A one-line hand rule,
   2Φ(−1.96/√(design effect)), gives **.55**: the hand rule is enough to see the size of the
   problem.
3. **The plain repair is the simple rival, and the fancier analyses did not beat it.** Average
   each rat's cells and run an ordinary t test on the six rat averages. It holds its
   false-positive rate near .05 in every pilot setting (.032 to .057). A mixed model with a
   t reference and 2·(rats per arm) − 2 degrees of freedom is the **same test** when every rat
   gives the same number of cells (derivation D4; pilot .028 against .032). The two analyses
   sold as "more powerful" — the mixed model read against a normal curve and the hierarchical
   bootstrap — are more powerful at three rats per arm only because they also say
   "significant" more often when nothing is there (false-positive .095 and .148 against .032;
   p1). Whether any power is left once every arm is held to the same false-positive rate is
   open after the pilot (p3: at three rats per arm the mixed model read ahead, .320 against
   .213, on only 300 repeats; at six rats per arm all three level near .19). The finals decide
   this (F2); the page will print what they show.
4. **More cells cannot rescue three rats.** The variance of an arm's average is
   (σ_A² + σ_C²/n_C)/n_A. Cells shrink only the second term. With three rats per arm, a real
   coating effect of 15 µV (all [choice]) is found with power **.084 at 5 cells, .101 at 20,
   .108 at 100, and never more than .111** however many cells are recorded (exact, p2).
   Twenty rats per arm with 20 cells each reach .56.
5. **The engineer's best move is a design, not an analysis.** Put one coated and one bare
   shank in every rat, side by coin toss. The rat's own level cancels in the difference. Six
   rats then give power **.645** if the two shanks of a rat differ only by their cells, **.35**
   if shanks wobble by 10 µV, **.16** at 20 µV, against **.10** for six rats split into arms
   (exact, p2; the between design is recomputed with the shank wobble in the finals, F4). The
   condition is stated with it: nothing from the coated shank may reach the bare one.
6. **Decide what is counted before the arm can change it.** A coating that only lowers the
   floor admits small cells into the audible set: with every cell unchanged, the mean
   amplitude of detected cells falls from **116.3 to 98.5 µV** and the share detected rises
   from **.381 to .570** (exact, D6, [choice] amplitudes, N3's λ = 6). "Mean amplitude of recorded cells"
   is decided by the arm itself.

**What the engineer does differently.** Counts animals, not cells, when stating n; plans the
number of animals from the between-animal spread, with the ceiling in view; puts both arms in
each animal where the arms cannot leak into each other; fixes the outcome, the cell-inclusion
rule and the analysis before seeing results; and claims from a bench result only what its
animal count supports.

**Simple rivals named (opening, every comparing section, answer, closing table, Readiness):**
the animal-means t test (the summary rival); the hand rule for the false-positive rate and the
effective number; "count animals, ignore cells" for power (the ceiling); and the no-model
rival, repeating the study in new animals.

---

## 2. The world: the darts club's new flights

A shop says new flights (the plastic fins on a dart) pull throws closer to the bull. Four
club players try them: two take the new flights, two keep the old, and each throws 300 darts
over a fortnight. Distance from the bull is measured in millimetres. Players differ: one
lands 20 mm closer on average than another [choice]; throws of one player scatter by 40 mm
[choice]. With 1,200 throws, a t test on throws says p < 10⁻⁹ for a shop claim of 15 mm.

But the flights were handed out four times. The player is what was assigned; the throw is
what was measured. If the two players who took the new flights happen to be the better
throwers, 1,200 throws repeat that luck 1,200 times.

Three turns of the story carry the three lessons:
- **Every player throws both kinds**, sets of three alternated by a coin: the player's own
  skill cancels (the within-player design ↔ a coated and a bare shank in one rat).
- **More throws per player stop helping** once the player's own level is pinned down (the
  ceiling ↔ more cells per rat).
- **Darts that miss the board are never measured.** Better flights miss the board less, so
  the darts now on the board include wilder ones, and the mean distance of measured darts gets
  *worse* (the counting trap ↔ a lower floor admitting small cells).

Numbers in the world are the same as in the electrode case, in mm instead of µV, so a reader
carries the arithmetic across unchanged. All numbers invented. Entered in `neuro-terms.md`
"Worlds taken", 27 Dec 2026.

---

## 3. The story, section by section (with the bridge and the need for each idea)

| # | Section | What it teaches | Need / bridge |
|---|---|---|---|
| 1 | **Four players, 1,200 throws** | The opening question in darts and in rats; the answer up front with numbers and the simple rivals named | Opening: a familiar claim that looks overwhelming |
| 2 | **What was assigned, what was measured** | Experimental unit (ARRIVE wording, Lazic et al. 2018's three conditions: independent allocation, independent application, no influence between units); observational unit; the levels of a neural study (animal → session → probe/shank → cell → trial → spike); a table of designs where the unit changes (coating per animal: animal; drug per slice: slice; stimulus per trial, randomized within a session: trial within animal, animal still the unit for a claim about animals). Cage and litter as units (Lazic 2018, ARRIVE 1b) | Section 1 asked "how many?"; this says what to count. Bridge: once the unit is known, why do extra readings fail to add? |
| 3 | **Why cells of one animal do not add up** | Reminder (linked, not re-taught): the random-intercept variance and design effect 1 + (n_C − 1)·ICC from *Sampling, Measurement & Experimental Design* §6 and *Hypothesis Testing* §8. New: what this does to the cell-level test — the hand rule for its false-positive rate, checked by simulation; how common the error is (Aarts 2014: 53% of 314 papers had such data; Lazic 2010: 12% had pseudoreplication and a further 36% were suspected; Lazic 2018: 46% of 200 studies) | The reader now sees that "p < 10⁻⁶" carries almost no meaning. Bridge: what to run instead |
| 4 | **The test that respects the unit** | The animal-means t test (simple rival); why the mixed model equals it in balanced designs (D4); unequal cell counts (where a mixed model can differ); the hierarchical bootstrap and Saravanan et al.'s claim, with its conditions (their own Figure 4b: higher false positives at few subjects). Matched-false-positive comparison (F2) | Bridge: now that the test is honest, how many animals does it need? |
| 5 | **Power, and the ceiling cells cannot lift** | Exact power by the noncentral t (new here; the linked lessons use the normal approximation); the ceiling at n_C → ∞; lab 2. "Observed power" not computed (linked to *Power Analysis for Model Evaluation*) | The plan from §4 needs a number of animals. Bridge: the ceiling is the price of the design; change the design |
| 6 | **Put both arms in every animal** | Within-animal design; shank wobble σ_S; side randomized; spillover as the condition that breaks it; blocking by surgery day or litter (link sampling lesson §8 for blocking itself); blinding the person who chooses cells | Bridge: a design also fixes what is counted |
| 7 | **The counting trap** | An outcome conditioned on detection that the arm changes (N3's audible set); the darts that miss the board; choose per-animal outcomes not filtered by the arm (count of audible cells per shank at a fixed threshold, amplitude of cells identified before the change, or the floor itself), fixed in advance | Bridge: fixing outcomes in advance is one part of a plan |
| 8 | **Write the plan before the data, and say what it allows** | Confirmatory vs exploratory; pre-registration as a dated plan (unit, outcome, inclusion rule, n with its power reasoning, analysis, stopping rule, exclusions); many channels and windows (link *Multiple Comparisons*); a non-significant result is not equivalence (link *Hypothesis Testing* §5); what a bench or animal result lets an engineer claim, in a four-line template; repeating in new animals as the no-model rival | Closing: answer to the opening question, closing table, Readiness |

Deeper (marked, after the core; nothing in the answer lives here): D4's algebra in full;
why the bootstrap misbehaves at three animals (resampling 3 animals with replacement gives
only 10 distinct sets; its share statistic ties at 0 or 1); Satterthwaite degrees of freedom
in one paragraph, linked out.

---

## 4. Overlaps: taught there, reminded here, new here

| Idea | Taught in | Here |
|---|---|---|
| t test, intervals, p-values, equivalence (TOST) | *Hypothesis Testing & Confidence Intervals* (§3–5) | reminded, linked |
| random-intercept variance τ²/m … and the cluster bootstrap | *Hypothesis Testing* §8–9 | reminded with the neural symbols σ_A, σ_C |
| design effect 1 + (m − 1)ρ, clusters, randomization, blocking, blinding of scorers | *Sampling, Measurement & Experimental Design* §5–9 | reminded, linked; their ρ is written ICC here (ρ is N5's) |
| power by normal approximation; post-hoc ("observed") power is uninformative (Hoenig & Heisey 2001); sequential looks | *Power Analysis for Model Evaluation* | linked; observed power never computed |
| Bonferroni, Holm, FDR, garden of forking paths, pre-registration | *Multiple Comparisons* | linked; neural instance (channels × windows) in one paragraph |
| bootstrap intervals | *Bootstrap Confidence Intervals (BCa)* | linked |
| dish / animal / person; non-significant at n = 12 | *Plasticity, Sensory Systems & Motor Systems* (N5) | linked |
| the audible set, threshold on the floor, units as hypotheses | *Neurons, Synapses & Neural Signaling* (N3) | used for the counting trap; "unit" in N3's sense never used for a statistical unit (the page says "experimental unit" in full every time) |
| N4's note that a study's spread over animals or sessions was not stated | *Neural Cell Biology…* (N4) | linked as a real example of the missing information |
| **new here** | — | experimental vs observational unit in neural studies; false-positive rate of the cell-level test and its hand rule; balanced-design identity of mixed model and animal means; the bootstrap and normal-reference mixed model at few animals; exact power by noncentral t and the cell ceiling; within-animal design with shank wobble and spillover; the counting trap; the claim template |
| left to others | — | signal detection, d′ (N14); ethics, ARRIVE as a reporting standard, 3Rs (N17); model choice (N16); subject splits in decoding (row *Neural Decoding Evaluation*) |

---

## 5. Derivations, with their conditions

Notation (section 11): n_A animals per arm, n_C cells per animal (per shank in §6), σ_A
between-animal SD, σ_C between-cell SD within an animal, ICC = σ_A²/(σ_A² + σ_C²), Δ_c the
coating's effect (µV).

**D1 Variance of an arm's average.** y = μ + Δ_c·coated + a_j + e_jc, independent normal a,
e. Mean of animal j: variance σ_A² + σ_C²/n_C. Arm average over n_A animals:
(σ_A² + σ_C²/n_C)/n_A. *Conditions:* animals independent; equal n_C; additive animal effect;
equal variances in both arms. Linked to the sampling lesson's design effect: dividing by the
variance of n_A·n_C independent cells, (σ_A² + σ_C²)/(n_A n_C), gives 1 + (n_C − 1)·ICC.

**D2 The cell-level test and the hand rule.** The cell-level t uses the pooled cell variance,
whose expectation is ≈ σ_A² + σ_C² (exactly σ_A²·n_C(n_A − 1)/(n_A n_C − 1) + σ_C² within an
arm), divided by n_A n_C. The true variance of the difference is larger by the design effect
D. So t_cells ≈ Z·√D with Z standard normal, and the false-positive rate is ≈ 2Φ(−1.96/√D).
*Conditions:* many animals (with few, the between-animal part is itself estimated from few
values and the true rate runs higher: .595 simulated against .551 at n_A = 3, n_C = 50,
ICC .2; p1), equal n_C. Effective number of cells n_A n_C / D: 300/10.8 ≈ 28 at the opening
setting — but for the *comparison* the relevant count is animals (D3).

**D3 Exact power and the ceiling.** Animal means are independent normal with variance
σ_A² + σ_C²/n_C, so their two-sample t is exactly noncentral t with 2n_A − 2 degrees of
freedom and noncentrality Δ_c / √(2(σ_A² + σ_C²/n_C)/n_A). As n_C → ∞ the noncentrality rises
to Δ_c / √(2σ_A²/n_A): the ceiling. *Conditions:* normal animal means (normal effects, or
many cells per animal), equal variances, balanced. Checked against simulation within
Monte Carlo error at 12 settings (p2, B block; largest gap .018 at 4,000 repeats).

**D4 The mixed model equals the animal-means test when the design is balanced.** For the
random-intercept model with balanced data, REML gives σ̂_C² = MSE (within-animal mean square)
and σ̂_A² = max(0, (MSA − MSE)/n_C), MSA being n_C times the variance of animal means pooled
within arms. The generalised least-squares estimate of Δ_c is the difference of arm averages
whatever the weights (all animals carry equal weight). Its estimated variance is
2(σ̂_A² + σ̂_C²/n_C)/n_A = 2·MSA/(n_C n_A) = 2 s²_means/n_A when σ̂_A² > 0 — the animal-means
t statistic exactly. With 2n_A − 2 degrees of freedom (what Satterthwaite's approximation
gives here) the p-values agree. They differ only (a) when σ̂_A² is cut at 0 (MSA < MSE), and
(b) when the model is read against a normal curve. *To check in the finals:* the share of data
sets with differing decisions (F1, S3). *Source status:* our derivation; the standard
textbook treatment of balanced nested ANOVA is not read by us, so no textbook is credited.

**D5 Both arms in every animal.** Each animal carries one coated and one bare shank, n_C cells
each. Difference for animal j: Δ_c + (s_j1 − s_j0) + (ē_j1 − ē_j0), variance 2σ_S² + 2σ_C²/n_C;
σ_A cancels. Paired t with n_A − 1 degrees of freedom (n_A animals in all). The fair between
design gives each animal two shanks of one kind: arm-average variance
(σ_A² + σ_S²/2 + σ_C²/(2n_C))/(n_A/2). *Conditions:* the animal effect adds the same to both
shanks (no animal-by-coating interaction beyond σ_S); side randomized; **no spillover**: if a
share of the coating's effect reaches the bare shank, the expected difference shrinks by that
share (an eluting anti-inflammatory coating is the obvious case; the page says "suppose").
Carry-over in darts (the arm adapting to one flight) is the same condition in the world.

**D6 The counting trap.** Amplitudes lognormal with log-mean μ and log-SD s; a cell is in the
audible set if its amplitude exceeds a threshold c (λ times the floor, N3's rule). Share
detected Φ((μ − ln c)/s); mean amplitude of detected cells
exp(μ + s²/2)·Φ((μ + s² − ln c)/s)/Φ((μ − ln c)/s). With median 60 µV, s = 0.6, λ = 6 (N3's; the pilot used 5) and
the floor 12 → 9 µV: with λ = 5 (pilot, c = 60 → 45 µV) share .500 → .684 and mean 104.27 → 90.27 µV;
with N3's λ = 6 (design review, c = 72 → 54 µV) share .381 → .570 and mean 116.34 → 98.48 µV,
every cell unchanged (exact; the pilot's Monte Carlo on 10⁶ cells gave 104.1 and 90.1 at λ = 5, p3). *Conditions:* the coating
changes only the floor; amplitudes [choice].

---

## 6. World, exact answers and pilot numbers

Settings [choice], same numbers in both worlds: σ_A = 20 (µV or mm), σ_C = 40, ICC = 0.2,
Δ_c = 15 (also 30), n_C = 50 for the opening study, n_A = 3 per arm.

**Pilot 1** (`p1.py`, 600 repeats per row, MixedLM REML; hierarchical bootstrap with 400
resamples, Saravanan's two-sided rule; arms cells_t, means_t, lmm_z, lmm_t, hboot):

| n_A per arm | n_C | ICC | Δ_c (SD units) | cells_t | means_t | lmm_z | lmm_t | hboot |
|---|---|---|---|---|---|---|---|---|
| 3 | 50 | .20 | 0 | .595 | .032 | .095 | .028 | .148 |
| 3 | 50 | .05 | 0 | .320 | .043 | .077 | .022 | .082 |
| 6 | 50 | .20 | 0 | .562 | .040 | .077 | .042 | .090 |
| 6 | 10 | .20 | 0 | .255 | .048 | .073 | .043 | .063 |
| 3 | 50 | .20 | 0.8 | .960 | .355 | .585 | .348 | .680 |
| 6 | 50 | .20 | 0.8 | .988 | .755 | .818 | .757 | .820 |
| 3 | 50 | .64 | 0 | .772 | .057 | .127 | .057 | .205 |

(The last row is Saravanan et al.'s own share between subjects: 3 Hz SD between subjects,
Poisson 5 Hz within, 9/14 = .64.)

**Pilot 2** (`p2.py`, σ_A 20, σ_C 40 µV):
- A. cell-level false positives, simulated (4,000) against the hand rule: n_C = 5: .152/.144,
  .150/.144, .143/.144; n_C = 20: .389/.371, .378/.371, .385/.371; n_C = 50: .562/.551,
  .557/.551, .557/.551; n_C = 200: .765/.759, .778/.759, .764/.759 (n_A = 3, 6, 12). The
  hand rule is within .02 everywhere; the rate depends on n_C and ICC, hardly on n_A.
- B. animal-means power at Δ_c = 15 µV, exact/simulated: n_A = 3: .084/.082 (n_C 5),
  .101/.106 (20), .108/.103 (100), .111 at 1,000, ceiling .111; n_A = 6: .142, .189, .211,
  .217, ceiling .218; n_A = 10: .220, .305, .344, .354, ceiling .355; n_A = 20: .406, .560,
  .620, .636, ceiling .637.
- C. paired shanks, n_A animals in all, n_C = 20, Δ_c 15: between .101/.160/.305 at 6/10/20
  animals (**without** σ_S in the between design — corrected in F4); paired at σ_S = 0:
  .645/.914/.999; σ_S = 5: .534/.829/.992; σ_S = 10: .349/.606/.918; σ_S = 20: .163/.278/.538;
  simulation within .01.
- D. unequal cells per animal (2 to 80), 6 per arm, null: cells_t .569, means_t .056.

**Pilot 3** (`p3.py`, 300 repeats; matched false-positive cut-offs read from 300 null data
sets of the same shape):

| setting | size at nominal (means_t, lmm_z, hboot) | power at nominal | power at matched size |
|---|---|---|---|
| n_A 3, n_C 50, Δ_c 30 | .053, .107, .147 | .247, .463, .547 | .213, .320, .000 |
| n_A 6, n_C 50, Δ_c 15 | .047, .067, .077 | .187, .233, .260 | .187, .187, .200 |

The bootstrap's .000 at three animals is a tie: its statistic |share − .5| reaches its maximum
.5 in more than 5% of null data sets, so no cut-off rejects only 5%. Unequal cells (2 to 80, 6
per arm): null means_t .047, lmm_z .063, lmm_t .047; at Δ_c 15: .210, .263, .207.

Counting trap: exact .500 → .684 and 104.27 → 90.27 µV at λ = 5 (pilot); at N3's λ = 6, .381 → .570 and 116.34 → 98.48 µV.

**What the pilots changed in the design.** (1) The answer no longer says "the mixed model is
the same as averaging" without its condition: it is the same in balanced designs with a t
reference (D4), and the pilots show where it is not. (2) The matched-size power is a
diagnostic that reads the generator (the cut-off is set from the true null), so it is printed
as **a limit**, never as a usable method. (3) At three rats per arm the mixed model read
against matched cut-offs was ahead (.320 against .213) on a small pilot; this is left open for
the finals instead of being explained away.

---

## 7. The experiment plan, fixed before any final number is read

Settings come from the pilots above (pilot seeds 1000–1100, 2713, 31337). Finals use fresh
seeds **1301 onward**, one seed per grid cell, recorded in the results file. All programs
NumPy/SciPy/statsmodels, one thread, through `small.sh`, each call under 590 s, saving after
every cell. **Budget asked: 40 processor minutes; stop and ask at 32.**

**F1 False positives of five arms** (cells_t; means_t; lmm_z; lmm_t with 2n_A − 2
degrees of freedom; hboot with 1,000 resamples). Grid n_A ∈ {3, 6, 12} per arm,
n_C ∈ {10, 50}, ICC ∈ {0, .2, .5}, Δ_c = 0, 1,000 data sets per cell (18 cells).
Success lines:
- S1: means_t within .05 ± .0135 (the binomial 95% band at 1,000) in every cell; a cell
  outside is printed.
- S2: cells_t within .05 of the hand rule in every cell with ICC > 0.
- S3: lmm_t and means_t reach the same decision in at least 97% of data sets in every cell
  (D4); the share where they differ is printed with the share of data sets where σ̂_A² = 0.
- S4: hboot below .03 at ICC 0 (Saravanan's "conservative for independent data") and above
  .08 at n_A = 3 for ICC ≥ .2 (above the line at few animals, as their Figure 4b reports for
  small N).
Could come out otherwise: lmm_t could be markedly conservative where σ̂_A² is often cut at 0
(ICC 0); then the sentence "the same test" carries "except when the between-animal spread is
estimated as nothing".

**F2 Power at nominal and at matched false-positive rate.** n_A ∈ {3, 4, 6, 12} per arm,
n_C = 50, ICC .2, Δ_c set so that means_t's exact power is .50 at each n_A. 2,000 null and
2,000 effect data sets for means_t, lmm_z, lmm_t; 1,000 each for hboot. Printed: size and
power at the nominal line, and power at matched size (labelled **a limit**: its cut-off is
read from the generator). Paired differences between arms on the same data sets with 95%
intervals (data sets are paired across arms); "settled" only where the interval excludes 0.
Could come out otherwise: the mixed model keeps a real advantage at three animals at matched
size (pilot hint .32 against .21); then the page says so, at that animal count, and says it
is a limit that no study can use without knowing the true spread.

**F3 Exact power against simulation.** 20 settings (n_A 3–20, n_C 5–200, ICC .05–.5),
20,000 vectorised data sets each. Success: every |exact − simulated| < .01.

**F4 Within against between, with the shank wobble in both.** σ_S ∈ {0, 5, 10, 20} µV,
n_A in all ∈ {6, 10, 20}, n_C = 20 per shank, Δ_c = 15. Exact (D5) and 20,000 simulated.
Success: |exact − sim| < .01; the crossing point (σ_S at which the two designs are level) is
printed for each animal count. Could come out otherwise: at large σ_S the between design wins;
then the page gives the crossing, not "within always wins".

**F5 Unequal cells per animal.** n_C drawn uniformly 2–80 per animal; n_A ∈ {4, 6, 12};
ICC ∈ {.05, .2, .5}; size and power (Δ_c chosen for means_t power about .5) of means_t,
lmm_t and lmm_z; 1,000 data sets per cell. Printed with paired intervals. Could come out
otherwise: lmm_t gains power at small ICC (cells carry information the plain average throws
away); then the page names that as the one place a mixed model buys something.

**F6 Counting trap.** Exact formula against 10⁶ simulated cells at three floors; one
sentence per floor.

Every printed number goes to `results.json` with its seed; `check_claims.py` recomputes the
exact values and reads the simulated ones, and can fail.

---

## 8. Drawings (each a drawing of the object, not boxes of sentences)

1. **The nested tree** (§2): two arms → three rats each → shanks → cells → spikes, drawn as a
   tree with the line "assigned here" at the rat level and "measured here" at the cell level;
   the darts twin beside it (players → throws). Colour = arm (coated/bare, new/old flights),
   kept in every later figure; shape = level.
2. **Cells clustered by rat** (§3): a strip plot of 300 simulated cell amplitudes in six
   columns, each rat's mean marked; beside it the same 300 values shuffled across rats.
   Same arm colours. Shows by eye why ICC matters.
3. **The ceiling** (§5): power against cells per rat (log axis) for n_A = 3, 6, 10, 20, each
   curve with its dashed ceiling; exact values from D3.
4. **Two shanks in one rat** (§6): a probe drawing with the coated shank and the bare shank,
   the rat's own level as a shared band, and the difference as the only thing tested.
5. **The counting trap** (§7): the lognormal amplitude curve with two threshold lines; the
   shaded detected areas and the two mean markers (116.3, 98.5 µV); darts board twin with
   the missed darts drawn off the board.

## 9. Labs (each shows its result at once; no prediction step)

- **L1 Nested sample explorer** (§3): controls ICC (0–0.8), cells per animal (1–500, log),
  animals per arm (2–20). Shows the strip plot, the naive and the grouped interval for the
  arm difference side by side, and the cell-level test's false-positive rate (hand rule,
  with the simulated value from F1 marked where the grid has it). Built from the same model
  and data as figure 2 and table F1.
- **L2 Animal planner** (§5–6): controls effect (µV), σ_A, σ_C, cells per animal, animals,
  design (between / both arms per animal) and σ_S (only shown for the second design).
  Shows exact power with the ceiling line and the number of animals for 80%. Built on D3/D5,
  checked against F3/F4.
- **L3 Floor and count** (§7): one control, the floor (6–15 µV). Shows the detected share and
  the mean detected amplitude, both exact (D6).

Every control swept to both ends in stage 2 for labels through lines.

## 10. Practice (none answered in the body; numbers chosen off every grid and lab default)

1. **Find the unit (predict).** A slice study: four rats, three brain slices per rat, ten
   cells per slice; drug or control is washed onto each slice, alternated within each rat by a
   coin. Name the experimental unit, the block, and the observational unit; say what n is.
2. **The hand rule (calculate).** ICC .1, 25 cells per mouse: design effect, the cell-level
   test's false-positive rate, and the effective number of cells from 8 mice.
3. **How many animals (calculate, code).** σ_A 12 µV, σ_C 30 µV, effect 10 µV, 40 cells per
   animal: exact power at 8 animals per arm, and the animals per arm for 80%; then show the
   ceiling.
4. **Repair a study (diagnose).** "Coated arrays raised unit yield: 412 units against 287,
   χ² p < .001, four rats per arm." Repair the unit, the outcome (yield depends on a threshold
   the coating may move), the analysis and the claim.
5. **Transfer: decoding.** One monkey, twenty sessions, trials split at random into training
   and test: what is overstated and what split matches the claim "works in a new session"?
   (Linked to *Neural Decoding Evaluation*.)
6. **A null result (interpret).** Five rats per arm, p = .41, difference 4 µV with a 95%
   interval of −7 to 15 µV: what may be claimed, and what equivalence bound would be needed
   to say "no meaningful effect".

Each hint is run once in stage 2; each answer searched for in page, outputs and lab states.

---

## 11. Words and symbols (read against `neuro-terms.md`, 27 Dec)

Gave way: ρ is N5's (share kept), so the intraclass correlation is **ICC** (letters, no
Greek), defined σ_A²/(σ_A² + σ_C²); τ is round 3's time constant, so the between-animal SD is
**σ_A**; δ is N16's lineage step and ψ N15's speed share, so the coating's effect is
**Δ_c** (µV); α is N3's exponent and β N6's share, so significance level and power are words
("the 5% line", "power"); *D* is N4's diameter, so the design effect is written in words with
its formula; *N* is N6's count of readings, so animals and cells are **n_A** and **n_C**;
*m* is N5's mismatch; *s* is N2's between-person SD; ω is N4's, so the shank wobble is
**σ_S**; *T* is N3's threshold and λ N3's multiple of MAD (used in N3's sense in D6).
"Unit" alone is N3's sorter's hypothesis: this page always writes **experimental unit** and
**observational unit** in full.

New words proposed:
| word | meaning |
|---|---|
| **experimental unit** | the entity independently assigned to an arm (ARRIVE's wording quoted) |
| **observational unit** | the entity a measurement is taken on (Lazic et al. 2018's term) |
| **the cell-level test** | a t test that treats every cell (or trial, or spike) as independent |
| **the animal-means test** | average each animal's observations, t test on the averages: the summary rival |
| **the hand rule** | false-positive rate ≈ 2Φ(−1.96/√(design effect)) |
| **the ceiling** | the power reached with infinitely many cells per animal |
| **both arms per animal** | the within-animal design |
| **shank wobble**, σ_S | SD of the difference between two shanks of one animal beyond their cells |
| **spillover** | part of one arm's effect reaching the other arm inside one animal |
| **the counting trap** | an outcome measured only on what passed a filter the arm itself moves |

Symbols: n_A, n_C, σ_A, σ_C, σ_S (µV), ICC, Δ_c (µV). Markers [source] / [choice] / [ours],
[source, as quoted by X] as round 5 has it; [para] in this ledger for fetch summaries.

## 12. Prerequisites (exact catalogue titles)

- Hypothesis Testing & Confidence Intervals
- Probability Distributions & Bayes' Theorem
(already the catalogue's; recommended reading, not added as prerequisites: Sampling,
Measurement & Experimental Design; Power Analysis for Model Evaluation. Whether to add the
sampling lesson as a prerequisite is open question 3.)

## 13. Links in and out

Out (taught there): the six statistics lessons of §4; N3 (audible set), N4 (unstated spread),
N5 (dish / animal / person; n = 12), N16 and N17 (model choice; ethics, ARRIVE, 3Rs) when
published; Neural Decoding Evaluation (subject splits).
In (catalogue rows naming this one as prerequisite): Psychophysics and Signal Detection;
and seven later rows at lines 413, 488, 513, 533, 638, 653, 693 of `neural-expansion.js`
(model organisms rows, synchronisation, decoding evaluation, causal perturbation, closed-loop,
and two more). The page names no position in a module.

## 14. Claim ledger (how each source was read)

| # | Claim on the page | Source | How read |
|---|---|---|---|
| C1 | ARRIVE item 1b: "The experimental unit (e.g. a single animal, litter, or cage of animals)." | arriveguidelines.org, study-design page | fetched fragment, verbatim |
| C2 | definition "the biological entity subjected to an intervention independently of all other units"; "50 individual cells from a single mouse represent n = 1"; "Reporting n = 50 in this case is an example of pseudoreplication" | arriveguidelines.org, 1b explanation | fetched fragments, verbatim. Undated page; ARRIVE 2.0 = Percie du Sert et al. 2020, PLoS Biol 18:e3000410 (citation read; its tables are images and were not read) |
| C3 | three conditions (independent allocation, application, no influence); "sample size is where you randomise"; EU/BU/OU terms | Lazic, Clarke-Williams & Munafò 2018, PLoS Biol 16:e2005282 | fetched fragments, verbatim; the conditions' wording [para] beyond the quoted fragments |
| C4 | 22% (17–29%) correct; 46% (38–53%) pseudoreplication; 32% (26–39%) insufficient information; 200 of 500 abstracts, Jan 2011–Sep 2016, treatment given to parents | same, abstract and Box 1 | fetched fragments, verbatim |
| C5 | "53% of 314 reviewed papers from five renowned journals"; false positives "far higher (up to 80%) than the nominal α level" | Aarts et al. 2014, Nat Neurosci 17:491 (PMID 24671065) | abstract via Europe PMC REST, fragments verbatim. **Conditions of the 80% not read** (nature.com 503); printed only as "up to 80% under conditions we have not read" |
| C6 | 12% had pseudoreplication and 36% were suspected (one issue of *Nature Neuroscience*) | Lazic 2010, BMC Neurosci 11:5 | **abstract via Europe PMC only**; the journal page answered 503 twice (server error, not a refusal); see open question 1 |
| C7 | traditional tests "false positive rate of over 45%"; summarizing "greatly reduces the statistical power"; the bootstrap "keeps the Type-I error rate within the intended bound"; Figure 4b: bootstrap and LMM above 5% at few subjects, LMM "16 ± 1%" at N = 1; bootstrap conservative for independent data, 0.66 ± 0.08% | Saravanan, Berman & Sober 2020, NBDT (arXiv 2007.07797) | arXiv abstract and full PDF text served by arxiv.org, read by text extraction (no figure values read from images; numbers in running text only) |
| C8 | low power "reduces the likelihood that a statistically significant result reflects a true effect"; "overestimates of effect size" | Button et al. 2013, Nat Rev Neurosci 14:365 | abstract via Europe PMC, fragments verbatim. The often-quoted median power of 21% is **not** in the abstract and is not printed |
| C9 | "pseudoreplication" named by Hurlbert 1984, Ecol Monogr 54:187–211 | as cited by Lazic et al. 2018 | [source, as quoted by Lazic et al. 2018]; Hurlbert unread |
| C10 | observed power adds nothing beyond the p-value | Hoenig & Heisey 2001 | linked to *Power Analysis for Model Evaluation*, which cites it; not re-read here |
| C11 | D1–D6 and all simulated numbers | ours | programs in `pilots/`; finals later |

Venues, 27 Dec: journals.plos.org, arriveguidelines.org, arxiv.org (abstract and PDF), Europe
PMC REST served; bmcneurosci.biomedcentral.com and nature.com answered 503 (twice and once).

## 15. Open questions for the design reviewer

1. **Lazic 2010:** the publisher answered 503 (a server error, not a refusal or bot check)
   twice; the abstract was then read through Europe PMC's index. Is that allowed, or should
   C6 go?
2. **Budget:** 40 processor minutes for the finals (estimate from pilots: F1 and F2 carry the
   mixed-model fits at about 0.05 s each, ≈ 25 minutes). Time one F1 cell first.
3. Should *Sampling, Measurement & Experimental Design* become a catalogue prerequisite? This
   page leans on its design effect and blinding sections.
4. The matched-size power is labelled a limit. Is a usable small-sample correction worth one
   more arm (a mixed model with Kenward–Roger degrees of freedom is not in statsmodels; our
   lmm_t uses 2n_A − 2, which is what Satterthwaite gives in balanced data only)?
5. The counting trap reaches into N3's ground (the audible set). It uses N3's rule as
   published and adds no new physics; confirm the border.

---

DESIGN READY

---

## Response to design review (round 12, 27 December 2026)

1. **λ = 6.** D6, the answer (item 6), §6 and drawing 5 now use N3's λ = 6: floor 12 → 9 µV,
   threshold 72 → 54 µV, share detected .381 → .570, mean detected amplitude 116.34 → 98.48 µV
   (exact). The pilot's λ = 5 values stay in §5 and §6 as the pilot's, marked so.
2. **Labs and practices 2 and 3.** The labs are restricted, not the practices. L1's ICC moves
   in steps {0, .05, .2, .35, .5, .8} and its cells per animal in {1, 2, 5, 10, 20, 50, 100,
   200, 500}: practice 2's ICC .1 and 25 cells cannot be set. L2 keeps the page's world fixed
   (σ_A 20 µV, σ_C 40 µV, effect 15 µV) and moves only cells per animal, animals, design and
   σ_S: practice 3's σ_A 12, σ_C 30, effect 10 µV cannot be set, and its ratios (0.83 and 2.5)
   differ from the page's (0.75 and 2). A leak script in stage 2 compares every number a lab
   can print against every practice answer.
3. **Budget and closed form.** F1 and F2 compute lmm_z and lmm_t from the balanced closed form
   of D4 (σ̂_A² cut at 0, then σ̂² = all squares over N_cells − 2), and check it against
   statsmodels on 200 data sets per cell; the share of differing decisions is printed. If the
   check fails anywhere (share above 2%), the run stops and reports. statsmodels stays for F5.
   Budget 20 processor minutes, ask at 16; one F5 cell is timed first.
4. **F5's degrees of freedom.** lmm_t uses 2n_A − 2 in unequal designs too: the between-animal
   (containment) count, chosen because the coating is assigned per animal. Said on the page;
   no Kenward–Roger arm. If lmm_t leads means_t, the sentence says "with between-animal
   degrees of freedom".
5. **ICC range in the opening.** The opening prints the cell-level test's false-positive rate
   at ICC .05, .2 and .5 (50 cells, 3 animals per arm), from F1, beside the hand rule's .29,
   .55, .70.
Rulings taken over: Lazic 2010 abstract allowed, "abstract only" in the ledger; the sampling
lesson's design effect and blinding are reminded in one line each with links until the
catalogue prerequisite is added; N17 owns the drawer, pooling and ARRIVE as a standard; this
page quotes ARRIVE 1b only. The matched-false-positive column carries "a limit" in its own
heading. Optional: the no-model rival gets its darts twin ("new players").

## Stage 2: frozen plan (written before the finals, 27 December 2026)

Programs: `public/learn-code/expdesign/world.py` (model, arms, exact formulas) and
`finals.py` (F1–F6, one JSON per part in `runs/`). Seeds: part F at grid cell i uses
`1300 + 100·k + i` with k = 1 … 6 for F1 … F6. Total variance 2000 µV² split by ICC
(σ_A² = 2000·ICC, σ_C² = 2000·(1 − ICC)), so ICC .2 is the page's 20 and 40 µV.
- F1 as §7, 1,000 data sets per cell; bootstrap 1,000 resamples; statsmodels check on the
  first 200 data sets of each cell.
- F2 as §7: n_A ∈ {3, 4, 6, 12}, n_C 50, ICC .2; effect solved for exact animal-means power .50;
  2,000 null and 2,000 effect data sets (bootstrap: the first 1,000 of each); statsmodels check
  on 200 of each.
- F3, F4 as §7 (20,000 each; F4 between design includes σ_S²/2 per animal).
- F5 as §7 with lmm_t at 2n_A − 2. Cut fixed now: if the timed cell takes more than 50
  processor seconds, F5 runs 500 data sets per cell instead of 1,000.
- F6: exact and 10⁶ simulated cells at floors 12, 10.5 and 9 µV, λ = 6.
Success lines S1–S4 as §7, plus S5 (closed form against statsmodels: differing decisions at
most 2% in every checked cell), S6 (F3 every |exact − sim| < .01), S7 (F4 every
|exact − sim| < .01). A failed line is printed as failed.

## Stage 2: finals and what came out (27 December 2026)

Raw results: `public/learn-code/expdesign/runs/F1.json` … `F6.json`, `F5-anchor.json`, each
part's stdout beside it. The first F5 cell under the planned decision check is kept in
`runs-record/F5-cell0-decision-check.json` (this folder), with its stdout.

**Processor time** (budget 20 at the review, raised to 30 and then to 36 by the coordinator):
lost F5 timing cell with statsmodels, stopped at the 590 s slot limit with no result, up to
9.8 min; F1 first call (12 cells) up to 9.8 min (slot limit); F1 second call (6 cells) 6.7
min; F2 3.4 min; F5 cell 0 under the decision check and its diagnosis about 1.5 min; F5 all
cells 2.1 min; F3, F4, F6 and the anchor under 0.1 min. **Total about 33.3 minutes against the
original 20** (the two killed calls are counted at their slot time, an upper bound).

**Changes during the finals, all made before the affected results were seen:**
1. F5's fit: statsmodels → our numpy profile REML (`lmm_reml_groups`), after the timing run,
   approved by the coordinator. Anchor: largest |z| difference against the balanced closed
   form 3.1 × 10⁻⁷ on 200 studies.
2. F5's check: the planned decision check failed in cell 0 (2.6 % null, 7.9 % effect). Of 8
   disagreements 7 were statsmodels fits marked converged with infinite likelihood and z 0 or
   nan; in the eighth numpy had the higher REML likelihood (−2293.579 vs −2293.806;
   `pilots/f5check.py`). Replaced, with approval, by: numpy's REML likelihood ≥ statsmodels' −
   10⁻⁶ on every usable checked study; statsmodels fits with non-finite likelihood or z count as
   failed (printed). Held in all 9 cells (smallest margin about −9 × 10⁻¹³).
3. statsmodels check in F1/F2: F1's first 12 cells counted a fit as failed only when it
   returned no number; the last 6 cells and F2 also set aside non-converged fits and fits with
   an infinite likelihood. Both rules' numbers are printed as such on the page.
4. After the finals, `world.py`'s noncentral-t power got a guard for SciPy's nan at very large
   noncentrality (a tail replaced by its limit). No final number used it; the planner lab's
   table needed it (34 entries were nan).

**Success lines** (section 7 and the frozen plan):
- S1 (animal means within 5 ± 1.35 %): **failed in 1 of 18** (12 rats, 50 cells, ICC 0: 6.4 %).
- S2 (hand rule within .05): **failed in 1 of 12** (3 rats, 10 cells, ICC .5: 40.3 % against 47.2 %).
- S3 (lmm_t = means_t in ≥ 97 %): **failed in 3 cells, all at ICC 0** (95.8, 96.4, 96.9 %),
  as foreseen; lmm_t is then the more cautious.
- S4 (bootstrap < 3 % at ICC 0, > 8 % at 3 rats and ICC ≥ .2): **failed in 1** (3 rats, 10
  cells, ICC .2: 7.9 %).
- S5: decision rule ≤ 2 %: **failed** in F1 at 3 rats, 50 cells, ICC 0 under the first rule (3.5 %,
  85 of 200 fits returned no number); later F1 cells and F2 at most 0.61 %; F5 failed and replaced
  (above).
- S6 (F3 < .01): held, largest .0045. S7 (F4 < .01): held, largest .0064.

**Findings that changed the design's answer.**
- F2 at an equal false-positive rate (a limit): the mixed model gains nothing (0 ± 0, +.001 ±
  .001); the **bootstrap keeps a settled lead at 3, 4 and 6 rats per arm (+.076, +.054,
  +.035) and is settled behind at 12 (−.054)**. The design's "none beat it" is withdrawn; the
  opening, section 3 and Readiness say this, and that the bootstrap at its own rule had 15.3 %
  false positives at 3 rats per arm. The cause was not studied.
- F4: no crossing exists in this model (with σ_S → ∞ both designs carry the same wobble and the
  split one still carries σ_A); the planned "crossing point" is replaced by power at a wobble of
  40 µV (20 rats: .196 against .147, printed from `farWobble`; at 160 µV both are near .05).
- F5: lmm_t (between-animal df) leads means_t settled in 2 of 9 settings, both at ICC .05: 4 rats
  (+.028 ± .023) and 12 rats (+.039 ± .023); not settled at 6 rats, ICC .05, nor at ICC .2 or .5.
  (Corrected after closure round 1; the first version of this line said "only at 12 rats".)

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it needs (of the 11: thing itself, cut-away, zoom, process, system in context, flow, timeline, scale, comparison, map of relations, data plot), what draws it now, and what this pass adds. Maths and data plots are listed apart at the end.

| Named thing | Views it needs | Drawing now | Added or changed in this pass |
|---|---|---|---|
| A dart and its flights (opening story) | thing itself; comparison (new vs old flights) | none before | **DartsFigure** (opening): two steel-tip darts from the side, point, barrel with grip rings, shaft, flights; new flights blue, old amber |
| The dartboard, four players and their throws | thing itself; map of relations (throws nested in players); the measured outcome | none before | **DartsFigure**: board face (bull, outer bull, treble and double rings, 20 segments, in greys), ten darts per player round each player's aim (cross), one dart's distance from the bull as the outcome |
| Arm → rat → cell nesting | map of relations (hierarchy); the real animals and cells | TreeFigure: circles and dots (stand-in shapes) | **TreeFigure redrawn**: read left to right; each rat drawn from the side (Rodent), three pyramidal neurons per rat (Pyramidal), lines no coin crossed |
| Experimental unit vs observational unit across designs (cage, probe per rat, two shanks, slice, litter, trial) | thing itself per design; comparison | UnitsFigure: four designs (cage, probe per rat, shanks, trial); slice and litter only in the table | **UnitsFigure**: two rows added, a drug per slice (two dishes with a living brain slice each, CultureDish) and a treated mother (mother rat in blue, pups in grey), so every design of the table is drawn |
| A rat with one chronic probe (headcap, connector, cable) | thing itself | UnitsFigure row 2 (Rodent with headcap) | kept |
| Rat brain from above, craniotomy, two-shank probe in cortex | thing itself; zoom (brain → cortex slab); system in context | ShanksFigure (redraw F) | checked: dorsal brain with olfactory bulbs forward and cerebellum behind; pyramidal cells' apical dendrites rise to the pia; shanks enter from the surface; caption names the enlargements. Kept |
| Cells of one rat sharing the rat's level | comparison (by rat vs pooled) | RatsFigure | kept |
| Hierarchical bootstrap draw | process step by step | BootstrapFigure | kept; its caption's bare [source] now names Saravanan et al. 2020 |
| Mixed-model weighting of unequal rats | comparison; data | WeightsFigure | kept |
| Threshold detection on a recorded trace (noise floor, six times the floor, counted spikes) | process (trace → threshold → counted); timeline (true time axis); comparison (bare vs coated) | only in words before | **TraceFigure** (section 6): two filtered traces of the same six spikes, noise floor 12 vs 9 µV, threshold −72 vs −54 µV, counted spikes marked |
| Electrode tip among cells at distances (why small spikes are far cells) | thing itself (microwire, neurons); scale (rings) | TrapSpaceFigure (redraw F) | checked and kept; its walk-through now opens with why far cells give small spikes, linking it to TraceFigure |
| Pre-registered plan: dated plan → coin → implant → blind recording → count → test; confirmatory vs exploratory | timeline; map of relations (fork) | PlanFigure | kept |
| Brain slices in a recording chamber, litters (table rows) | thing itself | none before | drawn in UnitsFigure (above) |
| Culture plates and wells | — | none | practice 1 only; not drawn, so the practice is not answered on the page |

Maths and data plots (not drawings of the thing): NestedLab (one simulated study, two intervals), PowerFigure (null and shifted t, the 5% line), CeilingFigure (power against cells), PlannerLab (power against animals), the trap lab's lognormal, the five tables.

Optional analogy figure judged: the TreeFigure is not an analogy but the page's map of relations; it stays, redrawn with real rats and neurons. The darts story had no drawing at all; DartsFigure adds it, because the opening, section 5 (both flights per player) and section 6 (missed darts) lean on it.

## Sources re-read by the ladder (full pass, 29–30 Dec 2026)

| Source | Route | Date | Verdict and use |
|---|---|---|---|
| Lazic 2010, BMC Neurosci 11:5 | Claude in Chrome, PMC2817684, full text | 29 Dec 2026 | CONFIRMS and ADDS: one issue of Nature Neuroscience (Aug 2008), 19 papers, 17 with inferential statistics; 3 described enough, 2 of them pseudoreplicated (12% of 17); 5 of the 14 others suspected (36%); "not necessarily representative". The page now prints the counts and the two denominators; "abstract only" removed. |
| Button et al. 2013, Nat Rev Neurosci 14:365 | original: nature.com 503 in Chrome, no repository file, Europe PMC not open; read via Nord et al. 2017 (PMC5566862, Chrome) | 29 Dec 2026 | CONFIRMS 21% median power over 49 meta-analyses (730 studies), secondhand; printed "as summarised by Nord et al. 2017". |
| Nord, Valton, Wood & Roiser 2017, J Neurosci 37:8051 | Claude in Chrome, PMC5566862, full text | 29 Dec 2026 | ADDS: power across the 730 studies is multimodal; lowest clusters mostly candidate-gene and null meta-analyses. Added as the caveat beside the 21%. New entry in Technical references. |
| Aarts et al. 2014, Nat Neurosci 17:491 | nature.com 503 in Chrome; not in PMC (Europe PMC REST); UvA-DARE record has the abstract, no file | 29 Dec 2026 | UNAVAILABLE (full text). Kept named; the 53% stays from the abstract; the "up to 80%" stays unused; the Technical-references entry says what the full text would have checked and links the repository record. |

Every bare [source] on the page (and in the bootstrap caption) now names its source, linked to an id in Technical references; every entry there carries a link.
