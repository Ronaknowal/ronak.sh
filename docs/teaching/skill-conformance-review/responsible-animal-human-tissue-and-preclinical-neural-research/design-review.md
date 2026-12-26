# Design review (27 December 2026)

Row N17, `responsible-animal-human-tissue-and-preclinical-neural-research`. Neuro, round 10.
Read: responsible/research.md and pilots, neuro-brief.md, resume-rulings.md, neuro-terms.md, the published pages, and the designs of N7, N8, N9, N13 and N16.
Checked: the wording of 7 U.S.C. 2132(g) as quoted (matches the statute's text); the ARRIVE 2.0 Essential 10 and Recommended Set item numbers (14 ethical statement, 19 protocol registration); formula 4.2 at q = .25, n̄ = 7.5, K = 60.

**Verdict: REQUIRED CHANGES (12).** The rules sections are well read and dated. The simulation is honest about its arms. The changes concern legal sentences that are stronger than their sources, a drawer far larger than the one sourced figure, a rival that was told the truth, and leaks.

## Required: the legal and ethics content

1. **"Every rule we quote asks the same opening question"** (answer, point 1) is too broad. The AWA definition and the Declarations of Helsinki and Taipei do not ask the 3Rs question. Restrict it to the sources that say so (NC3Rs, the European Commission page, FDA's guidance) and name them.
2. **The US/UK contrast in the opening must carry its gap in the same sentence.** Printed alone, "the AWA excludes purpose-bred rats and mice, while the UK requires three licences" suggests that such animals are unregulated in the US. Add, in that sentence: "other US rules, which we have not read (for example the PHS Policy), may cover them". Use gov.uk's own words: "procedures using living animals", not "a living *protected* animal". "Protected animal" is a term of the Act, which you did not read.
3. **Human Tissue Act: no "only if".** Write the HRA's words: tissue from the living "may be" stored and used for research without consent if the research is ethically approved and "the researcher cannot identify the donors". Say that other provisions of the Act were not read. "Only if" is a legal conclusion the summary does not give, and that is advice.
4. **Every rule with jurisdiction and date.** The AWA row needs one: "the US Code as shown by law.cornell.edu on 27 Dec 2026". So do the NC3Rs definitions (read 27 Dec 2026; no date on the page) and the European Commission page (date or read date). Keep "nonbinding" with every FDA sentence. Keep "an ethics statement, not a law" with Helsinki and Taipei.
5. **[para] stays unprinted until re-read:** Helsinki ¶21's "waste", ¶32's second half, Taipei ¶15, Kilkenny's 87 %/86 %, Hirst's 35 %. That is your open question 6, ruled yes. Quotation lengths: short fragments only; WMA asked for this.

## Required: the experiment

6. **The drawer is four to five times Sena's.** At the anchored cell (publishing chance 0.1), about two thirds of animals and studies are unpublished. Sena et al. 2010, a source you print, estimate about one experiment in seven missing (214 of about 1,573). Their own figure cuts against your setting, so print it beside every drawer number (round 3 rule). Also add, and anchor the opening's drawer sentence on, a publishing chance whose unpublished share is near Sena's. Your grid has 0.3; check what share it gives. "About two thirds of the animals" may appear only with its condition and Sena's figure in the same sentence.
7. **q = 0.10 over the whole grid, and both q in the opening** (open question 7). Macleod 2015 gives randomisation 14.4 % and blinding 17.3 % separately, so the joint rate is likely nearer 0.10 than 0.25. At 0.10 the checklist pile holds about two published studies, and the checklist reader may become close to "say no". That belongs in the opening if it holds. The finals cost is small (4 minutes estimated), so run all 32 cells at both q.
8. **`bar_0.20` was told the truth.** Its bar was chosen to keep the false go under .05 on seeds where the true effect is known to be 0, at the anchored bias. Nobody reading a real record can do that (brief: a rule computed from the world's exact plans is a limit). Rename it **the bar tuned where the truth was known** and say so beside every number. Then add the reader's version of the plain middle (brief: between filtering and nothing there is a plain middle):

   **adjust by the published bias**: keep every study, and subtract Hirst et al.'s 0.16 SMD [source] from each study that does not report randomisation and blinding, then pool.

   It is told a sourced number, not the truth. It is right at b = 0.16 and under-corrects at 0.30. Print it in every table, the opening, the answer and the closing table. "The plain rival wins at the cell it was set on" changes to say what each plain rival was told.
9. **The precision-effect test lies outside its condition.** PET needs a spread of study sizes, and your world has none (n from 5 to 10 per group). Do not rank it as beaten. Move it to Deeper D2 as "outside its condition here", or give the world a size spread for that arm only. The same applies to trim and fill if its assumption (a symmetric funnel) fails by construction: say so where it is printed.
10. **The opening's numbers must come back.** "Forty rat studies" in the question, but a literature publishes a median of 18 to 22 studies. Make the opening's count match the simulated record ("about twenty published studies of 60 attempted"), or simulate a literature that publishes 40.

## Required: practice and record

11. **Leaks.**
    - Practice 4's answer is printed on the page (the AWA quotation and the PHS gap). Replace it with a transfer item, such as a short **fictional** rule text: which animals it covers, and what it leaves open.
    - Practice 3: the combined reader's true go is in the table. Keep the expected count and a predicted standard error as the task, and the table as the check.
    - Practice 6: check that Lab B shows no "smallest bar" readout at bias .07.
12. **Move the record.** Copy responsible/research.md, lit.py, the pilots and this review into `docs/teaching/skill-conformance-review/responsible-animal-human-tissue-and-preclinical-neural-research/` before building. `fda_bci.txt` stays in the scratchpad and is deleted: it is a copy of a document.

## Rulings on the author's open questions

2. The catalogue's dead source links (braininitiative ethics and organoids). Replacements for neural-expansion.js, all served to you: the NC3Rs 3Rs page (nc3rs.org.uk), ARRIVE 2.0 (arriveguidelines.org), the WMA Declaration of Helsinki page (wma.net), and the ISSCR Guidelines page (isscr.org) for organoids. The edit to neural-expansion.js is the coordinator's to make (listed in round 10).
3. Overlap with N13 (now submitted). N13 owns pre-registration as a practice (what a dated plan contains, confirmatory against exploratory), the experimental unit, power and how many animals. N17 owns the drawer, pooling a record, publication bias, reading a record by its reported design, ARRIVE as a reporting standard, and approval against report against evidence. N17 uses registration only for its reporting property. N13 computes no pooled-literature false go (it does not). N13 may quote ARRIVE item 1b's definition of the experimental unit.
4. Overlap with N16. N16 owns species, scaling, external validity and van der Worp's translation points. N17 owns Sena 2010's publication-bias numbers: N16 drops them and links to you. N16 names the 3Rs in one sentence and links to you for definitions and rules. Your letters b and q stay in the program only, which avoids N16's *b*.
5. The simulated literature fits "rules and reasoning": the catalogue asks for preclinical evidence before human studies and "transparent reporting is not ethical approval". The rules sections (2–4, 9, 10) must stand on their own, and answer points 1 and 2 stay first.
6. Fragments only in a fetch summary: change 5.
7. q = 0.25: change 7.

## Optional

- Define SMD at first use (difference of means ÷ pooled SD). N13 does not define it.
- Drawing 3 (approval, report, evidence on one timeline) is the page's best answer to the catalogue's last step. Keep it early in section 10.

No legal or clinical advice is given anywhere in the design, and no procedure is described. Keep it so.
