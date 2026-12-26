# PAC-Bayes Bounds for Meta-Learning

## Author record

25 December 2026. Design, sources, the design review, the author's answer to its 13 points and the frozen final plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-pacbayes.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-pacbayes-reading-flow/`
- Lab model and results: `src/learn/data/meta-pacbayes-model.js`; `src/learn/data/meta-pacbayes-results.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/meta-pacbayes/`

### Results on the page

| Matter | Runs | Outcome |
|---|---|---|
| Exact errors, 174 learners | sum over 75,582 notebooks | best .0851 (8 walks), .0909 (7 walks); limit 3 for all .1775; simulation of 200,000 dogs within 2.7 standard errors (limit fixed beforehand: 4) |
| Promise, sharper bound against hidden walk | 2,000 kennels a size, 1,000 at 1,000 dogs | 5 dogs .99 / .87; 10 .93 / .68; 20 .79 / .50; 50 .60 / .33; 100 .48 / .25; 200 .39 / .19; 1,000 .27 / .13. Hidden walk lower in 100% of the kennels at each size |
| Broken promises | 13,000 kennels, and 10,000 more with 100 dogs | 0; below .03% for the 10,000 |
| One vote a dog, exact | none needed | 2.0, 4.5, 4.7% at 20, 100, 1,000 dogs |
| One vote a walk | 40,000 kennels each | 9.7% [9.5, 10.0]; 26.4% [26.0, 26.8]; 26.0% [25.5, 26.4] |
| One dog alone, split minus all walks | 40,000 dogs | +.013, -.016, -.038, -.040 at 10, 20, 40, 80 walks: level by the rule fixed beforehand at 10 and 20 only |
| Prior chosen after looking | 400,000 | 11.0% [10.9, 11.1]; paid for: 0 |
| Practice 6 | 1,000 kennels a size | bound .925 to .863, .677 to .631, .489 to .468; hidden walk worse |

### What changed after the design review

- All 13 points; the first pass has two distributions, a list and ln G. Nine sections. The old section 6 stands in section 5.
- One limit was added to point 2: for one rule picked from seven, good shares only draw level with the plain list (.559 against .556 from the shares drawn in the figure). The page says that shares pay off for spread shares, endless lists and many tasks.
- The .1775 line is gone from the drawings; true errors are marked "known to us only". In the kennels lab the truth is the subject.
- Drawing F6 became lab 2.
- The page says that the list was lengthened from 110 to 174 after trial runs.

### Checks

- `test_meta_pacbayes.py`: 7 tests pass.
- `check_claims.py`: labs against Python on all 7,735 and 180 states, largest difference 6e-15; exact limits 9e-13; printed tables against the runs; practice 2 to 4 recomputed; no practice answer in the body (0.342 also occurs as a published bound).
- `browser_check.cjs`: 390, 768 and 1280 px, measured root 16 and 32 px, on the last build: no page overflow, no page errors, no line through a label, all labs with drawing and controls inside one window except lab 1 (three sliders) at 768 px with 32 px type (897 of 1,024) and 1280 px with 32 px type (835 of 900), which are close to the limit. Long program listings scroll inside their own box. Every drawing was looked at; the drawing list with collisions found on the first build (floors, stairs, dots, rival, one dog, price lab) was corrected.
- `check_page.mjs`: page text, links, 15 lab states far from the opening one.
- The shortened code in section 7 was run against `bounds.py` in three cases: equal.
- `npm run check:content` passes; it covers articles, not lessons.

### Sources

Read as page text or PDF text: Maurer (theorem 1, lemma 3), Pentina and Lampert (theorem 1), Amit and Meir (theorem 2), Zakerinia et al. (theorem 3.2, section 5.1, caption of figure 1), Farid and Majumdar (table 1, section 5.1), Dziugaite and Roy (table 1), Foong et al. (abstract, introduction, corollary 2), Alquier (lemma 2.2, theorem 3.2). Their proofs were not checked. Table 1 of Farid and Majumdar notes that the 1.05 lacks the sample convergence bound of the other two.

### Limits

- One invented world with seven rules. The page does not say that bounds are useless for networks.
- No code of the papers was run. "We know of no common library" rests on our knowledge and one web search, not on a systematic one.

## Closure (round 1, 25 December 2026)

**Verdict: NOT ACCEPTED, two blocking defects, both a matter of a few sentences.** Independent reviewer. Page read from the copy on port 7638 (build start 21:39:48; no topic source is newer). All 33 hashes in `ledger-row-proposal.json` match.

### Blocking

1. **Section 2, what the sharper form is.** The page asks "how large may the true error be, if eight walks without an error should still happen in at least 5 of 100 cases?", calls the answer Chernoff's form and says that with some errors "the question is the same and the sum is longer; our program does it". It does not. With errors that question has the exact binomial limit as its answer (`binomtest`, used only in section 6). `largest_error` in `bounds.py`, and every "sharper form" on the page, inverts kl(seen, true) <= ln(1/delta)/n, which is a looser limit. The two agree only at zero errors. One error in eight walks: exact 0.471, sharper form 0.537; two errors: 0.600 and 0.673. This is on the short route and contradicts section 6, where the exact limit is a separate tool. *Fix:* keep the zero-error sum, then say that with some errors on the walks Chernoff's form is a safe limit in place of the exact one, a little larger, found by a formula that the deeper part of section 4 gives; remove "the question is the same and the sum is longer; our program does it".
2. **Section 8, table of published bounds, row Farid and Majumdar.** "earlier bounds 0.342 and 1.05" stands under "Bound" and beside 0.221. The paper's footnote 2 to table 1 says that the 1.05 was computed without the sample convergence bound that the other two include, and that it therefore carries no guarantee (it would be similar with it). Only this review file said so. *Fix:* say it in the row or in the paragraph under the table.

### Verified

- **The bound, line by line.** Both roots, ln(4 sqrt(n)/delta), half of delta for each gap, ln G in both, prices summed in the first only, list and shares fixed beforehand, the sharper form from the same event, the unequal-chances step, ln 29 (0.482): right. Program, shortened code and text agree, apart from blocking point 1. The assumptions stand under the statement.
- **Own code (own sampling, own inversion with a root finder, other seeds).** Medians, square root / sharper / hidden walk:

| Dogs | Kennels | Mine |
|---|---|---|
| 5 | 1,500 | 1.51 / .99 / .87 |
| 10 | 1,500 | 1.14 / .93 / .68 |
| 20 | 1,500 | .88 / .79 / .50 |
| 50 | 1,000 | .64 / .60 / .33 |
| 100 | 600 | .51 / .48 / .25 |
| 200 | 40 | .42 / .40 / .20 |
| 1,000 | 10 | .29 / .27 / .13 |

  The last two are small checks; .40 and .20 against the page's .39 and .19 are within their noise. Hidden walk lower in every kennel, nothing broken; the same in all saved runs. Best learner .085 (8 walks), .091 (7).
- One vote a dog, exact: 2.0, 4.5, 4.7%. Every walk counted: 9.9, 26.0, 25.5% (page 9.7, 26.4, 26.0). Prior chosen after looking: 11.0%; paid for: 0.
- Hand example .433, .312, .556, .461, .646, .566; delta at 50% gives .456; endless dogs .408.
- **Practice.** 1 to 5 solved, answers right. 6 with other seeds (1,500, 600, 50 kennels): .922 to .861, .678 to .630, .492 to .470; hidden walk .500 to .514, .246 to .264, .131 to .143. No answer in body, drawings or lab states; .342 in the body is the published bound.
- **Reruns:** `bounds.py`, `dogs.py`, `kennels.py votes`, `walks.py void` and the tests print exactly the saved output.
- **Papers, from the PDF text:** Zakerinia et al. theorem 3.2 and their 10 and 20 tasks; Amit and Meir theorem 2 with both denominators; Pentina and Lampert theorem 1; Maurer lemma 3; Farid and Majumdar table 1. The page presents its bound as its own, and its words about these papers are right. Foong et al.: abstract only.
- **"We know of no common library":** acceptable. It states what we know, not that none exists; one more search found none.
- **Worthless on the spot:** yes for the hand example, the mild learner, the main table (with .48 as "next to nothing"), the hidden walk at 10 and 20 dogs and the one-dog table. "Seven walks, not eight" stands in the column heading, right after the table and in the sentence to sign.
- **All 13 points of the design review** are on the page.
- **As a learner:** one plain story. The answer is plain, unmarked, in sections 5, 7 and 9. The short route defines prior, posterior, KL as price, hyper-prior and hyper-posterior; the deeper parts can be skipped. The hardest place is the two-root formula in section 4; the drawing after it helps. I would not have stopped.
- **Labs:** price lab in 7 far states equal to my own calculation; gaps lab read in 11 states against the formula's behaviour and the author's tables; kennels lab in all 6 settings.
- **Price lab at 32 px type:** usable. Drawing to last control 611 of 844, 897 of 1,024, 835 of 900; the largest gap from a control to the drawing is 355 and to the text 195, well inside the rule.
- **Browser:** 390, 768, 1280 at 32 px and 1280 at 16 px: no page overflow, no label faults, no errors; every drawing looked at, except that the 1280 px set at 32 px was looked at for the price lab only. Font files held back and then released (390 and 1280, normal type): no overlap or overflow before or after. Links exist in the navigation. CSS braces balance.

### Minor

1. Both labs attach the verdict to the sharper form only. The gaps lab opens with "Promise 0.53, sharper form 0.49, only a little better than a coin": say that 0.53 is worthless.
2. Section 4, general form: say that R and R-hat are then averages over the learners drawn from the shares after.
3. Section 8: "Later the split promises more" can be read as a higher number; say "promises less error".
4. Section 5: "With few dogs this does not happen" holds for the sharper form. With the square root, 66% of the kennels with 50 dogs already pick a learner that does not adapt.
5. README lists `practice_spread.py` with "try the task first", and its output lies beside it. Acceptable for a coding task.

### Not checked

`kennels.py promises`, `walks.py more` and `walks.py alone` were not rerun, so the tables by number of walks and for one dog alone were only compared with the saved output. Dziugaite and Roy's table values and Alquier were not reread. Proofs in the papers were not checked.

## Corrections

By the author, after closure round 1. Each point was checked first; all hold.

1. **Sharper form (section 2).** Own calculation: one error in eight walks .537 against the exact .471, two .673 against .600, none .312 for both. The page now says: exact without errors, otherwise Chernoff's form, a safe limit and somewhat larger, with the first pair of numbers. The formula for one rule and for a list, kl <= ln(1/delta)/K, was not in the deeper part of section 4 and now is. Search for the same claim in page, labs, programs, README and data record: no other place; the comment of `named_beforehand` in `bounds.py` now states the difference. No calculation changed.
2. **Farid and Majumdar (section 8).** Footnote 2 of their table 1 reread in the page text: the value was computed without the sample convergence bound, does not carry a guarantee, and would be similar with it. The row says "without a guarantee", the paragraph under the table says why.
3. **Labs.** The price lab and the gaps lab judge both promises, as printed. The gaps lab opens with "Promise 0.53, worthless; sharper form 0.49, only a little better than a coin".
4. **General form (section 4).** R and R-hat are averages over learners drawn from the shares after.
5. **Section 8.** "With more walks the split promises less error."
6. **Section 5.** Recounted in the saved runs: up to 20 dogs every pick adapts, in both forms. Picks that do not adapt: square root 66% at 50 dogs; sharper form 0.1% at 50 and 32% at 100. The page gives 66% and 32%.
7. `check_claims.py` writes no file (now also no bytecode) and covers the numbers of points 1 and 6. The tests and `bounds.py` print the saved output.

Layout after the corrections: 390, 768 and 1280 px, measured root 16 and 32 px. No page overflow, no page errors, no line through a label; the lab readings and the changed places were looked at. Three sentences were polished after that run; the last build was then checked at the same six settings for overflow and at the changed places. At 390 px with 32 px type the short program listing scrolls inside its box.

## Closure recheck (round 2, 25 December 2026)

**Verdict: NOT ACCEPTED, one blocking defect, one sentence, introduced by the correction.** Build start 22:27:25; the newest topic source is from 22:21:25. All 33 hashes match.

### Blocking

**Section 4, deeper part, the new formula for one rule.** Printed: "kl(R-hat || R) <= ln(1/delta)/K with a chance of at least 1 - delta". As printed this is false. Chernoff's bound with ln(1/delta) covers one side only: kl is also large when R-hat lies far *above* R, and that chance comes on top. Exact sums over the binomial for K = 8 and delta = .05: at R = .3125 the printed inequality fails in 6.4% of cases, while the one-sided statement fails in at most 5.0% over all R. With delta/7 = .00714: .92% against .71%. The programs are right, because they only use the upper limit.
*Fix:* state the limit and not the inequality, for example: "With a chance of at least 1 - delta, R is at most the largest value that satisfies kl(R-hat || R) <= ln(1/delta)/K." delta/7 then follows for the list of seven. The PAC-Bayes line above it, with ln(2 sqrt(n)/delta), holds on both sides and stays.

### Closed

- Round 1, blocking 1: section 2 is right (.312 exact without errors; .537 beside .471 for one error; own calculation). `named_beforehand` and `picked_from_list` in `bounds.py` compute the limit with ln(1/delta)/n and delta/rules, equal to my root finder (.312, .537, .673; list of seven .461, .659); output as saved.
- Round 1, blocking 2: row and paragraph on Farid and Majumdar say what footnote 2 says.
- Labs: both promises are judged as printed, in 7 states far from the opening one, at two font sizes.
- General form: the averages over learners are stated. Section 8: "promises less error".
- Section 5, own count in the saved runs: no pick without adapting at 5, 10 and 20 dogs in either form; square root 1,323 of 2,000 (66%) at 50 dogs; sharper form 641 of 2,000 and 3,162 of 10,000 (32%) at 100, and 2 of 2,000 at 50.
- Layout at 390, 768 and 1280 px with root 16 and 32 px: no page overflow, no label faults, no broken words, no page errors, no formula errors; drawings, labs and changed places looked at in all six settings. The short program listing scrolls in its own box at 390 px with 32 px type, as before.

### Not checked in this round

Unchanged parts, late fonts, and the runs not repeated in round 1.

After round 2 (coordinator): the one-rule formula in section 4 is now stated as an upper limit ("R is at most the largest value that satisfies ..."), as the reviewer required. No program changed. Hashes renewed.

## Closure recheck (round 3, 25 December 2026)

**Verdict: ACCEPT.** Build start 22:41:32; the newest topic source is from 22:41:05. All 33 hashes match.

- Section 4, deeper part: the one-rule bound is now an upper limit on R ("at most the largest value that satisfies kl(R-hat || R) <= ln(1/delta)/K"). Right: over all R the chance of exceeding it is at most delta (exact sums of round 2: at most 4.99% for K = 8 at 5%, .712% at delta/7 = .714%). The two sentences after it are right too: it is the sharper form of section 2, and delta/7 serves the list of seven, as `bounds.py` computes.
- No other place states a one-sided bound as if it held on both sides. The other promises on the page are written as upper limits on R. The two kl lines with 2 sqrt(n)/delta come from the lemma and hold on both sides.
- Shown at 390 px with root 16 and 32 px: formulas whole, no page overflow, no formula or page errors.

Not checked again: everything unchanged since round 2. The limits named in rounds 1 and 2 stand.
