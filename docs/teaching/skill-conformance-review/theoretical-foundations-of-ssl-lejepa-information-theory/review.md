# Theoretical Foundations of SSL (LeJEPA, Information Theory)

## Author record

25 December 2026. Design, sources, the coordinator's review and how each of its points was settled: `research.md`.

### What was built

- Page: `src/learn/data/topics/ssl-theory.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/ssl-theory-reading-flow/`
- Lab model: `src/learn/data/ssl-theory-model.js`; one table of 50 numbers for the last lab: `src/learn/data/ssl-theory-results.js` (written by `make_results.py` in this folder)
- Programs, output and tests: `public/learn-code/ssl-theory/`

The story: a camera is found on a ferry; can training on "same day" promise anything about "which island?" One test, "what does the score not notice, and would the reader?", is put to every score. Shared information fails; closeness and evenness hang on overlapping days; the spectral loss gives a promise, 2a / (1 - first rate left out); its conditions are broken one by one; the round bell and what it buys come last, marked "Deeper".

### Where the numbers come from

Nothing on the page comes from a trained network. The archipelago is a sum over twelve places. The large island is a formula or a sum over a grid. The table of the bell test holds 1,000 batches for each entry. Few days: 2,000 cards for each size.

Pilot networks (two starts for each setting) are described in `research.md` and left off the page: they were too few to say anything, and a full plan was far over the time allowed.

### Checks

- `test_ssl_theory.py` passes: the promise in 3,000 random worlds with places that are not equally common; descent ends at the slow questions; a turn is not noticed, stretching is; the pair table against two million simulated days; the fold against a million simulated photographs.
- `check_claims.py` with `check_labs.mjs`: 512 states of the two promise labs, 117 numberings, the clouds and 24 settings of the last lab against the Python programs; the main numbers of the page and the answers of practices 1, 3, 4 and 6 against fresh computation.
- Browser (`browser_check.cjs`, `late_and_far.cjs`, `check_page.mjs`): 390, 768 and 1280 px, each with the root measured at 16 and 32 px; 693 lab states for each of the six settings; fonts 2.5 s late at 390 and 1280 px, 16 px. No label on top of another, no overflow, no cut table, no broken word, no KaTeX or page error. The script reports strokes through the letters A, B, C in filled discs: the line lies behind the disc, looked at. Code scrolls inside its own box.
- From a lab control to the drawing at most 355 px, from the top of the drawing to the last control at most 759 px (1280 and 768 px, root 32); at 390 px and root 32, 534 px of 844.
- Looked at: all ten drawings at 390 and 1280 px (six again after the last change), all labs at 390 px, twelve far lab states at 390 px, theorem boxes and three tables. The first round found and mended: a ferry line hidden behind place 4, crosses for wrong answers lost among the strokes of the pass, striped point clouds, an untypical shuffled circle.
- `check:content` and `check:repository` pass. The page was last checked in a build with `scripts/build-one-lesson.mjs`; after that one half sentence was changed (section 6, "the good outputs cover up the two others") and built again without a browser.
- `check:site-build` not run (left to the coordinator).
- Formulas compared with the PDF pages as pictures: listed at the end of `research.md`.

### Limits

- The promise is our short form for answers of +1 and -1. Theorem B.3 of HaoChen and colleagues is wider and is stated with other symbols (their rates are 1 minus ours).
- "The lowest loss we found" on the circle: all orders with three island arcs were tried, the others only sampled (5,000).
- The fold is our own example. It shows that a false pair can pass the test and agree better; it says nothing about the best pair.
- Tschannen, Das and Chaudhari, and Klindt's appendix F were read as extracted text, not as pictures of the pages. The preprint of Das and Chaudhari is a month old and has not been checked by others.
- "In real data you do not see such a division" (section 5) and "this is the usual case" (section 7) are judgements, not results.

### Open for others

- Prerequisites and incoming links: named in the closing report.

## Closure (25 December 2026, round 1, independent reviewer)

**Verdict: NOT ACCEPTED.** Four blocking defects, all in text or one short program; the proof, the tables, the labs and the drawings hold.

### Blocking
1. **Section 5, "A stamp": the formula is wrong for the case described.** With twelve dates and twelve features kept, the first question left out has the rate 0.973, not 1. The formula gives 2 x 0.0129 / (1 - 0.973) = 0.952, more than the 0.889 that the average leaves. Division by 0 happens only with fewer than twelve features. "May keep only those" is also too weak: the twelve date questions are the twelve slowest. Fix: say 0.95, worth nothing beside 0.889, and (if wanted) that with fewer than twelve features the formula divides by 0.
2. **Few labels, section 5 question ("k = 256") and practice 6 (b): the result is not about the features of section 4.** Section 4 says that the loss returns each question multiplied by the root of its rate. The program uses the questions without that factor. With it, one named place on each island gives 12 of 12 with all twelve features in the open world (page: too little, "as with the marks", 6 of 12), and 10 of 12 with the pass at 0.005 (page: 6; k = 3 gives 11, k = 4 gives 10 either way). So "the smallest promise goes with the worst reader: the extra questions are noise" comes from taking the factor away. Fix: compute with the factor and rewrite both places, or name the features as "all made equally large", print both columns and say that the loss's own stretching removes most of the effect.
3. **Section 8 cannot be read on the route that the page recommends.** The first pass skips sections 6 and 7, but the table of section 8 uses "bell test" (three rows), "one common rate", "the fold" and "height is lost", explained only there. Fix: mark these rows as belonging to the deeper sections, or explain each in a clause before the table.
4. **Two theorem boxes leave out assumptions.** (a) Klindt and others, theorem 1: the paper's Gaussian world also needs that the partner's number is the rate times the number plus independent bell-shaped noise, and that the photograph shows the hidden numbers completely, so that an encoder can get them back. Bell-shaped numbers with a given correlation are not enough; the rates r, r^2, r^3 of the text need it too. (b) The promise: answers of +1 and -1, and pairs that work the same in both directions. Both stand only in the part "Why this is true", which the first pass skips.

### Minor
- Section 5: "the promise falls from 0.040 to 0.467": the number rises. Write "weakens".
- "In real data you do not see such a division" (section 5) and "so this is the usual case" (section 7) are printed as facts without a source. Mark them as our expectation or delete them.
- The page never says plainly that no number comes from a trained network (only the provenance file does). One sentence in section 8. No hint at trial networks was found.
- Section 7: "The more unequal the rates, the less the bell protects you" is not what the numbers show: at 0.7 and 0 the fold still loses. Limit it to this fold and a slow north.
- Section 3: "hardly ever separates an island" is supported by the number for all three islands (1 in 1,444). One given island forms an arc in 1 of 41 orders.
- Bell test table: "a quarter empty", 64 outputs, batch 128: 36.3% is one draw. Own code 45.3%; the lesson's function with 2,500 batches 39.1% and 42.8%. Print whole numbers and "about 40%", or use more batches.
- Few days: own code 0.356 and 0.162 for 12 and 25 days (page 0.366, 0.176). When a card falls into more than three parts, the three slowest questions are not unique. Two digits, or name the rule.
- Practice 6: the solution says nothing about the ferry share that it asks for (island C, pass 0.005: k = 3 at ferry 0; 4 from 0.005 to 0.05; none up to 11 at 0.1). Part (a) for "island C?" is already the table of section 5: take another question in the hint.
- Practice 3: "Other pairs would not help" holds while crossings go equally often to every other island. Say so.
- "Bit" is not explained here or in the opening lesson. One clause.
- Lab in section 6 opens on "north and its square"; north comes only in section 7.
- The LeJEPA demonstration (two bad outputs of 512) moved the points themselves; no network was trained. Say so.
- "Up to a turn" includes a mirror image (Klindt: any orthogonal Q; the spectral loss too).
- "A rate, and the pairing itself, must work the same in both directions" is hard to understand.
- Cards at 390 px: "12: 0.366" needs "12 days"; "notice?:" has two marks.

### Checked
- Own code (scratchpad/closure/ssltheory): rates, bits, all promised, found and average values; 4,000 random worlds with unequal places, no violation, ratio up to 1.000; circle -1.176, -0.715, and -0.738 as the lowest of a search over all orders with 40 starts; positions 0.578; fold 1.342, 1.199, 1.150; thresholds never, .087, .255, .404; continuous version 1.165 with test .0001; 0.109, 0.409, 0.091; the test table with new random numbers (last column with 250 batches, first two rows only).
- `archipelago.py` and `two_rates.py` rerun: output identical. The hint of practice 6 prints what the page says.
- 427 lab states read from the page; the 399 of the two promise labs and the rates lab against own calculation: none wrong. The other two labs read, not recomputed state by state.
- 390, 768 and 1280 px at 32 px, 1280 at 16 px, looked at; fonts 3 s late at 390 and 1280: no overflow, no cut table, no small label. Control to drawing at most 355 px at 1280 and 338 at 390.
- Papers, from the author's page pictures and extracted text: Wang and Isola theorem 1; HaoChen theorem B.3; LeJEPA lemmas 1 and 2, theorem 1, definition 2, algorithm 1, the 512 demonstration; Klindt theorem 1, 3.1.1, 5.2; Saunshi table 1, lemma 4.1, the CIFAR-10 test; Tschannen 3.1; Das and Chaudhari 2.1. Apart from blocking point 4 the page claims no more than they say. The preprint has its date and the word.
- All 18 points of the design review are on the page. All six practices solved.
- 16 hashes match; all sources are older than the build start; all linked ids exist. Contrastive Learning and other linked lessons are unfinished; the page reminds of what it uses from them.

### Not checked
- `bell_test.py` and `test_ssl_theory.py` were not run as a whole. Tian's proposition 3.1 and LeJEPA's appendix proofs were not read. Practice 6 has the only answer that partly stands in the body (above).
- One console message at 1280 px, ERR_NETWORK_CHANGED, came from the machine's network and did not return in five other loads.

## Corrections

25 December 2026, author, after round 1. All four blocking points and all minor ones accepted; each was computed again first. The numbers in "Author record" above are those of the first version.

### Blocking
1. **Stamp.** Now: a program with twelve features keeps exactly the twelve date questions; first rate left out 0.973, promise 0.95, worth nothing beside 0.889; division by 0 only with fewer than twelve.
2. **Few labels.** Computed both ways (`loss_features` in `archipelago.py`; a test lets descent with twelve features confirm that the loss gives the sizes with the root of the rate). One label on each island, places right of 12, loss sizes / equal sizes: open road k = 3: 12 / 12, k = 7: 11.3 / 8.5, k = 12: 12 / 6; pass 0.005 k = 3: 11 / 11, k = 4: 10 / 10, k = 7: 9.9 / 8.9, k = 12: 10 / 6. The page's own loss gives the first number of each pair. The k = 256 question and practice 6 (b) are rewritten: the loss keeps quick questions small, equal sizes bring the damage back. Same conclusion searched elsewhere: section 4 said that the reader does not mind stretching, now "a reader fitted with all the answers"; the closing table said "or labels are few" for shared information (deleted) and has the same condition for the spectral loss. Labs: none uses few labels. The table of section 2 (marks, 6 of 12) is about a code without a loss and stays.
3. **Section 8.** Two tables. The first holds sections 2 to 5. The second is marked "Deeper"; a paragraph before it explains bell test and fold, and its rows say "when all hidden properties change equally fast".
4. **Boxes.** Klindt: how a partner arises, and photographs that show the hidden numbers completely; the text of section 7 has the same. Promise: answers +1 and -1, pairs without a direction.

### Minor
- "Weakens"; both judgements marked as our expectation, not a result; section 8 says that no number of ours comes from a trained network.
- "The more unequal the rates" replaced by: this fold, slow north, much quicker height.
- Section 3: one given island 1 order in 41, all three 1 in 1,444.
- Bell test table: 10,000 batches with batch 128, 1,000 with 1,024, whole per cent.
- Few days: rule for equally slow questions (random mixtures of them), in program and text; 10,000 cards; two digits: 0.30, 0.13, 0.02, 0.00. The earlier 0.366 and 0.176, like the reviewer's 0.356 and 0.162, came from whatever mixture the solver returned.
- Practice 6: another question (island A or the far side of C), and the answer for the ferry share: k = 4 at 0 and 0.02, 8 at 0.05, none up to 11 at 0.1. Practice 3: condition on the crossings.
- "Bit" explained; the lab of section 6 names its clouds by their look and no longer offers the fold; LeJEPA's demonstration moved points; a mirror image counts as a turn; "pairs have no direction" replaces the hard sentence; full conditions in the headings that phone cards use; no colon after a question mark.

### Checks after the corrections
- `test_ssl_theory.py` passes with a new test for the sizes of the loss. `check_claims.py`: labs agree, practices agree, no number missing from the page; it writes nothing.
- Layout with all text changes: 390, 768 and 1280 px, root 16 and 32, 679 lab states for each setting, late fonts at 390 and 1280: no overflow, cut table, overlapping label, KaTeX or page error. After that only the twelve percentages of the bell test table and one double space changed; the page text, the numbers and late fonts at 390 px were checked again in the final build.
- Looked at (390 px): the Klindt box, four changed tables, three states of the lab in section 6.
- The page has 6,758 words by the same count that gave 6,253 before, over the aim of 6,500: the added conditions and explanations.
- Built with `build-one-lesson.mjs` only; dist deleted.

## Closure recheck (round 2, 25 December 2026)

**Verdict: ACCEPT.** The four blocking points and all minor points of round 1 are closed; no regression found.

- **Stamp:** first rate left out 0.973, promise 0.95 beside 0.889, division by 0 only below twelve features. Right.
- **Few labels:** own code gives 12 / 11.3 / 12 against 12 / 8.5 / 6 (open; k = 3, 7, 12) and 11 / 10 / 9.9 / 10 against 11 / 10 / 8.9 / 6 (pass 0.005; k = 3, 4, 7, 12). Own descent with twelve features from two starts ends at the sizes with the root of the rate (gap below 1e-13) and names 12 of 12. None of these k cuts through equal rates. No sentence, lab or practice still says that extra questions are noise.
- **Short route:** both closing tables can be read without sections 6 and 7; the second is marked "Deeper", and the bell test and the fold are explained before it.
- **Boxes:** compared again with HaoChen theorem B.3 and Klindt section 3.1.1 and theorem 1: all needs named.
- **Few days:** the rule for equally slow questions is clear and right. Own version with three other seeds: 0.296 to 0.300, 0.128 to 0.129, 0.019 to 0.020, 0.000.
- **Bell test:** whole per cent, agree with the output file; 41% agrees with the 39% and 43% of round 1.
- **Practice 6:** k = 4 (0.010), 4 (0.051), 8 (0.094), none up to 11 (0.120), at most 0.013 left; all confirmed. Practice 3 has its condition.
- **Lab of section 6:** three clouds named by their look; lab, text and `check_claims.py` agree (no number missing from the page). 421 lab states read again; the 399 of the promise and rates labs match own calculation.
- **Layout:** 390, 768 and 1280 px, each with root 16 and 32, and fonts 3 s late at 390 and 1280: nothing overflows, overlaps, scrolls or breaks inside a word; no page error. Looked at 390 (both), 768 (32) and 1280 (16).
- `archipelago.py` rerun: same output. 16 hashes match; every source is older than the build start (22:24:33).

**Minor, does not block:** README and provenance do not mention the new part 8 of `archipelago.py` (one label, two sizes) or the new test. I would keep the last question box of section 7: it is short and the only place that says what happens when the bell itself is the wrong target.

**Not checked:** `bell_test.py` and `test_ssl_theory.py` as a whole; the claim behind the new test was checked with own code instead. The 10,000-batch table was not drawn again.

After round 2 (coordinator): README and provenance now name part 8 of archipelago.py and the new test, the one remaining minor. Hashes renewed.
