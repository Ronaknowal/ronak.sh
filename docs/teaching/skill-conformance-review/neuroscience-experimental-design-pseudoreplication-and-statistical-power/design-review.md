# Design review (27 December 2026)

Row N13, `neuroscience-experimental-design-pseudoreplication-and-statistical-power`. Neuro, round 12.
Read: research.md and pilots/, neuro-brief.md, resume-rulings.md, neuro-terms.md, N3's page and program (LAMBDA = 6, [source: Yger et al. 2018]), and the designs of N7, N8, N9, N16 and N17.
Checked by hand:
- the hand rule: design effect 10.8 → .551;
- D6: .500 → .684 and 104.25 → 90.27 µV at λ = 5;
- the ceiling at n_A = 3: about .11;
- the paired design at σ_S = 0 and six animals: about .65.

All agree.

**Verdict: REQUIRED CHANGES (5).** A clear, well-ordered design. The simple rival (the animal-means test) is already central, and the matched-false-positive comparison is labelled a limit, as required. The changes are small.

## Required

1. **λ is N3's 6, not 5.** D6 says "λ times the floor, N3's rule", with λ = 5. N3's program and page use LAMBDA = 6. Use 6, so that c = 72 → 54 µV with the floor at 12 → 9, and recompute share and mean. Or state that a different multiple was chosen and why. Round 3 reserves λ for N3's multiple.
2. **Labs leak practices 2 and 3.** Lab L1 shows the cell-level test's false-positive rate for any ICC and cell count; at ICC .1 and 25 cells it prints practice 2's answer. Lab L2 computes exact power for any σ_A, σ_C, effect, cells and animals, so it prints practice 3's answers. Either restrict the labs to grids that miss the practice settings, or change the practices to ask for what the labs do not show: the noncentrality by hand, the code, or the effective number of cells. Search lab states for every answer in stage 2.
3. **The budget: compute the balanced fits in closed form** (open question 2). D4 is your own result: in balanced data, REML is the ANOVA estimate whenever σ̂_A² > 0, and lmm_t equals means_t. F1 and F2 are balanced: about 34,000 statsmodels fits at about 0.05 s, roughly 28 processor minutes before the bootstrap. Compute lmm_z and lmm_t there from the closed form (truncation at 0 handled as in D4), and check it against statsmodels on 200 data sets per cell (share of differing decisions printed). Keep statsmodels for F5 (unequal cells), about 18,000 fits. Then 20 processor minutes is enough: ask at 16, and time one F5 cell first. If the closed-form check fails anywhere, stop and report before using 40.
4. **Name the degrees of freedom in F5.** lmm_t uses 2n_A − 2 in unequal designs too, where Satterthwaite's value differs. Say on the page that this is the between-animal (containment) count, a deliberate choice for a treatment assigned per animal. No Kenward–Roger arm is needed (open question 4). If F5 shows lmm_t ahead of means_t, write "with between-animal degrees of freedom" in that sentence.
5. **The ICC sets the headline: show its range in the opening.** ".56 to .60 instead of .05" holds at ICC .2 [choice] and 50 cells. The hand rule gives the whole curve. In the opening, print the rate at ICC .05 and .5 beside .2 (F1 has them), so the number is not read as a property of rats.

## Rulings on the author's open questions

1. Lazic 2010: the coordinator ruled that a 503 is not a refusal. The abstract via Europe PMC may be used; keep "abstract only" in the ledger.
2. Budget: change 3.
3. *Sampling, Measurement & Experimental Design* as a catalogue prerequisite: recommended. The page leans on its design effect (§5–6) and blinding (§8–9). The edit to neural-expansion.js is the coordinator's (listed in round 12). Until it is made, the page reminds both in one line each, with links.
4. Small-sample correction arm: not needed (change 4).
5. Border with N3: confirmed. N13 uses N3's audible set and threshold rule as published (λ = 6, change 1) and adds no physics. "Unit" alone stays N3's word; your "experimental unit" and "observational unit" in full are right.

## Overlap with N17 (settled in round 10, binding on both)

- N13 owns pre-registration as a practice: the dated plan, confirmatory against exploratory, the stopping rule. It also owns the experimental unit, power and how many animals.
- N17 owns the drawer, pooling a record, publication bias, ARRIVE as a reporting standard, and approval against report against evidence. N17 uses registration only for its property of being reported whatever it found.
- N13 computes no pooled-literature false go (the design does not) and may quote ARRIVE item 1b's definition of the experimental unit.
- Button et al. 2013's sentence on low power and true effects may stand. The drawer stays N17's.

## The matched-false-positive comparison

Checked: F2 and pilot 3 label it **a limit** (its cut-off is read from the true null), never a usable method. Keep that label in the table heading itself, since a table becomes cards on a phone.

## Optional

- Practice 5 (decoding splits) is a good transfer item. Keep it.
- In the opening, the no-model rival ("repeat the study in new animals") could carry the darts twin ("new players").
