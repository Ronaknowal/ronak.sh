# N17 research and design (stage 1)

Topic id: `responsible-animal-human-tissue-and-preclinical-neural-research`
Catalogue title: **Responsible Animal, Human-Tissue and Preclinical Neural Research**
Category `computational-neuroscience`, section *Experimental Reasoning & Responsible Research*,
order 446, level intermediate, `prerequisiteIds`: `comparative-neural-systems-model-organisms-and-translation`,
`neuroscience-experimental-design-pseudoreplication-and-statistical-power` (both designed in
parallel, rows N16 and N13; checked in `src/learn/data/generated/navigation.js`).
Catalogue sequence asked for (neural-expansion.js line 695): existing data or simulation first;
alternatives and scientific necessity; welfare and oversight; ARRIVE; tissue-donor consent and
organoid uncertainty; transparent reporting is not ethical approval. Catalogue practice: audit a
fictional preclinical paper with a short checklist. All six are covered below.
Short name `responsible`, review port 7718, dist folder `dist-responsible` (stage 2 only).
Record folder: this folder; pilots in `pilots/` (lit.py, pilot.py to pilot4.py and their .out files; pilot1.out was printed before the empty-tick draw was added to lit.py).

Scope rule obeyed throughout (brief, wave two): a named rule is quoted briefly, with its
jurisdiction and date. **No legal advice, no clinical advice, no claim about a real patient
outcome or a device's safety. No hands-on animal or tissue procedure is described.** The
simulation is a simulated literature of a fictional treatment; it is not a model of any real
study, journal or field.

---

## 1. The reader's question, and the answer in plain words

**Question.** Forty rat studies say a new electrode coating keeps more recordable cells alive
around a brain implant. Before anyone puts that coating in a person, two questions have to be
answered, and the lesson is about both: *what are you allowed to do to get that evidence, and
what must the evidence look like before it may count?*

**Answer, in plain words.** The stage-1 answer with pilot numbers stood here. It was superseded by
the design review (changes 1 to 3, 6 to 8, 10); the corrected wording and the plan fixed before the
finals are in "## Response to design review" at the end of this file, and the final numbers in
"## Finals". The page's opening, answer and closing table follow those two sections only.

What an engineer does differently after reading: asks for the replacement question before the
animal question (FDA's 2021 BCI guidance: animal testing "should address factors that cannot be
evaluated through bench tests or in a clinical study"); reads an animal record by what each study
reports about its design and by what is missing from it, not by how many studies agree; and
knows which committee, licence or consent each piece of evidence needed, without treating any of
them as proof that the evidence is good.

---

## 2. The world: the chain-wax noticeboard

A cycling club has a noticeboard. A new chain wax is said to make chains last longer before they
stretch past the point where they must be replaced. Members try it and pin up their results.

| in the club | in the lesson |
|---|---|
| a member waxes one bike's chain and not another's, and pins up the months each lasted | one animal study: treated against control |
| the member chose which bike got the wax (the newer one, of course) | no randomisation |
| the member measured the stretch themselves, knowing which chain was waxed | no blinding |
| members whose wax did nothing do not bother to pin anything up | the drawer (publication bias) |
| a member who wrote "testing wax, will post whatever happens" on the board before starting | a registered study (always reported) |
| the club committee that must agree before members wear out club bikes on a test | ethics review, licences |
| a bench rig in the workshop that runs a chain under load with no rider | replacement (a bench test, a simulation) |
| not wearing out more chains than the question needs; pinning up dull results so nobody repeats them | reduction |
| measuring stretch with a gauge rather than cutting the chain apart | refinement (only loosely: see below) |
| the club buying wax for every bike | the first human study |

**Where the world stops, said on the page.** Chains do not suffer. In the club the only reason to
wear out fewer chains is cost and wasted effort; with animals there is a second reason that does
not depend on the evidence at all - the animal's welfare - and that is why the rules below exist
even for a perfectly designed study. Refinement has no honest counterpart in the club. Units: months
to replacement in the club; standardised mean difference (SMD) in the lesson. All club numbers are
invented.

Checked against "Worlds taken" in neuro-terms.md (ruler, stairwell microphone, mug arm, thumb and
keyboard, jar thermometer, brook) and the repository (`wax`, `bike chain`, `chain stretch`: no
hits in `src/learn/data/topics/`). Bicycles appear in passing in a few lessons, never as a world.

---

## 3. The rules, as named rules (section of the page that is not simulated)

Each row: what the rule says (short quotation), whose it is, the date, how we read it. **No row is
advice.** Where a rule could not be read, the page says so and does not paraphrase it.

### 3.1 The 3Rs
- **Definitions (NC3Rs, UK, current page).** Replacement: "Adopting predictive and robust models
  and methods as alternatives to animals"; reduction: "Using models and methods that enable animal
  numbers to be kept to the minimum needed to generate reliable results"; refinement: "Minimising
  pain, suffering and distress and ensuring the highest standards of animal welfare". Full
  replacement "refers to methods that replace the use of animals"; partial replacement uses
  animals "not considered capable of experiencing suffering" on current thinking. First defined by
  Russell and Burch in *The Principles of Humane Experimental Technique* (the page gives no year;
  the page prints none either, or prints 1959 only if a readable source gives it).
- **EU (European Commission page, read).** "EU legislation on animals in science centres on the
  principle of the "Three Rs""; EU legislation "sets a final goal of full replacement of all
  animals used for scientific and educational purposes". Directive 2010/63/EU itself: **not
  read** (EUR-Lex returned an empty page; see ledger). The page names the directive and says we
  quote the Commission's description of it.
- **FDA (US), BCI guidance, May 2021, nonbinding.** "FDA supports the principles of the "3Rs," to
  reduce, refine, and replace animal use in testing when feasible."

### 3.2 Which animals a law covers (one contrast, both read)
- **US, 7 U.S.C. 2132(g)** (Animal Welfare Act definition): the term "excludes (1) birds, rats of
  the genus Rattus, and mice of the genus Mus, bred for use in research". The page says plainly
  that other US rules (the PHS Policy, institutional committees) were **not read** by us and may
  cover these animals; ARRIVE's own page names "IACUC (US)" as an ethics body [source: as quoted
  by ARRIVE].
- **UK, gov.uk guidance (updated 13 July 2026):** "you need 3 licences from the Home Office before
  you can carry out procedures using living animals" - establishment, project, personal. The
  Animals (Scientific Procedures) Act 1986 text: **not read** (legislation.gov.uk returned an
  empty page). Harm-benefit: Home Office inspectors' analysis "judges whether the likely harms to
  animals can be justified by the likely benefits" (gov.uk technical advice, updated 25 March
  2026).

### 3.3 Before a human study
- **Declaration of Helsinki, WMA, 75th General Assembly, Helsinki, October 2024 (international,
  an ethics statement, not a law).** ¶21: research must rest on "adequate laboratory and, as
  appropriate, animal experimentation"; "The welfare of animals used for research must be
  respected." ¶23: the protocol goes to a research ethics committee for approval "before the
  research begins". ¶21 also asks for a design that avoids research waste [para: summary, the
  word "waste" not seen in a fragment - re-read before printing].
- **FDA, Implanted BCI Devices for Patients with Paralysis or Amputation - Non-clinical Testing and
  Clinical Considerations, May 2021 (US, "Contains Nonbinding Recommendations"), section III.N,
  read in the extracted PDF text, printed pages 24 to 27.** "Animal testing of implanted BCI
  devices should address factors that cannot be evaluated through bench tests or in a clinical
  study." "The main purpose for conducting an animal study is to provide evidence of device
  safety." Alternatives "may be needed in situations in which animal studies may be
  inappropriate, such as cognitive assessments." Existing information "may be leveraged to lower
  the burden associated with conducting animal studies (e.g., smaller number of animals, short
  duration of animal study) or justify why additional animal studies may not be needed." GLP:
  "21 CFR Part 58"; non-GLP data only if "the deviations from GLP are identified and justified".
  Histopathology "by an independent veterinary pathologist who is blinded to study groups".
  Number of animals: "a sufficient number of animals with justification."
  **On the page: what a guidance recommends, never whether any device met it.**

### 3.4 Reporting
- **ARRIVE 2.0** (Percie du Sert et al., *PLoS Biol*, published July 14, 2020; NC3Rs-hosted site,
  read): Essential 10 - study design, sample size, inclusion and exclusion criteria,
  randomisation, blinding/masking, outcome measures, statistical methods, experimental animals,
  experimental procedures, results; "These ten items are the basic minimum that must be included
  in any manuscript describing animal research." Recommended Set 11 to 21 includes ethical
  statement (14) and protocol registration (19). Item 14: "Provide the name of the ethical review
  committee or equivalent that has approved the use of animals in this study". Why revised:
  "adherence to the guidelines has been inconsistent". Endorsed "by more than a thousand journals".
- **What reporting looked like** (all [source: measured], each with its sample):
  - Kilkenny et al. 2009, 271 publications, rats, mice and non-human primates, UK and US publicly
    funded: 59 % stated hypothesis or objective; in 69 of 198 papers (35 %) the animal numbers in
    results were missing, unclear or different from the methods. (87 % / 86 % without
    randomisation / blinding came only through the fetch summary: [para], re-read before print.)
  - Baker et al. 2014, after ARRIVE endorsement: blinding 20 % (PLOS) and 21 % (Nature journals),
    randomisation 10 % and 0 %, power or sample-size analysis 0 % and 7 %; the guidelines "have had
    little impact on reporting standards in published papers". Small samples (30 and 14 papers
    after endorsement): printed with the counts.
  - Macleod et al. 2015, 1,173 in-vivo publications from leading UK institutions: randomisation
    14.4 % (148 of 1,028 where appropriate), blinding 17.3 % (201 of 1,165), sample-size
    calculation 1.4 % (16 of 1,168); "Only one publication reported all four risk-of-bias
    measures"; no relation between journal impact factor and the number of items reported.

### 3.5 Human tissue and data
- **UK (England, Wales, Northern Ireland), Human Tissue Act 2004, as summarised by the Health
  Research Authority (page updated 1 Sep 2025):** "Appropriate consent is always required under
  the Human Tissue Act to remove human tissue from the deceased"; tissue from the living may be
  stored and used for research without consent if the research is ethically approved and "the
  researcher cannot identify the donors"; the Act "generally applies only in England, Wales and
  Northern Ireland" (Scotland: Human Tissue (Scotland) Act 2006, not read). The Act's own text and
  the HTA's pages: not read (403). **[source: as quoted by the HRA]** throughout.
- **Declaration of Helsinki 2024 ¶32:** free and informed consent "for the collection, processing,
  storage" of identifiable data and biological material; where consent is impossible or
  impracticable, secondary use only after a research ethics committee has considered and approved
  it [para for the second half].
- **Declaration of Taipei (WMA, 2002, revised 67th General Assembly, Taipei, October 2016)** on
  health databases and biobanks: ¶12 "consent is only valid if the concerned individuals have been
  adequately informed about" purpose, risks, governance and more; ¶15 withdrawal at any time
  [para]; ¶19 an independent ethics committee approves the biobank and its uses, and "The
  committee must have the right to monitor on-going activities."
- **Neural organoids: an open question, quoted as questions.** ISSCR's 2021 guidelines "included
  recommendations to address ... chimeras, organoids" (ISSCR page; the 2025 update touched only
  embryo models). Smirnova et al. 2023 (*Frontiers in Science*) ask "Is there a moral obligation
  to inform the donor" and "Could organoids experience pain and, if so, would they suffer". **The
  page makes no claim about whether any organoid is or could be conscious.** The NASEM 2021
  report and Kataoka et al. 2024: not read (403; 503 twice).
- **US Common Rule (45 CFR 46): not read** (403). The page does not state what US law requires
  for tissue.

### 3.6 "Transparent reporting is not ethical approval" (the catalogue's last step)
Three objects, three questions, drawn as three boxes on one timeline (drawing 3):
- the **approval** (committee, licence, consent) answers *may this be done, and how?* - before;
- the **report** (ARRIVE) answers *can a reader tell what was done?* - after;
- the **evidence** answers *does it hold?* - only the record, read by design and by what is
  missing, answers it.
None substitutes for another. Item 14 makes the report *name* the approval; it does not make the
report evidence of welfare, and an approval says nothing about randomisation.

---

## 4. The derivations (with conditions)

**4.1 Pooling.** Each study gives an estimate e_i with standard error sᵢ (for two groups of n
animals, sᵢ² ≈ 2/n + (true effect)²/(4n), the usual large-sample form for an SMD). The pooled estimate is the
weighted mean Σ wᵢ e_i / Σ wᵢ with wᵢ = 1/(sᵢ² + τ²); τ² is the between-study spread
(DerSimonian-Laird). Its 95 % interval is ± 1.96 / √Σwᵢ. **Go** means the interval's lower end lies
above 0 (or above the bar). The page teaches only this much and links *Hypothesis Testing &
Confidence Intervals* for intervals; power and how many animals a study needs belong to N13.

**4.2 Why publishing everything makes a biased record surer (fixed-effect approximation).** If a
share q of studies is unbiased and the rest carry design bias b, the pooled mean of *all*
attempted studies sits at true effect + (1 − q)b, and its standard error is about √(2/(n̄K)) for K studies of
n̄ per group. Under true effect 0:

  P(go) ≈ Φ( (1 − q)b · √(n̄K/2) − 1.96 ).

Conditions: equal-size studies, τ² = 0, bias the same in every unblinded study. At q = .25,
n̄ = 7.5, K = 60: P(go) ≈ .121, .436, .921 for b = .07, .16, .30 [ours]. The simulation with τ²
estimated (which widens the interval a little) gives .123, .386-.393, .880-.903 [ours, pilot].
**More studies shrink the interval, not the bias**: the formula's √K is the whole point. The page
shows this one line and its three numbers.

**4.3 Why the checklist pile is weak.** Of 60 attempted studies about 15 are randomised-and-
blinded; of those, under a one-in-ten publishing chance for dull results, only a handful are
published (median published per literature 18-22 in total). A pile of about five studies of
7.5 per group has a standard error near √(2/(7.5·5)) = .23, so a real 0.3 SMD sits only 1.3
standard errors from zero. Filtering removes a bias by removing information; nothing in the
filter replaces the information.

**4.4 The bar.** Raising the bar to m moves the go threshold: P(go | true effect 0) ≈ Φ(((1−q)b − m)/s − 1.96).
It cancels the bias exactly when m ≈ (1 − q)b - i.e. when you know b. That is the whole argument
for and against it.

---

## 5. The experiment

### 5.1 The simulated literature (rules printed on the page; `lit.py`)

For one fictional treatment, **60 studies are attempted** [choice]. Each has n animals per group,
n uniform on 5..10 [choice, informed by Sena 2010: 19,956 animals over 1,359 experiments is 14.7
per experiment, about 7 per group - ours from their counts]. Outcome: SMD.
- a share **q = 0.25** randomise *and* blind *and* say so [choice; Hirst 2014: 29 % reported
  randomisation, Macleod 2015: 14.4 % and 17.3 % for randomisation and blinding separately -
  q is above the joint rate these imply, which favours the checklist; q = 0.10 is run as a
  side cell];
- the rest carry **design bias b** SMD on top of the true effect [swept: 0, 0.07, 0.16, 0.30;
  .07 and .16 are Hirst 2014's primary and secondary differences for failing to randomise, in SMD;
  0.30 is a choice beyond them];
- **empty ticks**: a share of the studies that *report* randomisation and blinding carry the bias
  anyway [swept: 0, 0.5; choice];
- a study is published if it is significantly positive (one-sided at 1.96), or with **the
  dull-result publishing chance** [swept: 0.02, 0.1, 0.3, 1.0; choice], or if it was **registered**
  (share 0.2 [choice]; a registered study is always reported, design bias or not).
- **True effect true effect 0** (a useless treatment) and **true effect 0.3 SMD** (a real one) [choice].

What the generator does *not* contain, said on the page: flexible analysis, outcome switching,
pseudoreplication (N13), species differences and external validity (N16), heterogeneity of true
effects between labs. Each would change the numbers; none is needed for the two faults the lesson
is about.

### 5.2 The readers (arms), named by what they compute, and what each is told

| arm | computes | told |
|---|---|---|
| `pool_published` | DL random-effects pool of every published study | the published studies |
| `bar_0.20` | the same pool; go only if the lower end > 0.20 SMD | the same; **bar fixed beforehand** by the rule below |
| `checklist_only` | pool of published studies that report randomisation and blinding | the same studies and their methods sections |
| `random_same_size_as_checklist` | pool of a random subset of published studies, same count | control: size only |
| `registered_only` | pool of published studies that were registered | the registry |
| `random_same_size_as_registered` | control: size only | |
| `checklist_and_registered` | both filters | |
| `trim_fill_published` | Duval-Tweedie trim and fill (L0), then DL pool (Sena 2010's correction) | the published studies |
| `pet_published` | precision-effect test: weighted regression of the estimate on s, intercept | the published studies |
| `largest_study` | the published study with most animals, alone | the published studies |
| `say_no` | never go | nothing: **the no-model rival** |
| `drawer_opened` | DL pool of every attempted study, design bias kept | every study ever run: **what publishing everything would give - not available to a reader, a policy, not a rival** |
| `limit` | every attempted study, no design bias | **a limit, not a rival** (reads the generator) |

**The bar rule, fixed now:** the smallest m in {0, 0.05, ..., 0.50} whose false-go is at most .05
at the anchored cell (b = 0.16, dull-result publishing chance 0.1, no empty ticks), on pilot seeds
3000-4999. It gave **m = 0.20** (false go .041 on those seeds). Frozen; the finals do not re-pick it.

Equal freedom: the checklist and the registry have no setting; the bar has one, chosen on seeds
that no final uses. The bar is shown in every table beside its full curve over m, so a reader can
see every other choice.

### 5.3 Fixed beforehand

- **Grid:** b ∈ {0, .07, .16, .30} × publishing chance ∈ {.02, .1, .3, 1.0} × empty ticks ∈ {0, .5},
  q = .25, registered .2; plus side cells at q = .10 for the four b values at publishing chance .1.
  Each cell at true effect 0 and 0.3.
- **Literatures:** 2,000 per cell and true effect. Seeds 1,700,000 + 10,000 × (cell index) + run; true effect 0 and
  true effect 0.3 share seeds (paired). Pilots used 1000-1299, 2000-2299, 3000-4999, 5000-5499: no final
  seed overlaps.
- **Scores per arm:** false go (true effect 0), true go (true effect 0.3), each with a Wilson 95 % interval;
  median |estimate − true effect| at both; median number of published studies; share of animals in unpublished
  studies; share of published studies that are not significant; for true effect 0.3, the overstatement
  (pooled published − drawer opened) / pooled published, set beside Sena 2010's trim-and-fill
  fall from 31.3 % to 23.8 % (a different quantity: printed side by side, never as agreement).
- **Success lines (anchored cell unless said):**
  - **S1** `pool_published` false go ≥ .20. *(pilot .362)*
  - **S2** `checklist_only` false go ≤ .06, and its Wilson interval lies wholly below that of
    `random_same_size_as_checklist`. *(pilot .052 against .118)*
  - **S3** `bar_0.20`: false go ≤ .06 and true go above `checklist_only`'s by at least .30.
    *(pilot .046; .892 against .398)* - **the plain rival wins at the cell it was set on.**
  - **S4** at b = .30 (same publishing chance, no empty ticks): `bar_0.20` false go ≥ .15 while
    `checklist_only` ≤ .06. *(pilot .264 against .052)*
  - **S5** at b = .30 with empty ticks .5: `checklist_only` false go ≥ .10. *(pilot .190)*
  - **S6** at b ≥ .16 and every publishing chance < 1: `drawer_opened` false go ≥ `pool_published`
    false go − .02; at b = 0: `drawer_opened` ≤ .05 while `pool_published` ≥ .06.
    *(pilot b = .16: .386 against .362; b = 0: .034 against .080)*
  - **S7** at b = 0: `registered_only` false go ≤ .05; at b = .16 it is above `checklist_only`'s.
    *(pilot .018; .122 against .052)*
- **What could come out otherwise, and what the page then says:** if S2's intervals overlap, the
  checklist's gain is said to be only the smaller pile; if S3 fails, the bar is not called the
  winner at its own cell; if S4 fails, the "needs a number" argument is withdrawn and the bar is
  the page's recommendation outright; if S6's first half fails, the page does not say publishing
  everything makes a biased answer surer, only that it does not cure it.
- **Budget:** about 4 processor minutes for the finals (pilot: 8,000 literatures in about 12 s
  of wall time); limit asked: 10 processor minutes, ask at 8.

### 5.4 Pilot numbers (pilot seeds only; **no final number yet**)

Anchored cell (b .16, publishing chance .1, no empty ticks), 500 literatures, seeds 5000-5499:

| arm | false go (true effect 0) | true go (true effect 0.3) |
|---|---|---|
| pool everything published | .362 | .998 |
| raised bar, 0.20 SMD | .046 | .892 |
| checklist only | .052 | .398 |
| random pile of checklist size | .118 | .584 |
| registered only | .122 | .714 |
| random pile of registered size | .232 | .920 |
| checklist and registered | .034 | .136 |
| trim and fill | .314 | .994 |
| precision-effect test | .034 | .058 |
| largest study alone | .158 | .440 |
| say no | 0 | 0 |
| drawer opened (policy, not a rival) | .386 | 1.000 |

Median published studies 18 (true effect 0) and 22 (true effect 0.3) of 60; share of animals in unpublished
studies .69 and .63.

Other pilot cells (same seeds): b = .30: pooled .748, bar .264, checklist .052, drawer .880;
b = .30 with empty ticks .5: checklist .190, bar .372; b = 0: pooled .080, checklist .052, bar
.000 (true go .506), registered .018, drawer .034. Publishing chance .02 hardly changes the
false-go column (pooled .394 at b = .16) but leaves 14-16 published studies.

Pilot 1 (300 literatures per cell, seeds 1000-1299) at true effect 0.3, b = .07, publishing chance .1:
mean pooled published .542, drawer opened .356 - the drawer adds about a third to the apparent
effect [ours, pilot]. Trim and fill moved .542 only to .511.

**What surprised me in the pilots, and is not hidden:** (i) the precision-effect test is useless
here (true go ≈ .05) because every study is small and about equally small - it needs a spread of
study sizes that this literature does not have; (ii) the largest study alone is a poor reader
(false go .158) - "trust the biggest study" is a rival the page names and beats; (iii) the drawer
alone, without design bias, raises the useless treatment's false go only from .034 to .080 - in
this world the drawer mostly *inflates the size* of real effects and *wastes animals*, while design
bias is what turns a useless treatment into a "go". That division is a property of our generator
(significance-filtered publishing, effects of 0 and 0.3), stated as such.

---

## 6. The story, section by section (with the bridge and the need)

0. **Opening.** The rat-coating question; the answer's numbers (S1, S3, S4, the drawer's animals,
   say-no) and the plain rival named unsoftened: *raising the bar beats the checklist when you know
   how biased the record is, and you usually do not.* Not-advice line once.
1. **The chain-wax noticeboard.** The club, the two faults, the four repairs. Bridge: "the club's
   only cost is chains; replace the chain with a rat and two things change - the rules, and the
   reason to waste nothing."
2. **First question: does it need an animal at all? (replacement).** Drawing 1, the question
   ladder: existing data -> simulation -> bench -> tissue -> animal -> person, each rung with what
   it can and cannot answer for the coating (corrosion in saline: bench; tissue response at 8
   weeks: animal; what the person feels: only a person, FDA's "cognitive assessments" example).
   The 3Rs definitions here. Need: the cheapest honest answer first. Link N16 for which organism.
3. **Second question: who must agree, and what do they weigh? (oversight).** The rules table by
   jurisdiction (US AWA exclusion; UK three licences and harm-benefit; EU full-replacement goal;
   Helsinki ¶21 and ¶23 for the step to a person). Each row dated. Bridge: "approval decides whether
   the study may run. It does not decide whether anyone can trust it - that is what the report is
   for."
4. **The report (ARRIVE) and what reports looked like.** Essential 10 and items 14 and 19; the
   three surveys. Bridge: "if most reports do not say whether they randomised, what does a reader
   of forty reports actually learn?"
5. **The record: a simulated literature.** Drawing 2 (the two faults on one funnel-like strip);
   Lab A. Pooling taught minimally (4.1). Result: S1.
6. **Reading the record four ways.** Checklist, registry, both, trim and fill, the largest study,
   PET, say-no; the random-pile controls (S2, S7). Derivation 4.3.
7. **The plain rival: raise the bar.** S3 and S4; Lab B (the go plane: false go against true go,
   the bar's curve and the readers' points, with a design-bias slider). Derivation 4.4. Empty ticks
   (S5).
8. **Opening the drawer.** S6 and derivation 4.2; animals in the drawer as the reduction cost;
   overstatement beside Sena's 31.3 % -> 23.8 %. Sena's other findings (16 of 16 reviews
   asymmetric by Egger; 214 missing experiments estimated; 2 % of 525 publications reported no
   significant effect on infarct volume) quoted with their conditions (stroke, rodents, 2010).
9. **Human tissue and data.** HRA/HTA summary, Helsinki ¶32, Taipei; neurosurgical tissue as the
   neural case (in words, no procedure); organoids as open questions only.
10. **Three things that are not each other (approval, report, evidence).** Drawing 3, the
    timeline. Catalogue misconceptions: a checklist is not ethics review; cutting animals without
    keeping validity wastes animals and evidence (point to N13 for how many are needed).
11. **Answer, closing table, practice, Readiness.** The plain rival and say-no in each.

Deeper (marked, after the core): D1 the √K line and its conditions (4.2); D2 why PET fails on
equal-sized studies; D3 what trim and fill assumes (missing studies on one side, symmetric
funnel) and why it under-corrects here.

---

## 7. Overlaps

| idea | taught where | here |
|---|---|---|
| independent sample, pseudoreplication, power, sample size | N13 | **reminded and linked**; no power formula here; "how many animals" sends to N13 |
| pre-registration (what it is, how) | N13 (brief: "pre-registration" is N13's) | **only its one property used here: a registered study is reported whatever it found**; linked |
| which organism answers which question; translation failure through external validity | N16 | linked; van der Worp's external-validity point left to N16; here only internal validity and the drawer |
| glial scar, foreign-body response | N4 (published), row 35 | the coating is fictional; no scar biology taught |
| confidence intervals | *Hypothesis Testing & Confidence Intervals* (math) | linked; one-line reminder |
| the four obligations, rivals, limits | N1 (published) | used: say-no is N1's no-model rival; drawer opened and the limit follow N1's "a limit, not a rival" |
| signal detection's false alarm and hit | N14 | "false go" and "true go" are said in words; N14 linked for ROC if the go-plane is read as one |
| ethics, 3Rs, ARRIVE, consent, preclinical evidence | - | **new here** |
| publication bias, trim and fill, PET | no lesson found in the catalogue (searched navigation.js for meta-analysis and publication bias) | **new here**, kept to what the decision needs |

**Messages for the parallel rows:** N13 - I use registration's reporting property and link you for
the rest; please do not compute a pooled-literature false-go, so we do not teach it twice. N16 -
I leave every species and translation claim to you, including van der Worp 2010's external
validity and the stroke translation record; I quote van der Worp only for internal validity and
the drawer.

---

## 8. Drawings

1. **The question ladder** (section 2): six rungs from existing data to a person; at each rung the
   coating's sub-question that it can answer, drawn in the rung; a bracket labelled with FDA's
   sentence over the animal rung. Colour by rung kind (no animal / animal / person).
2. **One record, two faults** (section 5): a horizontal strip of 60 studies as dots on an SMD axis,
   each dot's shape telling checklist / not, ring for registered, hollow for unpublished (the
   drawer); the true effect a line, the pooled published estimate a second line, the shift split
   into "design bias" and "drawer" with the numbers of one literature. Drawn from a final literature
   saved in the shipped data.
3. **Approval, report, evidence** (section 10): a timeline idea -> approval -> work -> report ->
   record -> human study, the three objects as three different marks, each with its rule name and
   date; arrows only where one rule names another (ARRIVE item 14 names the approval).
4. Club panel (section 1): the noticeboard with pinned cards (pinned / never pinned / pinned before
   starting), drawn, not boxed text.

## 9. Labs (playable at once; data from the finals only)

- **Lab A, the record.** Controls: design bias (0, .07, .16, .30), dull-result publishing chance
  (.02, .1, .3, 1), true effect (0 / 0.3), a "next literature" button among 20 saved literatures
  per setting. Shows drawing 2 for that literature and, beside it, every reader's interval with its
  go or no-go. Under it the cell's go-rates over 2,000 literatures (from the finals table). Three
  controls plus one button.
- **Lab B, the go plane.** False go on one axis, true go on the other; the bar's curve over m as a
  line with its points, the readers as marks; controls: design bias and empty ticks. Read-out: the
  bar's position fixed at 0.20 and where it lands. The point of the lab: the checklist's mark barely
  moves with design bias, the bar's does.

Both read the same results file as the tables; check_claims.py compares lab data with the tables.

## 10. Practice (answers not in the body; to be scanned for leaks in stage 2)

1. **Audit a fictional paper** (the catalogue's practice): a 250-word methods-and-results text of a
   fictional mouse study of a stimulation protocol. Mark which Essential 10 items are missing or
   unclear (built to miss: exclusions, blinding of outcome, units on one measure, mismatched animal
   counts, ethics statement present but no committee name). Solution lists each with the sentence
   that shows it. No procedure is invented or proposed.
2. **Which repair?** Four noticeboard posts; for each, which fault it shows (design bias, drawer,
   both, neither) and which reader removes it. One post is an empty tick.
3. **Count before you filter.** With 60 attempted studies, q = .25, registered share .2, how many
   studies does the reader expect to pass both filters, and what does that predict about the
   combined reader's true go? (Uses 4.3; the page does not print the expected count.)
4. **A rule's reach.** A US lab works with purpose-bred rats. Which rule printed on the page
   excludes them from its definition of animal, and what does the page *not* tell you about which
   other rules apply? (Answer must name the gap: PHS Policy unread, institutional committees.)
5. **Rung for each question.** For three sub-questions about the coating (does the coating flake
   after a million bending cycles? does it change cell loss at 12 weeks? does the user notice a
   change in sensation?), the lowest rung of the ladder that can answer each, with the sentence
   from a rule that supports it.
6. **Set your own bar.** Given Lab B at design bias .07, read off the smallest bar that keeps false
   go under .05 and its true go; explain why that bar is wrong at .30. (Hint run once before
   printing; check the lab's reachable states don't print the answer in a label.)

## 11. Words and symbols (proposals; added to neuro-terms.md)

No symbol for the true effect or the estimate (δ is N16's primate step, θ is N9's mark): **the true effect** and **the estimate**, in SMD, in words. The letters in sections 4 and 5 (b, q, K, n̄, m, s, w, τ²) are the program's and this file's only; on the page they are words ("design bias", "the share that randomise and blind", "60 studies", "the bar", "standard error", "weight", "the spread between studies"), because b is N16's exponent, m N5's mismatch, s N2's SD, τ round 3's time constant and k N1's. Words: **the record**, **the drawer**,
**animals in the drawer**, **design bias** (no symbol: *b* is avoided in prose; the program uses b),
**empty tick**, **dull-result publishing chance**, **go / false go / true go**, **the raised bar**,
**the checklist reader**, **the registered reader**, **say no** (the no-model rival), **drawer
opened** (a policy, not a rival), **a limit** (N1's). Avoided on purpose: *d* (N2), *g* (N2), *f*
(N6), *r* (N3), *P* (power), *k* (N1), "the leak" (N6), "unit" (N3), "mismatch" (N5), "the bill"
(N5), "the floor" (N6).

## 12. Prerequisites and links

Prerequisites (exact catalogue titles): *Comparative Neural Systems, Model Organisms and
Translation*; *Neuroscience Experimental Design, Pseudoreplication and Statistical Power*.
Links in the text: *Neural Engineering: From Biological Questions to Engineered Systems* (rivals
and limits), *Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier* (why a
coating is wanted, one sentence), *Hypothesis Testing & Confidence Intervals*, *Psychophysics and
Signal Detection for Neural Engineering* (false alarm and hit). Links out (catalogue rows that name
this one as prerequisite): *In-Vivo & Awake-Behaving Electrophysiology*; check also
*Non-Human Primate Electrophysiology* and rows citing `arrive` in neural-expansion.js.

## 13. Claim ledger

Read-mode marks: **[q]** fragment quoted by the fetch tool, verbatim, under 125 characters;
**[para]** appeared only in the tool's summary - not printed until re-read; **[pdf]** text extracted
from the saved PDF with pymupdf and read; **[unread]** refused or empty, no other route taken.

| claim | source | read |
|---|---|---|
| 16 reviews, 1,359 experiments, 19,956 animals, 525 sources; Egger asymmetry in all 16; 214 missing; 31.3 % -> 23.8 % (31.2 % in results); "around one-third"; 2 % of publications no significant effect | Sena et al. 2010 PLoS Biol 8:e1000344 | [q] except "10 of 16 by trim-and-fill" [para] |
| failing to randomise: SMD −0.07 (−0.12 to −0.02) primary, −0.16 (−0.21 to −0.11) secondary; blinding and concealment not significant; 29 % randomisation, 15 % concealment reported | Hirst et al. 2014 PLoS One 9:e98856 | [q]; 35 % blinded [para] |
| 14.4 %, 17.3 %, 1.4 %; one publication with all four; no impact-factor relation | Macleod et al. 2015 PLoS Biol 13:e1002273 | [q] |
| 271 publications; 59 %; 70 %; 69/198 (35 %) | Kilkenny et al. 2009 PLoS One 4:e7824 | [q]; 87 %, 86 % [para] |
| blinding 20/21 %, randomisation 10/0 %, power 0/7 %, "little impact" | Baker et al. 2014 PLoS Biol 12:e1001756 | [q] |
| ARRIVE 2.0: July 14 2020, >1000 journals, "inconsistent" | Percie du Sert et al. 2020 PLoS Biol 18:e3000410 | [q] |
| Essential 10 list, Recommended Set, "basic minimum"; item 14 text | arriveguidelines.org (two pages) | [q] |
| Helsinki ¶21, ¶23, ¶32; 75th GA, October 2024 | wma.net | [q] fragments, rest [para] (copyright: WMA asked; fragments only) |
| Taipei 2002/2016; ¶12, ¶19 fragments | wma.net | [q] ¶12, ¶19; rest [para] |
| HTA 2004 via HRA, updated 1 Sep 2025 | hra.nhs.uk | [q] |
| AWA definition 7 USC 2132(g) | law.cornell.edu | [q] |
| UK three licences (13 July 2026); harm-benefit sentence (25 March 2026) | gov.uk (two pages) | [q] |
| EU 3Rs and "final goal of full replacement" | environment.ec.europa.eu | [q] |
| 3Rs definitions, Russell and Burch book | nc3rs.org.uk | [q]; year not on page |
| FDA BCI guidance May 2021, section III.N, pp. 24-27 | fda.gov/media/120362/download | [pdf], whole section read |
| ~500 neuroprotective strategies, only aspirin and early alteplase; four biases; publication bias | van der Worp et al. 2010 PLoS Med 7:e1000245 | [q] (left to N16 except internal validity and drawer) |
| organoid questions | Smirnova et al. 2023 Front Sci 1:1017235 | [q], first 100,000 characters only |
| ISSCR 2021 covers organoids and chimeras; 2025 update embryo models only | isscr.org | [q] |
| Directive 2010/63/EU text | eur-lex.europa.eu | **read 29 Dec 2026** (Claude in Chrome, EUR-Lex HTML): recitals 8, 10; Art 1(3), Art 4 [q]. Earlier: [unread] empty page. *Disclosure:* I then requested the National Archives' copy at legislation.gov.uk once (also empty). I judged an empty page not to be a refusal; if the coordinator rules it a refusal, that second request was a second route and nothing from it is used (nothing came back) |
| ASPA 1986 s.2A | legislation.gov.uk | **read 29 Dec 2026** (Claude in Chrome): s.2A, inserted 1 Jan 2013 by S.I. 2012/3039 [q]. s.1 still unread. Earlier: [unread] empty |
| PHS Policy | grants.nih.gov (olaw.nih.gov redirects there) | **read 29 Dec 2026** (Claude in Chrome): s.II applicability, s.III definition of animal [q]. Earlier: [unread] 403 |
| Common Rule 45 CFR 46.102 | ecfr.gov (official host; hhs.gov 403) | **read 29 Dec 2026** (Claude in Chrome): 46.102(e)(1), (e)(6) [q]. 46.101, 46.104 unread |
| HTA pages | hta.gov.uk | [unread] 403 (still unread; named on the page with what it would check) |
| Human Tissue Act 2004 s.1 | legislation.gov.uk | **read 29 Dec 2026** (Claude in Chrome): s.1(1), (5)-(9) [q]; territorial extent not checked (the page keeps the HRA for it) |
| NASEM 2021 organoids | nationalacademies.org/read/26078/chapter/2 | **read 29 Dec 2026** (Claude in Chrome; cookie notice left unanswered): Summary, Findings II.1, IV.1 [q]. WebFetch on the same reader refused (Akamai page) on 29 Dec; no size of organoids read |
| FDA Modernization Act 2.0 | congress.gov | [unread] 403; not mentioned on the page |
| Macleod et al. 2008 NXY-059 | pubmed | [unread] cookie gate |
| Hyun et al. 2020 | PMC | [unread] bot check |
| Kataoka et al. 2024 | link.springer.com | [unread] 503 twice (same address) |
| Hair et al. 2019 (IICARus) | BMC | [unread] 503 twice (same address) |
| catalogue sources `ethics`, `organoids` | braininitiative.nih.gov | dead host / redirect to nih.gov/brain (not followed). **The catalogue's source links for this topic need replacing** |

## 14. Files

`lit.py` (generator and readers), `pilot.py`, `pilot2.py`, `pilot3.py` with `.out`. Note: pilot 1
ran before the empty-tick draw was added to `lit.py`, so its random stream differs from pilots 2
and 3; its numbers are quoted only as pilot-1 numbers. The finals program will be one frozen file;
every setting goes into the results file name.
`fda_bci.txt` (extracted guidance text, scratch only, deleted at the end of stage 2). Stage 2 adds
`final_run.py`, `finals.json`, `check_claims.py`, the page and its data module.


---

## Response to design review (round 10), written before the finals were run

**1. "Every rule we quote" restricted.** The page says: three of the sources we read ask the 3Rs
question in words - NC3Rs (read 27 Dec 2026, page undated), the European Commission's page (read
27 Dec 2026, page undated) and FDA's BCI guidance (May 2021, nonbinding). The AWA, Helsinki and
Taipei are never said to ask it.

**2. US/UK sentence with its gap.** Page wording: "The US Animal Welfare Act's definition of an
animal excludes 'rats of the genus Rattus, and mice of the genus Mus, bred for use in research';
other US rules, which we have not read (for example the PHS Policy), may cover them. In Great
Britain the government's guidance says 'you need 3 licences from the Home Office before you can
carry out procedures using living animals'." No "protected animal" anywhere.

**3. Human Tissue Act.** Page wording: tissue from the living "may be" stored and used for research
without consent if the research is ethically approved and "the researcher cannot identify the
donors" (the HRA's summary, England, Wales and Northern Ireland, page updated 1 Sep 2025); "we
have not read the Act itself or its other provisions". No "only if".

**4. Dates.** AWA: "7 U.S.C. 2132(g), as shown by law.cornell.edu on 27 Dec 2026". NC3Rs and the
Commission page: "read 27 Dec 2026; the page gives no date". FDA: "nonbinding" in every sentence
that quotes it. Helsinki and Taipei: "an ethics statement of the World Medical Association, not a
law" at first mention of each.

**5. [para] unprinted.** Helsinki ¶21 "waste", ¶32's second half, Taipei ¶15, Kilkenny's 87 % and
86 %, Hirst's 35 %: none is printed. Helsinki and Taipei appear only in short quoted fragments.

**6. The drawer against Sena.** Sena et al. 2010 estimate 214 missing experiments beside 1,359
found: 214 of 1,573, one in 7.4 (13.6 %) [ours from their counts]. A publishing chance of **0.8**
is added to the grid: on pilot seeds 6000-6499 it leaves 15.4 % of studies (15.5 % of animals)
unpublished at bias .16. **The opening's drawer sentence is anchored on that cell, the Sena-near
cell**, and every drawer number on the page stands beside "Sena et al. estimate about one
experiment in seven missing". "About two thirds of the animals" appears only with "at a
publishing chance of one in ten, about four times Sena's estimate" in the same sentence.

**7. Share .10 over the whole grid.** Both shares run on every cell (80 cells). Pilot (seeds
6000-6499) at the Sena-near cell, bias .16: at share .10 the checklist reader's true go is .220
(.520 at share .25), so it comes close to "say no". The opening gives both shares.

**8. The tuned bar and the reader's plain middle.** `bar_0.20` is renamed **the bar tuned where the
truth was known** everywhere, with "(told the truth: tuned on records whose treatment was known to
do nothing)" beside its first number in every section. New reader **adjust by the published
bias**: every published study that does not report randomisation and blinding has Hirst et al.'s
0.16 SMD [source] subtracted, then the pile is pooled. It is told a sourced number, not the
truth. Pilot: Sena-near cell bias .16, false go .032, true go .982; bias .30, false go .338; at a
publishing chance of .1, bias .16, false go .138 (the drawer's inflation is not in Hirst's number).
Printed in every table, the opening, the answer, the closing table and Readiness. The sentence
"the plain rival wins at the cell it was set on" is replaced by what each plain rival was told.

**9. PET and trim and fill.** The precision-effect test is moved to Deeper D2 as "outside its
condition here: it needs studies of clearly different sizes; every study here has 5 to 10 animals
per group". It is not ranked. Trim and fill is printed with "it reads the asymmetry of a funnel
over study sizes, and these studies differ little in size, so it has little to read".

**10. The opening's count.** The opening's question reads "about twenty published studies of 60
attempted" at a publishing chance of one in ten, and "about fifty of 60" at the Sena-near
chance; the median published count is printed from the finals beside each.

**11. Practice.** 4 is replaced by a fictional rule text (a made-up "Rodent Research Code of
Ruritania") with three questions: which animals it covers, what it leaves open, what a reader
would still have to read. 3 asks for the expected count passing both filters and a predicted
standard error, the table serves as the check. 6's lab shows the bar's curve with every point
labelled by its value of the bar only where the learner points; no "smallest bar" read-out
anywhere; the leak scan in stage 2 checks every lab state.

**12. The record** is moved to docs/teaching/skill-conformance-review/<topic-id>/ (research.md,
lit.py, pilot.py to pilot4.py with their outputs, design-review.md). fda_bci.txt stays out and is
deleted.

### The plan as fixed before the finals (supersedes §5.3 where they differ)

Programs: public/learn-code/responsible/literature.py (generator and readers; the generator and
its random stream are lit.py's, renamed) and final_run.py.
- Grid: share that randomise and blind {.25, .10} x design bias {0, .07, .16, .30} x dull-result
  publishing chance {.02, .1, .3, .8, 1} x empty ticks {0, .5}: 80 cells; 2,000 records per cell
  and true effect (0 and 0.3, paired seeds); seed = 1,700,000 + 10,000 x cell index + run.
- The bar tuned where the truth was known: 0.20 SMD, unchanged (rule of §5.2).
- Readers: pool everything published; adjust by the published bias; checklist only; random pile of
  checklist size; registered only; random pile of registered size; checklist and registered; trim
  and fill; precision-effect test (Deeper, outside its condition); largest study; say no; drawer
  opened (policy); limit.
- Success lines S1-S7 as in §5.3 (anchored cell share .25, bias .16, chance .1, no empty ticks;
  in S6 "every publishing chance < 1" is .02, .1, .3, .8 with both empty-tick settings), plus:
  - **S8** Sena-near cell (chance .8, bias .16, share .25): adjust by the published bias false go
    <= .06 and true go >= .90; at bias .30 its false go >= .15. *(pilot .032, .982; .338)*
  - **S9** share .10, chance .8, bias .16: checklist true go <= .30. *(pilot .220)*
  - **S10** chance .8, bias .16, share .25: share of studies unpublished between .10 and .20.
    *(pilot .154; Sena 13.6 %)*
- If a line fails it is printed as failed; seeds and settings are not changed.
- Budget: 10 processor minutes, ask at 8 (pilot 4: 16,000 records in 17 s).


## Finals (run 27 Dec 2026, after the response above; nothing changed afterwards)

Programs: public/learn-code/responsible/literature.py, final_run.py. Raw results: finals-q025.json,
finals-q010.json (full digits), lab_records.json. Judged by `final_run.py judge` -> finals.txt:

```
S1 PASSED: pool everything published, false go 0.3845 (needs >= .20)
S2 PASSED: checklist false go 0.0585 [0.0490, 0.0697] against random pile of its size 0.1315 [0.1174, 0.1470]
S3 PASSED: bar tuned where the truth was known: false go 0.0495, true go 0.9060 against checklist 0.4060
S4 PASSED: bias .30: tuned bar false go 0.2580, checklist 0.0380
S5 PASSED: bias .30, empty ticks .5: checklist false go 0.1850
S6 PASSED: drawer opened minus pooled published, smallest over bias >= .16: +0.0150 (needs >= -.02); bias 0: drawer opened 0.0165, pooled published 0.0625
S7 PASSED: registered only: bias 0 0.0170; bias .16 0.1090 against checklist 0.0585
S8 PASSED: publishing chance .8: adjust by the published bias, false go 0.0245, true go 0.9895; at bias .30 false go 0.3380
S9 PASSED: share .10, publishing chance .8: checklist true go 0.2180 (needs <= .30)
S10 PASSED: publishing chance .8: share of studies unpublished 0.1538 (needs .10 to .20; Sena et al. 2010: 214 of 1,573)

10 of 10 success lines passed
```

**All ten success lines passed.** S2 passed narrowly (checklist false go .0585 against the line's .06).

Anchored cell (share .25, bias .16, one dull result in ten): pool .385/.994; bar tuned where the truth
was known .050/.906; adjust by the published bias .138/.969; checklist .059/.406; random pile of its
size .132/.599; registered .109/.725; both .017/.136; trim and fill .338/.985; PET .024/.059; largest
.163/.402; drawer opened .405/1.000; limit .026/.993. Sena-near cell (chance .8): pool .383/1.000;
adjust .025/.990; checklist .019/.490; bar .000/.896; drawer opened .406/1.000; unpublished studies
.154, animals .154. Share .10: checklist true go .223 (chance .1) and .218 (chance .8).

Observations made after the finals and printed as such on the page or in this record:
- With no drawer (chance 1, bias .16) the adjusting reader says .028/.996. The page uses this cell
  to support the sentence that what the adjusting reader misses at one in ten is the drawer's push.
  The cell was in the fixed grid; the sentence was written after reading it.
- The eight saved records per setting give the counts printed in the lab paragraph (6 of 8 at bias
  .30 and chance .1, none at bias 0, 3 at .16 and 8 at .30 with chance .8).
- The library route (statsmodels 0.14.6 combine_effects, method_re="dl") reproduces our pool on the
  record of section 5 to 1.1e-16 (library_route.py, library_route.stdout.txt).

**Processor budget** (limit 10 minutes, asked at 8): pilots about 0.8 min; final call share .25:
4.0 min wall clock; final call share .10: 4.75 min wall clock, run after the coordinating session's
yes. Total about 9.6 min, an upper bound (wall clock through the queue; the job's own user time is
not reported by the wrapper). No further simulation.

**Claim ledger additions (stage 2).** Macleod et al. 2015 re-read: the Results paragraph of the UK
institutions analysis gives "we identified 1,173 publications", randomisation 148 of 1,028 (14.4%),
blinding 201 of 1,165 (17.3%), sample-size calculation 16 of 1,168 (1.4%), and "Only one publication
reported all four" in the same paragraph [q]. The fetch tool also reported that the paper's Table 1
comparison text attributes 201/1165 to randomisation; the page follows the Results paragraph.
Practice 1's fictional paper, practice 4's fictional code and the noticeboard are invented.

**Changes made while building, each checked in the browser or by check_claims.py:** "no less than at
one in ten" became "about as often as at one in ten" (.383 against .385); "close to saying no"
became "a long way towards saying no" (true go .218 to .223 is not close to 0); the reason given
for the precision-effect test's low true go was removed (untested); the limit row was added to both
reader tables; "about five times Sena's estimate" now says it compares a share of animals with a
share of experiments; the section heading lost the word "version".

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it
needs (of the eleven: thing itself, cut-away, zoom levels, process step by step, system in context,
flow, timeline, scale, comparison, map of relations, data plot), what shows it before this pass, and
what is added. Kit components are imported by path from `anatomy/`; no kit file is edited.

| object or process (section) | views it needs | shown before | added or changed in this pass |
|---|---|---|---|
| the coated electrode in a rat's brain, the claim the whole page is about (opening) | thing itself; zoom levels (animal, cortex, cells round the shank); system in context | none (words only) | **ClaimFigure**, new: a rat with a head cap (Rodent), zoom to a slab of cortex (CortexSlab) holding the shank (Microwire) with its coating, pyramidal neurons near it (Pyramidal), reactive astrocytes and microglia round it (Astrocyte, Microglia). No numbers. |
| the club's noticeboard, cards, the drawer (§1) | thing itself; comparison (pinned against never pinned) | NoticeboardFigure (cards as rectangles on a board) | changed: the board drawn as a pinboard (frame, a pin on every card) and the drawer as a drawer pulled open (front, handle, cards inside). |
| the coin, blind measuring, registration card, bench rig (§1) | process | in words; the same repairs are drawn for the rat study in §5 | none in §1 (the real study's drawing carries them); text points forward. |
| the question ladder and what answers each rung (§2) | thing itself at each rung; map of relations (order of rungs) | LadderFigure: rails and text only | **LadderFigure redrawn**: each rung carries the real thing that answers it: a printed record, a computer running a simulation (Monitor), a beaker of warm saline with the electrode (ElectrochemCell), a slice of human cortex in a dish (CultureDish 'cortex'), a rat (Rodent), a person (HumanFigure). |
| who must agree, by place, with dates (§3) | map of relations | JurisdictionFigure: a text tree from one rat | changed: branches for Directive 2010/63/EU Art 4, ASPA 1986 s.2A and the PHS Policy (all now read) added; the rat drawn larger; caption rewritten (no "not read" for PHS). |
| which animals each text reaches (§3) | comparison (texts × species); thing itself (the animals) | in words, and one AWA branch | **CoverageFigure**, new: rat, mouse, zebrafish larva, squid, fly drawn (Rodent, ZebrafishLarva, Squid, Fly), and under each a mark per text: AWA 2132(g) (excludes purpose-bred Rattus and Mus; others not stated by the clause), PHS Policy ("any live, vertebrate animal"), Directive 2010/63/EU Art 1(3) (live non-human vertebrates including independently feeding larval forms; live cephalopods). |
| UK licences and harm-benefit analysis (§3) | map of relations | a branch of the tree | kept as a branch (the tree is the right view; a balance icon would only decorate). |
| ARRIVE report and its items (§4) | table | Table | none (a list is the real form of a checklist). |
| one rat study from animals to the record: allocation, implant, outcome reading, analysis, report, publication filter (§5) | process step by step; flow; comparison (coin against choice, blinded against knowing reader) | BiasPathFigure: a column of word boxes | **BiasPathFigure redrawn** as the real study: six rats; a coin splitting them into two cages (coated, plain); a rat with its implant; two microscope slides, one with its label covered (blinded) and one labelled "coated" (the reader knows); a report; the filter sending reports to a journal or a drawer. |
| the simulated record, pooling, go/no-go (§5–7) | data plot | RecordFigure, RecordLab, GoPlaneLab | unchanged (data views). DerSimonian-Laird pool is maths. |
| funnel, precision-effect line, trim and fill (§8 Deeper) | data plot (schematic) | FunnelFigure | unchanged. |
| tissue and data from a patient to research; the texts at each step (§9) | process step by step; flow; system in context | ConsentPathFigure: four word boxes | **ConsentPathFigure redrawn**: a patient (HumanFigure); the brain with a block of cortex removed at surgery (BrainLateral, a marked patch); the block as a slice in a dish (CultureDish 'cortex'); a biobank rack of tubes; research on tissue and data (a monitor). Texts placed at their step: HTA 2004 s.1 (read), Common Rule 45 CFR 46.102(e) (read), Taipei, Helsinki ¶32. |
| brain organoid (§9) | thing itself; comparison with what it lacks | words only | drawn in ConsentPathFigure's last branch as a small sphere of tissue in a culture well, enlarged, with NASEM 2021 Finding II.1 beside it. No size printed: no read source gives one (the NASEM reader refused WebFetch on 29 Dec 2026). No new component: an outline and a well need no landmarks. |
| approval, report, evidence on one project's time line (§10) | timeline | TimelineFigure | unchanged (a timeline drawn as a timeline). |

Maths and data plots (not drawings of things): the DerSimonian-Laird equation; the fixed-effect P(go)
formula; RecordFigure; FunnelFigure; the two labs; the reader tables.

## Source log, full pass (29 December 2026)

Findings file: the coordinator's `unread-sources/findings/responsible-animal-human-tissue-and-preclinical-neural-research.md`
(all read by Claude in Chrome on 29 Dec 2026; quotes there are verbatim). Use on the page:

| source | route, date | verdict | used on the page |
|---|---|---|---|
| PHS Policy (NIH OLAW), ss. II, III | Claude in Chrome, grants.nih.gov, 29 Dec 2026 | ADDS | §3 table row, §3 paragraph (rats and mice inside its definition; binds PHS-conducted or -supported work only), JurisdictionFigure branch, CoverageFigure row, §11 and the summary table. The hedge "may cover them" is gone. |
| 45 CFR 46.102(e) (eCFR) | Claude in Chrome, ecfr.gov, 29 Dec 2026 | ADDS | §9 new bullet (human subject includes identifiable biospecimens), ConsentPathFigure, §11. 46.101 and 46.104 named as unread on the page. |
| Human Tissue Act 2004 s.1 | Claude in Chrome, legislation.gov.uk, 29 Dec 2026 | CONFIRMS the HRA summary | §9 bullet now quotes s.1(1) and s.1(9) from the Act; the HRA is kept only for its summary wording and the territorial extent. |
| ASPA 1986 s.2A | Claude in Chrome, legislation.gov.uk, 29 Dec 2026 | ADDS | §3 table row, JurisdictionFigure branch, "In brief" and §11 lists of texts that ask the 3Rs question. |
| Directive 2010/63/EU | Claude in Chrome, EUR-Lex HTML, 29 Dec 2026 | CONFIRMS the Commission page and ADDS scope | §3 table row (Art 4, recital 10, Art 1(3)), JurisdictionFigure EU branch, CoverageFigure row (cephalopods in; larval forms once feeding independently). |
| NASEM 2021, Summary | Claude in Chrome, National Academies reader, 29 Dec 2026 | ADDS | §9 organoid paragraph (Findings II.1 and IV.1, quoted briefly), ConsentPathFigure organoid branch. No organoid size: none read. |

Still unread and named on the page in Technical references with what each would have checked: the
Human Tissue Authority's pages; the Human Tissue (Scotland) Act 2006; 45 CFR 46.101 and 46.104; ASPA
s.1; 21 CFR Part 58. Sources in the ledger above that the page never relied on (FDA Modernization Act
2.0, Macleod 2008, Hyun 2020, Kataoka 2024, Hair 2019) stay off the page.

Every [source] tag is now "[source: <name>]" linked to an `id="ref-..."` entry in Technical references;
check_claims.py section 6 checks the links both ways.

Unread texts linked on the page on 30 Dec 2026 (HTA site, HT(S)A 2006, 45 CFR 46.101 and 46.104, ASPA s.1, 21 CFR 58); still unread.
