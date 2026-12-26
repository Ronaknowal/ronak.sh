# Meta-Learning for NLP (Cross-Lingual Transfer, Prompt Learning): research and design (stage 1)

Row M45. Id `meta-learning-for-nlp-cross-lingual-transfer-prompt-learning` (module Meta-Learning, section "In Practice", status planned). 26 December 2026. Nothing is built. Author record, not an independent review.

This design was taken over from an author who was lost to a network outage in the middle of the pilots. What was found and what was done with it is in section 0. Pilot programs and raw outputs are in the session's `scratchpad/nlp-meta/` (programs) and `scratchpad/nlp-meta/out/` (outputs).

## 0. What was taken over, budget, and the limits of the pilots. Read first

**Found.** In `scratchpad/nlp-meta/`: the world (`shops.py`), a linear reader with hand-written slopes and its test (`reader.py`, `test_reader.py`), three training plans plus "one past shop" (`plans.py`), simple rivals (`rivals.py`), seven pilot programs (`p1` to `p7`), a page renderer (`pdfpage.py`) and eight rendered page images of five papers. **Not found:** any output file, any note, any `research.md`, any registered world. Nothing existed under this folder.

**Kept as it was:** the story (the sorting room of a chain of charity shops; it is not in the list of taken worlds), the world's blocks of words, the reader, the plans, the rivals, all seven pilots, the tuning world number 901. I ran the pilots that were needed again, because their numbers were lost.

**Added by me:** house styles in the world (section 5; the old world is reproduced exactly with `styles=0`, checked by comparing the output of pilot 1 before and after); the prompt (`prompts.py`, `test_prompts.py`); the counted table started from the past (in `p8_styles.py`); pilots 8 and 9.

**Processor time (22 minutes for design and lesson together; stop and ask at 17.6).**

| Runs | Processor time |
| --- | --- |
| Previous author, unknown. Assumed as instructed | 5.0 min |
| Slope tests, pilot 1 three times (world checks) | 0.1 min |
| Pilot 3 (old world, plans, twelve single shops, rivals) | 1.3 min (77.0 s by its own clock) |
| Pilot 8, first run, with twelve single shops. **Void**: the styles could be seen in the writing (section 5) | 3.5 min (207.7 s) |
| Pilot 8 after the repair; pilot 8 again with every list widened | 1.0 + 1.5 min (62.7 s, 90.9 s) |
| Pilots 6, 7, 9 (the confound) | 0.65 min (23.0 + 10.2 + 5.6 s) |
| **Used** | **about 13.1 of 22 minutes** |

4.5 minutes are left before the line at which the author must stop and ask. **The plan of section 7 does not fit into them** (it needs about 15 minutes; the cut plan written down there needs about 8.5). This is open question 1.

**Limits of every pilot number below.**
- One world each (world 0 for pilot 3, tuning world 901 for the others). Direction only. No final world was opened.
- Training settings were **not searched**: rate .01, decay .001, 1,200 steps, width 16 for every plan. The search of pilot 5 was written by the previous author and never run by me (cost). No arm was trained longer. So no sentence of the kind "plan A beats plan B" is claimed yet; section 6 gives differences as hints.
- The practising plans practised with 10 bags only and are scored from 0 to 100 bags (round 19 of the shared terms asks for mixed numbers; planned in section 7).
- In pilot 8 the fit settings of a new shop (pull, smoothing, strength of the past) were chosen on six new shops and every printed score comes from six other new shops of the same world. At zero bags there is nothing to choose with bags of the new shop, and the pilot simply took the first value of each list. For the counted table this matters (.944 with smoothing .03, .967 with .003). The finals choose the zero-bag settings on the tuning worlds.
- After the first run chose values at both ends of its lists (pull 100, strength 300, smoothing .03), all lists were widened for all arms and the run repeated. The largest change was for the counted table from own bags (.725 to .780 at 5 bags, .896 to .913 at 10). The smoothing at 5 bags is still at the low end (.003): the finals go down to .0001.
- Peak memory of one job was not measured. The largest array is 12 × 500 × 584 doubles (28 MB). Stage 2 measures it before queueing.

## 1. The question and its answer

**Question.** Languages make a natural set of tasks: each has its own data, and we know roughly which are related. Does it pay to treat them as tasks to practise on, or is it enough to train one model on all of them at once? And what decides which languages help which?

**Answer in plain words, as far as the pilots carry it.** Every line is a hint from one made-up world until the finals are run.

1. **A new language is read mostly through its relatives.** With no example of the new language, a reader trained on one related language reads it far above chance, and a reader trained on an unrelated one reads it at chance or below (.72 to .81 against .13 to .43 in pilot 3, chance .25). Take the relatives out of the past and nothing is left (.76 to .86 falls to .25 to .30 in pilot 6).
2. **Training on all at once is hard to beat, as long as the model may keep a small piece per language.** One answer for all past languages is the weakest network plan in the pilot. A shared reader with a small piece for each past language, with no practising at all, is close to the practised reader, sometimes ahead and sometimes behind (differences from −.03 to +.04 in one world). This agrees with the accepted Transfer Learning vs. Meta-Learning lesson: with few contradicting past tasks neither plan is reliably ahead.
3. **Practising buys a little, where the adapted piece is small and the examples are few.** With a prompt of 6 numbers per language, the practised reader was ahead of the unpractised one by .03 at 2 and 5 examples and by .01 from 10 on. With the whole last layer (68 numbers) there was no lead. Published work on real languages and on prompts reports gains of the same small size: 2.0 to 3.7 points without examples, with the helping languages picked on the test set, and 0.4 to 1.3 points with examples (section 8).
4. **A prompt is enough for a language that is like the past ones, and has a ceiling otherwise.** Six numbers were better than 68 up to 10 examples and worse from 20 on. For a language whose shared words mean something no past language meant, the prompt stopped at .86, the refitted layer reached .98, and counting the language's own examples reached .98 with 20 examples.
5. **A simple rival wins in this world.** A word table counted from the past books, corrected by the new language's own examples, with one dial for how much the past is worth, scored .97 with no example where the best network scored .91, and stayed ahead at every number of examples. For a language with a style of its own it was level with the best network with no example (.844 against .850) and ahead from 2 examples on. The network plans are compared with each other as *what each plan changes*; none of them is the best reader here. The page says so in the opening, in every comparison, in the answer and in the closing table.
6. **The confound.** "This language scores well because it is related to the training languages" and "because the model had already seen it or its near relatives" cannot be told apart from a table of real languages: closeness and amount seen go together. In the made-up world both dials can be turned alone. In the pilot the step from nothing to a little of its own tradition decided almost everything, closeness to the tradition decided the rest, and more text beyond the first 60 bags added .02 to .04. Lauscher and colleagues conclude for real models that the amount of text of the target language in pretraining is the stronger predictor of zero-shot scores on the higher-level tasks and typological closeness on the lower-level ones, and they say themselves that the two are correlated.

If the finals contradict a line, the line changes, and opening, answer, table and Readiness change with it.

## 2. Taught there, reminded here, new here

| Idea | Taught in | Here |
| --- | --- | --- |
| Task, family of tasks, past and new tasks, inner and outer loop | Meta-Learning Problem Formulation | one sentence and link; "a language is a task" is the new reading |
| K examples, support and query, chance level | Few-Shot Learning & N-Way K-Shot Setup | reminder. Here K counts examples of the new language, not per class, said once |
| Transfer against practising; one answer for all, own layer, shared layer plus correction; the result with 20 and 200 past tasks | Transfer Learning vs. Meta-Learning | its words are used unchanged; its result is quoted and not contradicted (answer 2); experiment not repeated |
| Gradient through an adaptation step; first-order version | MAML (Model-Agnostic Meta-Learning) | link. Here the inner step is a closed solve, so the slope is exact and short (section 4, D4) |
| Adapting few numbers (context parameters) | LEO, CAVIA & Latent Space Meta-Learning | one sentence: the prompt of this lesson plays the part of phi_i with few numbers |
| Soft prompts placed before the token vectors, prefix in every layer, what is frozen | P-Tuning and Soft Prompt Methods | link and its symbols (P, m). Not re-derived |
| Choosing among prompt, probe, adapter and fine-tuning with one label budget | Foundation Models as Few-Shot Learners | link only. This lesson does not choose among doors |
| Zero-shot transfer and its strict meaning, shared pieces worth little, measure every language by itself, choosing by target labels | Multilingual & Cross-Lingual NLP (XLM-R, mBERT, Low-Resource Transfer) | its words are used ("zero-shot" only when no labelled example of the target was used for anything, choosing included); results not repeated |
| One table of pieces for many languages | Vocabulary Design & Multilingual Tokenization | link |
| Counted word table, add-one smoothing | Naive Bayes & Probabilistic Classifiers | link; the table started from the past is new here |
| Weight K / (K + K_0) on the task's own mean | Meta-Learning Problem Formulation; Bayesian Inference & Conjugate Priors | the counted table from the past is the same formula in words (D3) |
| **New here** | | languages as tasks with a relatedness that is set and measured two ways; who helps whom without examples; the prompt as the adapted piece with its count of numbers and its ceiling; practising a prompt; the count rule from the past as the rival; the confound of closeness with amount seen |

## 3. The story, section by section

Eight sections. Each line gives the need, then the bridge to the next.

1. **A new shop joins the chain.** Opening story, visible paragraph. A chain of charity shops sends its donation bags to one sorting room. Every shop scribbles a few code words on each bag, in its own shorthand, and the sorter decides: shop floor, repair bench, textile recycling or waste. Twelve shops have left books of sorted bags. A thirteenth joins on Monday with a shorthand nobody in the room has read and ten sorted bags. Need: the question above, in the room's words. Said here already: in this room a counted word table wins, and what the networks are compared for. Bridge: before any plan, what does "the new shop is like an old one" mean?
2. **Shops as tasks, and two kinds of likeness.** A task is a data source with a loss (link): a shop's bags with their destinations. Three founding charities left three *traditions* of shorthand (Anchor, Beacon, Cedar); a shop follows its tradition closely or loosely (rho); and it has a *house style* that decides what the chain's shared code words mean. Two measures: shared writing, from unsorted notes; agreement, which needs a few sorted bags. Hand example with 6 words. Need: without a measure, "related" is a story told afterwards. Bridge: does the measure predict anything?
3. **No sorted bag yet: who helps whom.** Read the new shop with a reader trained on one past shop, for every past shop: a table of sources against targets. Same tradition helps, another tradition gives chance or worse (negative transfer, link to the transfer lesson). The two measures beside the scores. Published: X-MAML's picture of auxiliary against target languages, with its running text. Need: the reader should see relatedness do something before any method is named. Bridge: one helper is good; twelve books are there. How should they be used together?
4. **Five ways to use the past, and what each lets the new shop adapt.** One answer for all; a layer for each; practise the layer; a prompt for each; practise the prompt. The prompt defined in this reader, with its count: 6 numbers against 68 against 2,336. One fit worked by hand (two prompt numbers, three bags). Need: "practise or pool" is only a question once both are written with the same adapted piece. Bridge: now score them, with the rivals that learn nothing shared.
5. **The experiment: 0 to 100 sorted bags.** Main table and drawing; both families (networks, counted tables); what practising adds over pooling, per adapted piece; where the 6 numbers lead and where the 68 overtake; where counting the shop's own bags overtakes everything from the past. Lab B. Bridge: all these new shops had a style some past shop had.
6. **A style of its own.** The same table for new shops whose shared words mean something no past shop meant. The prompt's ceiling, by hand (a fourth way of matching is not a mixture of three) and measured. Looking up the best past prompt as the rival with zero fitted numbers. Bridge: so scores depend on what the past held. How much of a score is that?
7. **Related, or simply seen before?** Three readings of one zero-bag table that look alike: close to its tradition, close to its nearest past shop, tradition well covered. The cut that real languages do not allow: take the tradition out. The two dials turned alone (Lab C). Then Lauscher and colleagues with their own warning. Need: the reader will meet "typologically close languages transfer better" as a finding; this section shows what else the same numbers can mean. Bridge: what did the papers find when they practised on languages?
8. **What the papers found, and how to choose.** Own table: X-MAML, MetaPrompting, LangRank, prompt tuning, each with data, model, what was compared and what was chosen on which data. No difference taken across papers. Decision path. Then practice.

Deeper parts (skippable; nothing on the short route depends on them): the slope through the solve (D4); why the layer of 68 numbers needs more bags than the 6 (count of unknowns against equations).

## 4. Derivations and exact cases

**D1. Why one answer for all cannot use a word that changes meaning.** Two destinations, two styles that swap them, one word. Under style 1 the word is written with chance .8 for destination a and .2 for b; under style 2 the other way round. A table counted over both styles gives .5 and .5: the word says nothing. Condition: equally many bags of both styles and of both destinations. With three styles that match four destinations in three ways, the pooled word keeps only what the three matchings share. The page prints the pooled column for one word of world 901.

**D2. The prompt in this reader, and its count.** A note is described by d + 1 numbers, Z = [f E, 1] (f: share of each written word in the note; E: one row of d numbers per written word). The reader holds m + 1 layers L_0 … L_m of size (d + 1) × C. A shop's prompt is p with m numbers, and its scores are Z (L_0 + p_1 L_1 + … + p_m L_m). The scores are linear in p. With squared error against one-hot destinations and a pull of strength lambda towards a starting prompt p_bar, the fitted prompt is p = (Phi^T Phi + lambda I)^(-1) (Phi^T r + lambda p_bar), where column k of Phi holds the scores Z_s L_k of the K support bags and r = Y_s − Z_s L_0. That is m unknowns from K C equations.

Counts for V = 584 written words, d = 16, C = 4, m = 6: prompt 6; last layer 17 × 4 = 68; counted table 584 × 4 = 2,336; the whole reader 584 × 16 + 7 × 68 = 9,820.

What the page must say honestly: in a transformer the prompt is a few learned vectors in front of the token vectors, and every layer mixes them with the words (link). This reader has one mixing step, so the mixing is written out as a sum. It is a stand-in that keeps the two properties the lesson needs: few numbers per language, everything else frozen. It is the same object as the context parameters of the LEO and CAVIA lesson.

**D3. The counted table started from the past.** For destination c, the share of word w is (n_0 q_cw + count_cw + s) / (n_0 + n_c + s V), with q the table counted from past books, n_c the words of the new shop's bags sorted to c, s the smoothing, and n_0 the number of words the past is worth. The weight on the shop's own counts is n_c / (n_c + n_0) (for s near 0): the same form as K / (K + K_0) in Meta-Learning Problem Formulation, counted in words. n_0 is chosen on other new shops, which is practising in its smallest form: one number learned across tasks, judged on bags not used for the fit. The page says that.

**D4. Practising through the solve (deeper).** The query loss depends on the shared parts through p. With g_p the slope of the query loss at p, A = Phi^T Phi + lambda I and v = A^(-1) g_p: slope at Phi_s is −Phi_s (v p^T + p v^T) + r v^T; at r it is Phi_s v; at p_bar it is lambda v; at log lambda it is lambda v·(p_bar − p). No second derivative of a network appears, because the inner step is a solve. Conditions: squared error, lambda > 0. Checked against central differences in double precision: worst relative difference 7.5e-8 for the prompt (`test_prompts.py`), 2.5e-9 for the layer (`test_reader.py`).

**D5. The prompt's ceiling.** If a new shop needs a layer L* that is not L_0 plus a mixture of L_1 … L_m, the best prompt gives the nearest mixture and the rest stays as error however many bags come. Exact small case for the page: three past styles are three ways of matching four columns to four destinations; a fourth matching is in general not a weighted sum of the three plus a constant. One trap is named: with the four *cyclic* matchings, the fourth equals "all ones minus the other three", and a prompt of (−1, −1, −1) would express it exactly. The world therefore draws its matchings at random, at least three places apart, and the page shows the cyclic case as the exception.

**Exact answers of the world.** Best possible reader of a shop: its own true table, .999 to 1.000 on 800 and 2,000 exam bags (pilot 1, pilot 8). The finals print both the value for the whole world (by a large sample) and the best on the finite exam. Chance: the commonest destination, .25 to .27. A reader that knows only the words every shop uses alike: .27 to .29 (pilot 1). So the exam has a ceiling at 1: differences near the top are compressed, and the table says at which K each arm passes .99.

## 5. The world

`scratchpad/nlp-meta/shops.py`, NumPy, one thread. Story: the sorting room; a shop is a language, a bag's note is a sentence, a destination is a label.

- 584 written words in one shared table: 12 *steady* words (same meaning in every shop, weak: nearly flat); 12 *false friends* (every shop writes them, the meaning depends on the house style); 3 *tradition* blocks of 40; a pool of 120 *own* words of which each shop takes 30 with meanings of its own; 320 words kept for shops that write words no other shop writes (the `unseen` dial).
- A note has 10 words. For destination c a shop of tradition g, closeness rho and style s draws each word from .14 steady_c + .18 false_(s,c) + .68 rho trad_(g,c) + .68 (1 − rho) own_c.
- 12 past shops: 4 per tradition, rho drawn between .45 and 1, every tradition holding all three styles. 500 sorted bags each.
- New shops: known tradition and known style (set B); known tradition and a style of its own (set N). Each brings K sorted bags (K = 0, 2, 5, 10, 20, 50, 100), 200 unsorted notes and an exam of 800 bags.
- **Relatedness is set** by tradition, rho and style, **and measured** two ways: *shared writing* (overlap of the word frequencies of unsorted notes; no destination used) and *agreement* (shared writing counted only where both shops send a word to the same destination; needs sorted bags on both sides).

**Changes to the world, to be told on the page.**
1. The previous author's world gave every shop private meanings for the false friends. Then nothing small can adapt them and a prompt has no job. I added house styles so that part of what differs between shops is shared by some past shop. The old world stays as a control (`styles=0`): pilots 3, 6, 7 and 9 are from it.
2. My first version of the styles drew a separate word table per style. The styles then showed in how often each word was written: "closest by writing" found the right style for 6 of 6 new shops, and the counted table started from that shop scored .992 with no sorted bag. That contradicted the sentence "the style shows in no written word". The styles are now three ways of matching one table's four columns to the destinations, so every style writes the same words equally often. After the repair, closest by writing finds the tradition for 6 of 6 and the style for 2 of 6. The void run is kept (`out/p8_901_018_LEAKY_styles_visible_in_writing.txt`).

**What the world builds in** (to stand beside every result): a note is a bag of words, so a counted table is the right kind of model and the network (16 numbers per word, squared error) is not. Traditions use separate blocks of words, so an unrelated tradition cannot contradict a related one inside those blocks; contradiction lives in the false friends and the own words. Real languages are neither of these. The world shows mechanisms, not the size of any effect in real models.

## 6. Pilot numbers

All accuracy, mean over six new shops, 800 exam bags each. Chance .25 to .27, best possible .999 to 1.000.

**Pilot 1 (world 0, old world).** Reading new shop 1 (tradition A, rho .51) with another shop's *true* table: same tradition .817 to .858, other traditions .126 to .327, a same-tradition shop with scrambled meanings .314. Shared writing with past shops: .545 to .622 same tradition, .195 to .266 others.

**Pilot 3 (world 0, old world, pull chosen on the exam: pilot only).** Reader trained on one past shop, new shop 1, no sorted bag: same tradition .715 to .807; other traditions .131 to .426. With 20 bags: .769 to .846 against .614 to .765. Within the tradition the shared writing does not rank the four sources (highest writing .622 gave .760; .570 gave .807). Twelve single sources averaged over six new shops: .32 to .49 at K = 0, .83 to .91 at K = 100; three plans on all twelve: .85 to .86 at K = 0.

**Pilot 8 (world 901, styles, lists widened). Number of fitted numbers in brackets.**

Set B, known tradition and known style:

| Arm | K=0 | 2 | 5 | 10 | 20 | 50 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| One answer for all, layer refitted [68] | .889 | .890 | .889 | .889 | .930 | .954 | .966 |
| Layer each, layer refitted [68] | .905 | .906 | .906 | .906 | .956 | .973 | .977 |
| Practise layer, layer refitted [68] | .886 | .894 | .897 | .908 | .931 | .958 | .974 |
| Prompt each, prompt fitted [6] | .869 | .897 | .904 | .925 | .930 | .933 | .935 |
| Prompt each, layer refitted [68] | .869 | .869 | .871 | .902 | .951 | .972 | .977 |
| Practise prompt, prompt fitted [6] | .911 | .925 | .931 | .936 | .941 | .943 | .944 |
| Practise prompt, layer refitted [68] | .911 | .911 | .912 | .912 | .939 | .961 | .978 |
| Prompt each, best past prompt looked up [0] | .868 | .874 | .903 | .893 | .902 | .907 | .925 |
| Counted table, own bags only | – | .550 | .780 | .913 | .973 | .993 | .999 |
| Counted table started from all past | .967 | .966 | .978 | .982 | .993 | .997 | .999 |
| Counted table started from the closest writing | .940 | .954 | .953 | .972 | .993 | .998 | .999 |
| Counted table started from the closest agreement | .940 | .933 | .972 | .978 | .996 | .998 | .999 |
| Words alone, ridge | – | .400 | .590 | .832 | .926 | .979 | .993 |

Set N, known tradition, a style of its own:

| Arm | K=0 | 2 | 5 | 10 | 20 | 50 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| One answer for all, layer refitted [68] | .846 | .847 | .847 | .847 | .878 | .921 | .951 |
| Layer each, layer refitted [68] | .850 | .851 | .850 | .850 | .954 | .971 | .976 |
| Practise layer, layer refitted [68] | .803 | .799 | .805 | .816 | .934 | .960 | .971 |
| Prompt each, prompt fitted [6] | .806 | .812 | .850 | .839 | .859 | .867 | .867 |
| Practise prompt, prompt fitted [6] | .835 | .826 | .832 | .820 | .855 | .862 | .863 |
| Prompt each, best past prompt looked up [0] | .786 | .806 | .805 | .822 | .823 | .826 | .831 |
| Counted table, own bags only | – | .555 | .726 | .868 | .981 | .996 | .999 |
| Counted table started from all past | .844 | .878 | .892 | .916 | .992 | .997 | .999 |
| Counted table started from the closest writing | .838 | .883 | .909 | .944 | .991 | .997 | .999 |
| Words alone, ridge | – | .431 | .511 | .678 | .930 | .985 | .990 |

Readings, all hints: practise prompt minus prompt each, prompt fitted, set B: +.042, +.028, +.027, +.011, +.011, +.010, +.009. Practise layer minus layer each: −.019, −.012, −.009, +.002, −.025, −.015, −.003. The refitted layer does not move below 20 bags because the chosen pull is very strong there (1,000): the search itself says that 68 numbers should not be moved by 10 bags. The practised layer is a poor reader with no bag (.803 on set N): its stored layer was trained to be corrected, not to be used. Closest by agreement on 10 bags found the right style for 3 of 6 new shops (closest by writing: 2 of 6), so the measure with labels is still weak at 10 bags. Pulls learned by practising: 2.15 (layer), .62 (prompt).

**The one-past-shop network** is missing from the repaired pilot 8 (cost: 49 s for twelve trainings). From the void run only this may be kept as a question: with the style visible, one closest shop alone scored .971 with no bag, above every network trained on all twelve (.91 to .94). Whether one well-chosen relative can beat the pool is therefore open and is arm A6 of the plan.

**Pilot 6 (world 901, old world, 18 new shops with rho from .15 to 1, layer-each reader).** Rank correlation of the zero-bag score with rho +.95, with the measured closeness to the nearest past shop +.92, with the share of the shop's writing that the past books contain at all +.13. Closeness and rho among themselves +.97. Taking the shop's own tradition out of the past: .763 to .298 (A), .794 to .253 (B), .857 to .249 (C).

**Pilot 7 (same reader, 3 shops per cell).** Words that no past shop writes, 0, 20 and 40% of the writing: at rho .90 the zero-bag score fell .985, .970, .930; at rho .55 and .25 the order was not monotone (.891, .783, .826 and .503, .612, .560). Too few shops per cell to read more.

**Pilot 9 (world 901, old world, one rotation, 4 shops per cell, zero bags).** Sorted bags of the new shop's tradition in the past books against rho:

| Bags of its tradition | rho .25 | .55 | .90 | counted table, rho .25 | .55 | .90 |
| --- | --- | --- | --- | --- | --- | --- |
| 2,000 | .556 | .804 | .966 | .650 | .866 | .986 |
| 240 | .448 | .777 | .943 | .533 | .844 | .971 |
| 60 | .516 | .786 | .948 | .526 | .761 | .949 |
| 0 (pilot 6, mixed rho) | about .25 to .30 | | | | | |

The amount is tied to the tradition in one rotation (2,000 is A, 60 is C); the finals rotate. Reading: in this world 60 bags already teach a tradition's 40 common words, so the amount beyond that matters little. This is weaker than what is reported for real models, and the page must say why (small vocabulary) instead of claiming the real size. See open question 3.

## 7. Experiment plan, fixed beforehand

**Worlds.** Tuning: 901, 902 (903 spare). Final: 4501 to 4505 (4506 to 4510 reserved). Nothing of a final world is looked at before the settings are frozen in this file with date and time.

**What every arm is given.** The same twelve past books (500 sorted bags each); of the new shop its K sorted bags and 200 unsorted notes; no arm is told tradition, rho or style. The one-past-shop arms use one book by definition and the table says so. The best possible reader is a limit, not a rival.

**Arms.** Network: A1 one answer for all (pooled, no task structure); A2 layer each; A3 practise layer; A4 prompt each; A5 practise prompt; A6 one past shop, chosen by writing and chosen by agreement on the K bags (trained only for the shops that are chosen). New-shop fits: none (K = 0); prompt [6]; layer [68]; best past prompt looked up [0] (ties broken by closer writing, stated). Counted tables: C1 own bags only (from scratch); C2 started from all past (pooled); C3 started from the closest shop by writing and by agreement; C4 started from all past shops whose writing is close (the middle between C2 and C3; threshold chosen on tuning worlds). From scratch besides C1: ridge on words. Floors and limits: commonest destination; best possible on the exam and for the whole world.

**Search, the same for every arm, before any final.** Training: rate .003, .01, .03 × decay 0, .001 on world 901 (rate .1 and decay .01 are added for all arms if a best value lies at that end); the two best per arm again on 902; then every arm at its best for 3,600 steps instead of 1,200. Printed for every arm: the scores along each list. If a best value lies at an end, the list is widened for all arms. Reported twice: each arm at its own best, and all arms at one common setting. Practising arms practise with K drawn from 2, 5, 10, 20. Fit settings of a new shop (pull 1e-4 to 1e4, smoothing 1e-4 to 3, n_0 1 to 3,000, C4's threshold), per K including K = 0: chosen on the new shops of 901 and 902, frozen. Side runs on tuning worlds only: width 32; m = 3 and 12.

**Runs and judge.** Five final worlds, twelve new shops each (six of set B, six of set N), 800 exam bags per shop. Score: mean accuracy per world and set. Comparisons: paired differences over the five worlds, mean with t interval (4 degrees of freedom), every world shown; an interval that contains 0 is "not settled". With five worlds only large differences can be settled; that is said.

**E1, practising against pooling.** A5 − A4 with the prompt fitted and A3 − A2 with the layer refitted, at K = 2, 5, 10, 20, sets B and N apart, own-best and common setting. Pilot: +.03 for the prompt at K = 5, −.01 for the layer. Success as a number: the sentence "practising leads" is printed for a piece and a K only if the interval excludes 0. Could come out otherwise: no settled difference anywhere (then the answer is "not settled with 12 past shops", which agrees with the accepted neighbour); or pooling ahead after the search (possible: the pilot gave the layer plan no search).

**E2, the simple rival.** C2 − best network arm at every K, sets B and N apart. Pilot, set B: +.06 at K = 0, +.04 to +.05 up to K = 20; set N: −.01 at K = 0, then ahead. Success as a number: sign and interval at each K. Could come out otherwise: longer training or width 32 closes the gap at K = 0; then the page says at which K each family leads.

**E3, the small piece.** Layer [68] − prompt [6] on the same reader (A5) at each K, sets B and N. Pilot, set B: −.02 at K = 10, +.03 at K = 100; set N: +.11 at K = 100. Named beforehand: the crossing K on set B (pilot: between 20 and 50 on the same reader, between 10 and 20 against the best layer arm) and the prompt's level on set N at K = 100 (pilot .86).

**E4, who helps whom.** Zero bags: A6 for every past shop against every new shop of set B on one final world (12 trainings); the same matrix from counted tables on all five (no training). Printed with tradition, style and both measures. Named beforehand: mean of same tradition minus mean of other traditions; share of new shops for which the closest writing picks the right tradition and the right style; whether one chosen relative beats the pool (A6 against A2, C3 against C2).

**E5, related or seen before.** Old world and style world. (a) Eighteen new shops with rho from .15 to 1: rank correlations of the zero-bag score with rho, measured closeness, covered share, printed with their mutual correlations. (b) The tradition taken out. (c) Two dials: bags of the tradition in the past (0, 60, 240, 2,000) × rho (.25, .55, .90), three rotations on two worlds, 4 shops per cell, network and counted table. Could come out otherwise: the amount matters as little as in the pilot. Then the page says that in this room "seen at all" decides and "seen more" does not, and why real vocabularies differ.

**Controls that must pass for a null to count.** A prompt reader on a world with one style only (the prompt should buy nothing: tests that the style is what it adapts); A1 on the old world with the false friends removed (one answer should equal layer each: tests that the contradiction is what hurts it).

**Processor time of this plan.** Search 150 + 50 + 75 s; finals 5 × about 95 s (five trainings, up to six chosen single shops, evaluation); E4's full matrix 48 s; E5 about 60 s; controls 30 s: about 15 minutes, from the unit costs measured in pilot 8 (about 5 s per training, 35 to 45 s per evaluation with widened lists). **Cut written down beforehand, if no more time is granted:** rate search at decay .001 only, then one check on 902 (100 s); four final worlds without the chosen single shops (280 s); E4's matrix on one world (48 s); E5 (a), (b) and one world of (c) (50 s); length check for A2 and A5 only (30 s): about 8.5 minutes. Even the cut passes the 80% line, so stage 2 starts by asking (open question 1).

## 8. Published work, each with its conditions (own table on the page, no difference taken across papers)

| Paper | Data, model | What is compared | Figures read | Read how |
| --- | --- | --- | --- | --- |
| Nooralahzadeh, Bekoulis, Bjerva, Augenstein 2020, "Zero-Shot Cross-Lingual Transfer with Meta Learning", EMNLP, pp. 4547–4562 | XNLI test, 15 languages, Multi-BERT trained on English MultiNLI, then MAML on the development set of one or two auxiliary languages | baseline against X-MAML, without and with fine-tuning on the target's development set (2.5k instances) | zero-shot average 65.33 baseline, 67.33 best single auxiliary, 68.98 two auxiliaries; few-shot 69.65, 70.01, 70.69; training on machine-translated data (Wu and Dredze) 71.6 | Table 2 on the rendered page 4552; running text on page 4551. Official page opened |
| same | | which auxiliary helps which target | "up to +3.6%" for Hindi with Urdu as auxiliary; Swahili as auxiliary "is not beneficial"; typological features "can partly explain" (abstract) | running text, page 4551; abstract |
| Hou, Dong, Wang, Li, Che 2022, "MetaPrompting: Learning to Learn Better Prompts", COLING, pp. 3251–3262 | 5-way text classification on 20 News, Amazon, HuffPost, Reuters | the same soft-prompt model started from the pretrained start and from a meta-learned start | average 1 shot 78.38 against 79.63; 5 shot 83.09 against 83.90 | Table 1 on the rendered page (sixth page). Official page opened |
| Lauscher, Ravishankar, Vulić, Glavaš 2020, "From Zero to Hero: On the Limitations of Zero-Shot Language Transfer with Multilingual Transformers", EMNLP, pp. 4483–4499 | mBERT and XLM-R, transfer from English, five tasks | correlation of zero-shot scores with closeness measures and with the size of the target language's pretraining text | XNLI, mBERT: syntax .87 / .86, size .77 / .91 (Pearson / Spearman); XQuAD, mBERT: size .89 / .96. Text: size is the stronger predictor for higher-level tasks, typological proximity for lower-level ones; the features are "mutually quite correlated" | Table 2 and running text on the rendered page 4488. Official page opened |
| Lester, Al-Rfou, Constant 2021, "The Power of Scale for Parameter-Efficient Prompt Tuning", EMNLP, pp. 3045–3059 | T5 | size of a tuned copy against a tuned prompt | 11 billion parameters per copy of T5-XXL against 20,480 per task for a prompt of 5 tokens | caption of Figure 2, rendered page 3046. Official page opened |
| Lin and twelve colleagues 2019, "Choosing Transfer Languages for Cross-Lingual Learning", ACL, pp. 3125–3135 | machine translation, entity linking, part-of-speech tagging, dependency parsing | ranking candidate transfer languages from features of data and of language | for translation, dataset statistics are "more influential than the linguistic features"; Turkish and Hungarian were good transfer languages for many targets, "perhaps to large data size" | running text, rendered page 3131. Its Figure 3 is not quoted in numbers. Official page opened |

Notes for the page. The X-MAML rows "MAX" and "two auxiliaries" pick the auxiliary languages by the test accuracy of each target (the caption says "the most beneficial auxiliary languages … in improving the test accuracy"), so they are upper readings; the "AVG" row is the fair one for a single auxiliary and is printed per language only, so no average of it is quoted. MetaPrompting's abstract speaks of more than 7 points over the earlier best method; the comparison that isolates the start is the 1.25 points above. The published gains from practising are therefore of the size of answer 3. Nothing here says they must be.

Not opened, therefore not quoted: K, Wang, Mayhew and Roth 2020; Pires, Schlinger and Garrette 2019; Wu and Dredze 2020; Gu and colleagues 2022 (PPT); Dou, Yu and Anastasopoulos 2019. Where the published multilingual lesson already prints a figure of theirs, this lesson links to it.

## 9. Drawings

1. The word table as five coloured bands (steady, false friends, three traditions, own pool, never shared) with three shops' rows: which bands two shops share.
2. Who helps whom: a grid, past shops across, new shops down, zero-bag accuracy as shade, grouped by tradition; chance marked in the legend.
3. Five plans as five small diagrams of what is shared and what each shop keeps, with the count of kept numbers.
4. Accuracy against K (0 to 100, uneven steps labelled), one panel for set B and one for set N: networks as lines, counted tables as dashed lines, chance and best possible as rules. Row names beside line ends, no line behind a label.
5. The prompt's ceiling: three matchings as arrows from four columns to four destinations and a fourth that no mixture gives.
6. Two dials: a 4 × 3 grid of zero-bag accuracy, amount seen against rho.

## 10. Labs, playing at once, built from the same saved results as the tables

- **Lab A, "Who helps the new shop?"** Choose the new shop (tradition, rho in three steps, style known or its own). Bars: zero-bag accuracy from each past shop alone, from all, and both measures of closeness beside each bar. Starts on a loosely following shop of tradition A.
- **Lab B, "How many numbers, how many bags?"** Slider K; switches for the fitted piece (none, looked up, 6, 68, counted table) and for the plan (pooled, pooled with a piece each, practised); set B or N. Shows the curve and the count of fitted numbers. Starts at K = 10, prompt, set B.
- **Lab C, "Related, or seen before?"** Two sliders: bags of the tradition in the past, rho. Shows the cell, its row and its column.

Each lab's numbers are compared with the section's table by `check_claims.py`; every control is dragged to both ends.

## 11. Practice (not answered in the body; every number asked is searched for in page, outputs, lab states and screen-reader labels)

1. A vet practice joins a group whose record shorthand it half shares. Given a small table of zero-example scores from four sources and the two measures, pick the source and say what the unlabelled measure cannot tell you.
2. Count the fitted numbers for a prompt of 4, a last layer and a counted table in a reader with other sizes, and say which can be fitted from 8 examples and why.
3. Lighthouse logbooks from three keepers' schools: one table of correlations of score with closeness and with pages of that school already transcribed. Say what experiment would separate the two, and which cell of it nature does not supply.
4. A canteen's order slips: the past table says a word means "no salt", the new canteen's 6 slips disagree 4 to 2. Compute the corrected share for two values of n_0 and say which is chosen how.
5. A paper reports the best of 14 auxiliary languages per target, chosen on the test set, and a gain of 2 points. Say what the fair figure needs. (No world; a reading task.)

Solutions that were not carried out as experiments say so. Each hint is run once before printing.

## 12. Symbols and words

From the shared terms: task, family of tasks, past and new tasks, support and query, K (here: sorted bags of the new shop, per task and not per class, said once), N_task = 12, theta (the shared reader), phi_i (what a shop keeps: here its prompt p_i or its layer), transfer and practising, one answer for all, own layer, shared layer plus correction, zero-shot (no support example, and none used for choosing), lambda as the strength of the pull (as in Implicit MAML; said once).

New here, to be listed by the keeper of the terms: **rho** (how closely a shop follows its tradition, 0 to 1; rho is an SSL symbol in S5 and S5b only, no clash in a META lesson, said once); **p, m** (a shop's prompt and its count of numbers; P-Tuning and Soft Prompt Methods writes P for the prompt vectors and m for their number); **L_0 … L_m** (the reader's layers); **n_0** (words the past is worth; the counterpart of K_0 counted in words); **V, d, C** (written words, numbers per word, destinations; defined locally); words *tradition*, *house style*, *false friends*, *shared writing*, *agreement*, *counted table*, *counted table started from the past*, *looked-up prompt*. "Style" is not used for anything else on the page.

## 13. Prerequisites and links

Required (exact catalogue titles): Meta-Learning Problem Formulation; Few-Shot Learning & N-Way K-Shot Setup; Transfer Learning vs. Meta-Learning; Naive Bayes & Probabilistic Classifiers. Helpful: Multilingual & Cross-Lingual NLP (XLM-R, mBERT, Low-Resource Transfer); P-Tuning and Soft Prompt Methods; MAML (Model-Agnostic Meta-Learning); Regularization (L1, L2, Elastic Net, Dropout).

Links out, by id, without "(planned)" for lessons of this module: meta-learning-problem-formulation, few-shot-learning-n-way-k-shot-setup, transfer-learning-vs-meta-learning, maml-model-agnostic-meta-learning, leo-cavia-latent-space-meta-learning, implicit-maml-imaml, foundation-models-as-few-shot-learners, meta-learning-evaluation-task-shift-adaptation-baselines, meta-overfitting-when-meta-learning-helps, multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer, machine-translation-cross-lingual-transfer, vocabulary-design-multilingual-tokenization, p-tuning-soft-prompt-methods, naive-bayes-probabilistic-classifiers, bayesian-inference-conjugate-priors, transfer-learning-fine-tuning-strategies. "Adapters, Prefix Tuning, Prompt Tuning & IA3" and "LoRA (Low-Rank Adaptation)" are planned in another module: named as planned, not linked as published. Every id was read from `src/learn/data/generated/navigation.js` by node import on 26 December 2026; the built page's links are printed and compared again in stage 2.

Links in, to be proposed to their owners (no edit by me): Multilingual & Cross-Lingual NLP (its plan for a language with little data); Transfer Learning vs. Meta-Learning (a case with tasks whose relatedness is known); Foundation Models as Few-Shot Learners (prompt as one door).

## 14. Claim ledger

| Claim | Source | How read |
| --- | --- | --- |
| Every pilot number of section 6 | `scratchpad/nlp-meta/out/` (p1, p3, p6, p7, p8_901_018, p9_901_0; the narrow-list and the void runs are kept beside them) | computed here, one world each, rerun by me on 26 December 2026 |
| Slopes are right | `test_reader.py`, `test_prompts.py` | run by me |
| X-MAML figures and wording | section 8 | page images 4551 and 4552 rendered by the previous author from the paper's PDF and read by me; official Anthology page opened by me for title, authors, pages, abstract |
| MetaPrompting figures | section 8 | page image (sixth page) read by me; official page opened |
| Lauscher and colleagues, figures and wording | section 8 | page image 4488 read by me; official page opened |
| Prompt tuning counts | section 8 | page image 3046, figure caption, read by me; official page opened |
| LangRank wording | section 8 | page image 3131 read by me (the previous author also rendered page 3130; not read by me, nothing quoted from it); official page opened |
| "With 20 contradicting past tasks neither plan is reliably ahead, with 200 practising leads by .029" | Transfer Learning vs. Meta-Learning, `research.md` section 20 of that row | read in the repository; quoted, not re-measured |
| A third rendered page of X-MAML (appendix, page 13) | | not read by me; nothing quoted from it |
| Anything about K et al., Pires et al., Wu and Dredze, PPT, Dou et al. | | not opened: left out |

The PDFs themselves were fetched by the previous author; I did not fetch them again and did not look for another copy. Stage 2 checks every table figure once more on the page image before the page is submitted.

## 15. Neighbours

- **Transfer Learning vs. Meta-Learning** (accepted). Same question for any tasks; this row asks it for tasks with known relatedness and adds the adapted piece's size. Its three transfer forms are arms A1, A2 and its "practising" is A3. Its result is the yardstick of E1.
- **MAML.** Gradient through a gradient, first-order version, X-MAML's engine. Here one sentence and D4.
- **Foundation Models as Few-Shot Learners.** Owns the choice among prompt, probe, adapter and fine-tune with a label budget, and prompt sensitivity. This row does not rank doors; it uses a prompt only as "the small piece a task keeps".
- **LEO, CAVIA & Latent Space Meta-Learning.** Owns adapting few numbers in general. This row names the prompt as that object and measures its ceiling for languages.
- **Multilingual & Cross-Lingual NLP; Machine Translation & Cross-Lingual Transfer; P-Tuning and Soft Prompt Methods** (published). Words used, results linked, nothing repeated.
- **Meta-Overfitting & When Meta-Learning Helps; Meta-Learning Evaluation.** Link for "when a plain model wins" and for reporting.

## 16. What should change in shared files (not edited by me)

- `sm-terms.md`: World taken: sorting room of a charity-shop chain, three traditions Anchor, Beacon, Cedar (M45); practice: vet practices' shorthand, lighthouse logbooks, canteen order slips. Reserved: sorting-room worlds 901 to 903 tuning, 4501 to 4510 final. New symbols and words of section 12.
- The catalogue entry of this topic: prerequisites of section 13, level, read time, once the page exists.

## 17. Open questions

1. **Time.** 13.1 of 22 minutes are used (5 of them assumed for the previous author, 3.5 lost to a run made void by my own world fault). The full plan needs about 15 more (28 in all), the cut plan about 8.5 (21.6 in all); both pass the 80% line, and the cut plan leaves no room for a repeat. Which is granted?
2. **The count rule wins everywhere in this world, because the world is a bag of words.** Is that the lesson the owner wants on the page (it is honest and it is the rule of this batch), or should the world get something a counted table cannot read, for example a word whose meaning depends on its neighbour? I advise against it: it would be a world changed after seeing a simple rival win, and the network plans can still be compared with each other.
3. **The amount seen matters little here beyond the first bags** (pilot 9), while the owner's point and Lauscher's finding say it matters much in real models. I plan to report what is measured and give the reason (40 common words per tradition are learned from 60 bags). The alternative is a wider tradition vocabulary; it would have to be declared on the page as a change made after a pilot.
4. **Is the mixing prompt close enough to a soft prompt?** It has few numbers and a frozen reader, and it is linear, so its fit is a solve. A prompt added before a tanh layer would be nearer in form and would need gradient steps and a first-order outer loop. I chose the solve for exact slopes and seconds of computing.
5. **Five final worlds** settle only large differences (t with 4 degrees of freedom). Eight worlds would cost about 5 minutes more.
6. The practised layer was a poor zero-bag reader (.80 against .85). Is that the plan or its single untuned setting? The search of section 7 answers it; nothing is said before.

DESIGN READY

**Story in ten lines.** (1) A thirteenth charity shop joins a sorting room that has twelve shops' books of sorted bags; each shop writes its own shorthand. (2) A shop is a task; likeness has two kinds, tradition (seen in which words are written) and house style (seen only in what shared words mean), and two measures, one without labels and one with. (3) With no sorted bag, a relative's reader works and a stranger's reader is at chance or below. (4) Five ways to use all twelve books: one answer, a layer each, practise the layer, a prompt each, practise the prompt; the new shop then fits 0, 6 or 68 numbers. (5) Measured from 0 to 100 bags, beside counted tables that learn nothing shared. (6) Practising adds about .03 for the 6-number prompt at few bags and nothing settled for the layer; pooling with a small piece each is hard to beat. (7) Six numbers lead up to 10 bags, 68 from 20 on, and for a shop with a style of its own the prompt stops at .86. (8) A counted table started from the past is ahead of every network at every number of bags for shops with a known style, and from 2 bags on for a style of its own. (9) Scores follow closeness, and closeness cannot be told from "seen before" without turning both dials, which only a made-up world allows. (10) Published gains from practising on languages and on prompts are of the same small size, each under its own conditions.

**Pilot numbers.** Zero bags, set B: counted table from all past .967, practise prompt .911, layer each .905, one answer .889, prompt each .869. Ten bags: counted from all past .982, practise prompt [6] .936, prompt each [6] .925, counted from own bags .913, practise layer [68] .908, layer each [68] .906, ridge on words .832. Hundred bags: counted .999, layers .97 to .98, prompts .935 to .944. Style of its own, 100 bags: prompts .86 to .87, layers .97 to .98. One source, zero bags: same tradition .72 to .81, others .13 to .43. Tradition removed: .76 to .86 falls to .25 to .30. One world each, settings unsearched.

**World used.** The sorting room of a charity-shop chain: 584 written words, 4 destinations, 12 past shops in 3 traditions with 3 house styles, new shops with known or own style; tuning world 901; old world without styles kept as control.

**Open questions.** Time (first); whether a world in which a count rule wins is wanted; the weak effect of amount seen; the form of the prompt; the number of final worlds; the practised layer's zero-bag score.


## Design review

Independent design review, 26 December 2026, 14:10. Reviewer's record; the author's sections above are untouched.

**Verdict: APPROVED WITH CHANGES.** The story, the world and the five plans stand. Three things in the design are wrong or missing and change what the page may say: a label-free rival that reaches the ceiling with no sorted bag (change 1), the reading of "a count rule beats every network" (change 2), and the name and standing of the "prompt" (change 4). No final world is opened before changes 1 to 7 are written into section 7 and frozen with date and time.

### What I ran

Own NumPy program, closed forms only (counted tables, ridge solves; no network trained), on three worlds the author did not use (sorting-room worlds 7401 to 7403, drawn with `shops.py` unchanged, `styles=3`, `w_false=.18`). Per world: 12 past shops with 500 bags, six new shops for choosing settings, six of set B, six of set N, 800 exam bags each; for the style test 18 further shops of known style and 18 with a style of their own. Settings of every arm were chosen per K, K = 0 included, on the six choosing shops. Programs and raw outputs: `scratchpad/nlp-meta/review-round40/` (`rev40.py`, `rev40b.py`, `r7402.txt`, `r7403.txt`, three `.json`). Processor time: 42.3 + 30.2 + 28.8 + 6.5 s = 1.8 minutes of the 4 allowed. Three worlds: hints, not results.

Median over the three worlds (per world in the files):

| Arm | Set | K=0 | 2 | 5 | 10 | 20 | 50 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Counted table, own bags only | B | – | .572 | .736 | .913 | .972 | .995 | .998 |
| Counted table started from all past | B | .967 | .969 | .971 | .982 | .989 | .997 | .998 |
| Counted table started from the closest writing | B | .944 | .953 | .958 | .981 | .989 | .998 | .998 |
| Counted from all past, then the shop's 200 unsorted notes labelled by the table itself | B | .998 | .999 | .999 | .999 | .999 | .999 | .999 |
| Ridge on words, all past books pooled, refitted with a pull (full rank, closed form) | B | .953 | .952 | .951 | .953 | .956 | .987 | .990 |
| Ridge on words, closest past shop, refitted with a pull | B | .939 | .939 | .940 | .917 | .954 | .987 | .990 |
| Ridge on words, own bags only | B | – | .420 | .608 | .765 | .900 | .979 | .989 |
| Counted table started from all past | N | .905 | .938 | .951 | .971 | .986 | .997 | .998 |
| Counted from all past, then 200 unsorted notes self-labelled | N | .999 | .999 | .999 | .999 | .999 | .999 | .999 |
| Ridge on words, all past pooled, refitted with a pull | N | .956 | .959 | .957 | .957 | .969 | .988 | .991 |

Best possible .998 to 1.000.

### Answers to the ten points

**1. Does "counted table from the past beats everything" hold, and is it by construction?** The counted rows reproduce (set B, zero bags: .975, .956, .967 against the author's .967). Against a linear reader the lead is real but much smaller than the pilot says, and it is not everywhere. Counted from all past minus pooled ridge, set B: positive at all seven K in all three worlds, +.014 to +.015 at K = 0 (the pilot's +.06 against the trained networks is therefore mostly the 16 numbers per word and the short training, not "counting against learning"). Set N: the pooled ridge is ahead at K = 0 in all three worlds (−.002, −.034, −.051) and at K = 2 and 5 in two of three; the counted table leads from K = 10. So "ahead of every network at every number of bags" is not a sentence the finals are likely to carry for a style of its own.

By construction: yes, and more than the design says. (a) A note is a bag of words and the counted table is the generator's own form. (b) The trained "network" is also a bag-of-words reader: scores are linear in the word shares, through 16 numbers per word, with squared error. Neither family can read order or context. (c) All transfer in this room runs through written words that shops share (the tradition blocks). The published Multilingual & Cross-Lingual NLP lesson reports that shared pieces were worth about a point in real models. The room therefore stands for dialects and close relatives with a common word stock, not for a multilingual transformer.

**Ruling: keep the world; do not add a world with order or context.** Reasons: the network of this design could not read it either, so it would need a new reader with new slopes (not affordable, and a world changed after a simple rival won). What the lesson needs instead is cheaper and is already in `shops.py`: the `scramble` dial, a new shop that writes its tradition's words and means something else by them. There the count rule from the past loses to "nothing shared" (world 7401, 12 such shops: counted from all past .351, .408, .675, .835, .940 at K = 0, 2, 5, 10, 20 against own bags only –, .521, .744, .887, .955). That is the world where the rival cannot win, it stands for a real situation (same writing, other meaning: false cognates), and it costs seconds. Required on the page, in section 5 and beside the main table: the three sentences (a) to (c), and which situation each reader stands for (counted table from the past: a word-list classifier with a prior from relatives that share vocabulary; shared reader with a small piece: a multilingual model with a small adapted part; neither reads order).

**2. The honest centre.** The ladder is the right frame but it is missing its top rung and its bottom is misnamed. As run by me: nothing shared (own bags) < one relative < all past pooled < all past plus the new shop's own unsorted notes (.998 with no sorted bag). Practising and the small adapted piece are comparisons inside one family of readers, worth hundredths. What the lesson then teaches about meta-learning for NLP: (i) what transfers is decided by what the languages share, and it can be measured before any method is chosen; (ii) the counted table started from the past is itself learning across tasks in its smallest form (a start from past tasks and one number, n_0, chosen on other new tasks): the page must call it that, not "a rival that learns nothing shared" (section 3, line 5 of the story says so wrongly); (iii) unlabelled text of the new language is worth more than any plan; (iv) practising buys little here and in the two papers read. The design states the rival's win in answer line 5 and promises opening, comparisons, answer and closing table. Not yet unsoftened: story line 6 ("pooling with a small piece each is hard to beat") and answer line 2 name network plans only; section 3 item 5 calls counted tables readers "that learn nothing shared"; no line names the self-labelled table. Each must name the best row at that K.

**3. Is the repaired world free of leaks?** Of the leak the author found, yes: word frequencies do not name the style (closest past shop by all writing 22 of 54, by the false-friend words alone 21 of 54; chance 18). But the style is readable without any sorted bag from which words stand in the same note: matching the new shop's table of "false friend beside tradition word" with the same table of each past shop named the style for 54 of 54; labelling the 200 unsorted notes with the past table (false friends left out) and counting named it for 54 of 54, and recovered the full matching of a style no past shop has for 54 of 54 (chance 1 in 24). This is not a fault of the world (real text has it; it is how words are learned from context), so the world stays. Three statements are false and go: "the style shows in no written word, only in what the words mean" (section 5 and the docstring of `Chain`); "agreement needs sorted bags"; and every line that treats 20 sorted bags or a refitted layer as the way to learn a new style. The self-labelled table is an arm of every table (change 1). It fails where it should: on the scrambled shops it scored .331 with no bag and .555, .393 at K = 2, 5 (confidently wrong labels), which belongs on the page as its limit.

**4. The confound.** The planned sentence is honest about the small vocabulary but it turns the wrong dial. Lauscher's SIZE is the amount of unlabelled text of the TARGET language in pretraining. Pilot 9 varies sorted bags of OTHER shops of the tradition. The room's counterpart of SIZE is the number of unsorted notes of the new shop itself, which the design fixes at 200 and never varies. Varied by me at zero sorted bags (counted from all past, self-labelled; per world): set B .960/.927/.940 with 0 notes, .981/.950/.935 with 10, .987/.961/.970 with 20, .996/.994/.996 with 50, .996/.998/.998 with 200; set N .923/.939/.926, .944/.959/.966, .956/.974/.977, .988/.994/.993, .995/.999/.998. So "how much of the language was seen first" shows in this room as a dose, not only as "seen at all", once the right quantity is turned. E5 gets this dial (change 3) and the page names three different things that "seen" can mean: sorted bags of relatives, unsorted notes of the new shop, and closeness.

What the page may say about real cross-lingual transfer from its sources alone: the correlations of Lauscher's Table 2 with both models' rows (the design prints mBERT only; for XNLI with XLM-R syntax is .88/.90 and size .70/.76, which reads the other way), their sentence that size is the stronger predictor for higher-level tasks and proximity for lower-level ones, their warning that the features are "mutually quite correlated", and that all of it is transfer from English over a small set of languages. By link, what the published multilingual lesson already prints. It may not say that size causes the scores, give any size of the effect, say anything of models after 2020, or present the room's numbers as an estimate for real models. The sentence for the page: "In this room both can be turned alone, and both matter. For real models the two go together, and the paper that measured them says so."

**5. Is "prompt" honest?** Not as the page's own word. A soft prompt (Lester and colleagues) is a few vectors in the input sequence of a frozen pretrained language model; every layer mixes them with the words through attention; it is fitted by gradient steps; 20,480 numbers for five tokens. The object here is six weights that mix seven output layers of a linear reader trained on twelve books, fitted by one solve. In a linear reader an input vector could only shift the four scores, which is why the design had to write the mixing out. Shared terms: *prompt* is M30's word for text in front of the question (round 34); the few numbers set per task are M18's *code* (round 12). Ruling:
- The six numbers are called **the code** (M18's word) on the page, in tables and in labs: "code each", "practise the code", "code fitted [6]". "Soft prompt" is used only for the published method, always with "soft". "Prompt" alone is not used.
- Section 4 gets a visible part "What a soft prompt is, and what our code keeps of it", with a drawing of the real thing beside the code, and these sentences: where the soft prompt sits; that the frozen model there has read text and ours has read twelve books; that it is fitted by gradient steps and ours by a solve; 20,480 against 6. Kept: few numbers per task, everything else frozen, a ceiling set by what the frozen part can already do, a start that can be practised. Not kept: attention, order, a pretrained model. "This is not prompt tuning of a language model" stands in that part and under the main table.
- "The same object as CAVIA's context parameters" becomes "the same part as the code in LEO, CAVIA & Latent Space Meta-Learning". CAVIA's numbers enter a nonlinear network and are fitted by gradient steps.
- M18's ruling applies (round 12): before the page gives a reason for the code's gain, run the control with L_1 to L_m fixed at random values and only L_0, E and the codes learned.
- Borders: choosing a door with a label budget and prompts as text stay with M30; why a network reads examples with M28; no "task vector" wording (M29); adapting few numbers in general with M18. This lesson owns: languages as tasks, the code's ceiling for a language unlike the past, practising a soft prompt's start as published (MetaPrompting).

**6. Sources.** I read six of the eight page images myself; every figure of section 8 is on them.
- X-MAML, page 4552, Table 2: 65.33, 67.33, 68.98; 69.65, 70.01, 70.69; 71.6. Confirmed. Differences: 2.00 and 3.65 zero-shot (print 3.65, not 3.7), .36 and 1.04 few-shot.
- **"Auxiliaries picked on the test set": confirmed for the two-auxiliary rows** by the caption: "(l1, l2) are the most beneficial auxiliary languages for X-MAML in improving the test accuracy of each target language X." For the MAX row the caption says only "maximum (MAX) performance by using one auxiliary language for each target language"; it is the largest of the test accuracies, so the same holds by definition. The paper does not describe a selection step, so write "the table reports, for each target, the auxiliary with the highest test accuracy", not "the authors chose on the test set".
- The fair single-auxiliary figure can be printed as our own arithmetic: the mean of the 15 printed AVG values is 66.31 zero-shot (+.98 over 65.33) and 69.87 few-shot (+.22 over 69.65). Read by me from the image; stage 2 re-adds them and marks them "our average of the printed row".
- Page 4551: "+3.6%" Hindi with Urdu, Swahili "not beneficial": confirmed. **A sentence on the same page decides against the design's summary and must be printed:** the authors also trained on the auxiliary language without meta-learning and "observe that meta-learning has a strongly positive effect" (their Figure 2, appendix, not read: no number). So the 2.00 and 3.65 points are X-MAML against a model that never saw the auxiliary data; they are not the gain of practising over plain training on the same data, and the page may not present them as "the published gain from practising". Page 4552 also calls Swahili "the overall most effective auxiliary language" in the few-shot setting, against "not beneficial" zero-shot: print both.
- MetaPrompting, Table 1: 78.38 / 79.63, 83.09 / 83.90: confirmed. Print also that the caption shows no standard deviations (they are in an appendix not read), and the one cell that goes the other way (Reuters 5 shot 97.29 against 97.17).
- Lauscher, page 4488: confirmed (see point 4 for the missing XLM-R rows).
- Lester, page 3046, caption of Figure 2: 11 billion and 20,480 for 5 tokens: confirmed.
- LangRank, page 3131: confirmed, with one cut quote: the bracket reads "(perhaps to large data size and difficulty as tasks)". The sentence on dataset statistics runs on to the next page: quote it only as far as "the linguistic features".
- Unread and unquoted: X-MAML page 13 (appendix), LangRank page 3130. Nothing in the design quotes them.
- **What is in `scratchpad/nlp-meta` and where it came from.** Eight PNG page images (xmaml p05, p06, p13; lauscher p06; lester p02; metaprompt p06; langrank p06, p07) and `pdfpage.py`, which renders pages of a local PDF. **No PDF is there**, and no PDF of these five papers lies anywhere in the session scratchpad by name. The design's ledger says the images were rendered by the previous author from PDFs that author fetched; how they were fetched (official Anthology link, another route, whether anything refused) is not recorded anywhere, and that author is gone. I fetched nothing and deleted nothing. All five are ACL Anthology papers whose official pages the present author opened. Decision left to the coordinator: (a) accept the images, as their content agrees with title, authors and page numbers of the official pages; or (b) treat them as of unknown route and keep only what the official pages show freely (abstracts), which removes every table figure of section 8. Under (b) the lesson loses no argument but all published numbers.

**7. Fair search.** Fixed in changes 5 and 6 below. From my worlds: the zero-bag counted table peaks inside the list at smoothing .001 to .003 (.967/.941/.949 at .0001, .975/.956/.961 at .001, .975/.960/.967 at .003, .942/.929/.963 at .03), so the list from .0001 has its best value inside; the ridge's strength peaked at 1 to 10 with my list ending at 10: lists must be printed and widened as planned.

**8. Budget.** Ruling: **30 processor minutes in all, eight final worlds (4501 to 4508), stop and ask at 27.** 16.9 minutes remain. A6 is kept but made cheaper: "can one well-chosen relative beat the pool" is answered on all eight worlds by closed forms (counted table and ridge from the closest shop against from all; in my worlds the closest shop lost at zero bags by .025/.012/.101 and .021/.001/.097), and by trained single-shop networks on the one world whose twelve trainings E4 needs anyway. Trained A6 on all eight would cost about 4 minutes more (32 in all): not granted. Plan in seconds: search 245; one timed final world first, then eight finals at about 60 (five trainings 25, evaluation 30 with the own-bags ridge solved in its K by K form, new closed-form arms 5) 480; E4 with twelve trainings 48; E5 60; controls 40; side runs 30: about 15.0 minutes, 28.1 in all. Cuts in this order if the timed world says more: (1) the 3,600-step check only for the two arms that are said to lose; (2) E5(c) on one world; (3) width 32 dropped (the full-rank ridge stands in for "no bottleneck"); (4) seven worlds. Never cut: a rival, the self-labelled arm, the controls of a null. Add up after every call.

**9. Words and worlds.** The sorting room of a charity-shop chain is free. Near neighbours, no clash: laundry with vans and baskets (M20), wool shop (M10), print shop (M22), a shop's till (M21 practice). Practice worlds: vet practices are free ("shorthand keyboard" is an M3 practice: say "abbreviations" in the vet item); "logbook" is M35's word for the past table: lighthouse keepers' **journals**; "slips" are M19's and M34's: canteen **order tickets**. Symbols: rho allowed (SSL meanings are in other lessons; M38 has rho-bar in a deeper part), write "closeness rho". **p is taken** (p(T) is the family; M28's p): the code is **z_i** as in M18, its length m (allowed locally; never m_i, which is the support mean). **L_0 … L_m clash with the loss**: write R_0 … R_m, "ways of reading" (R is M21's and RL's letter in other lessons; define locally). n_0 allowed, as the counterpart of K_0 counted in words, said once. The program's `tau` is n_0 on the page (tau is a temperature). "Dial" is M18's word for one number of the code: say "setting" for n_0 and for the two settings of E5. "Book" (a shop's sorted bags) is M28's word for training: define at first use. Sorting-room worlds 901 to 903 share numbers with M5's painter worlds in another generator: harmless, always say "sorting-room world".

**10. Practice and the title.** Three answers stand in the body: practice 5 is X-MAML's table retold (section 8 says what the fair figure needs); practice 3's "which cell nature does not supply" is section 7's own point; practice 1's "what the unlabelled measure cannot tell you" is section 2's sentence, and is now also wrong (point 3). Replace: (5) a few-shot table of a soft-prompt paper with no spread printed and one dataset reversed: what must be known before the average gain counts; (3) a table where amount and closeness are partly separated, with numbers: what can and cannot be concluded; (1) pick the source and say which check with unsorted notes would raise or lower your trust, with new numbers. Add one item on the scrambled shop (when should the past be given less weight, from 5 bags). Title: NLP and cross-lingual transfer have fair shares (sections 2, 3, 5, 7, 8). **Prompt learning does not**: one stand-in object, one counted figure and one table row. With the part required in point 5, MetaPrompting's design told in section 8 (what is practised: the start of the soft prompt and of the model, on which tasks) and one practice item on soft prompts it is fair. The page also says once that this room has no word order and no context, so "NLP" here means text classification from word counts.

### Changes, in order of weight

1. **The self-labelled counted table is an arm, and the top rung of the ladder.** In every table and both sets: counted table started from all past, then the new shop's unsorted notes labelled by the table itself (5 rounds, soft labels; weight of the notes and number of rounds are searched settings). For fairness the network arms get the same notes: the best network reader labels them and its layer is refitted on them. "What every arm is given" names the 200 unsorted notes. Stage 2 begins by reproducing my zero-bag figure on tuning world 901 with the author's program; if it does not reach .99, stop and report. The three false statements of point 3 are removed.
2. **Say what the count rule's win is.** Add the closed-form full-rank linear arm (pooled ridge on words, refitted with a pull) to every table. Print the three "by construction" sentences in section 5 and under the main table. Add the scrambled-shop control as the room where the past misleads. Call the counted table from the past what it is: the smallest learner across tasks.
3. **E5 gets the right dial.** Unsorted notes of the new shop 0, 10, 20, 50, 200 at zero sorted bags, sets B and N, all final worlds (closed form). Lab C gets it. Section 7 names the three meanings of "seen". Real-model sentences only as allowed in point 4, with both models' rows.
4. **"Prompt" becomes "code"; soft prompts are taught as the published method** (point 5), with the random-layers control.
5. **Search, the same for every arm, on tuning worlds 901 to 903 only.** (a) New-shop settings are chosen per K, K = 0 included, on the new shops of the tuning worlds, of both kinds together (known style and own style: nobody is told which kind a new shop is). No arm takes the first value of a list. (b) Lists: pull 1e-4 to 1e4; smoothing 1e-4, 3e-4, .001, .003, .01, .03, .1, .3, 1, 3; n_0 1 to 10,000; ridge strength 1e-3 to 100; the same lists for every counted arm and every refit. (c) Before the finals print for every arm and K the score along each list; a best value at an end widens that list for all arms of that kind, first for the arm said to lose. (d) Ties: the more cautious value (larger smoothing, larger pull, larger n_0), stated and scored. (e) Training search as planned, with the score fixed beforehand: mean accuracy over K = 0, 5, 20 on the tuning new shops of both kinds, each arm at its own fit settings. (f) Both reports: own best, and one common training setting.
6. **Sources as in point 6**: the X-MAML sentence on plain training printed; 3.65; "reports the highest test accuracy"; our averages of the AVG rows marked as ours; MetaPrompting without spread and with the reversed cell; XLM-R rows; LangRank's full bracket. Answer line 3 and story line 10 no longer say that published gains from practising are "of the same small size" for X-MAML: say what each number compares.
7. **Words and symbols** as in point 9; practice as in point 10.
8. Minor. Section 3 item 5 "rivals that learn nothing shared": only the own-bags table and the own-bags ridge are that. The design's "(.72 to .81 against .13 to .43)" in answer 1 is pilot 3 with the pull chosen on the exam: do not carry it to the page. Give every table the two limits (commonest destination, best possible on the exam and for the whole world). Peak memory of one job before queueing.

### Success lines for stage 2 (fixed now)

Eight final worlds 4501 to 4508, six shops of set B and six of set N each, 800 exam bags per shop; score per world and set = mean accuracy over the six shops. Every line is reported as the **median over the eight worlds, the eight values, and for a difference the mean with its 95% t interval (7 degrees of freedom) and the number of worlds with a positive sign**. A sentence "X leads" is printed for a set and a K only if the interval excludes 0; otherwise "not settled", with the median.

- **S1, top rung.** Self-labelled counted table minus the best arm that does not use unsorted notes (best fixed per K on tuning worlds), K = 0, 2, 5, 10, 20, 50, 100, sets B and N. Its median accuracy at K = 0 is printed beside best possible. Expected from three worlds: about .998 at K = 0 in both sets.
- **S2, count rule against readers.** Counted from all past minus (a) the best trained network arm, (b) the pooled full-rank ridge, at each K, sets B and N. "Ahead of every network at every number of bags" is printed for a set only if all seven intervals of (a) and of (b) exclude 0 there; otherwise the K are listed. Expected: holds on B by about .015 against (b); fails on N below K = 10.
- **S3, practising.** Practise code minus code each (code fitted), practise layer minus layer each (layer refitted), K = 2, 5, 10, 20, both sets, at own best and at the common setting. "Practising leads" needs the interval to exclude 0 at both settings.
- **S4, the small piece.** Layer [68] minus code [6] on the practised-code reader at each K. Per world the first K at which the layer is ahead; median and range. Set N at K = 100: the code's median, lowest and highest world, and the paired difference to the layer. "Ceiling" is printed only if that interval excludes 0 and the code's median gain from K = 20 to K = 100 is below .02. With the random-layers control beside it.
- **S5, who helps whom.** Zero bags, counted tables from single shops, all eight worlds: same tradition minus other traditions. Share of the 48 shops of set B for which the closest writing names the right tradition and the right style, and the same for the co-occurrence measure, each with a 95% interval and chance (1 in 3 for the style). One relative against the pool: closest minus all, counted and ridge, K = 0, 5, 20.
- **S6, related or seen.** Unsorted notes 200 minus 0 at zero sorted bags, both sets (expected +.04 to +.07). Sorted bags of the tradition in the past 2,000 minus 60 at each rho, over the rotations and worlds run. Rank correlations per world, median over worlds, with the mutual correlation beside them.
- **Controls** (a null counts only if they pass): one style only: code each minus one answer for all, interval holds 0; false friends removed: one answer minus layer each, interval holds 0; scrambled shops (two final worlds, 12 shops each): counted from all past minus own bags only at K = 2 to 20, expected below 0; self-labelled table there, printed as its limit.
- Floors and limits on every table: commonest destination; best possible on the exam and for the whole world; K at which each arm first passes .99.
- If a line comes out against the expectation, the page says so in opening, section, answer, closing table and Readiness.

### Computing limit

30 processor minutes for design and lesson together (13.1 used). Stop and ask at 27. Time one final world first; add up after every call; no call holds a slot for more than 10 minutes; measure peak memory of one job before queueing eight.

**Reviewer's worlds used up:** sorting-room worlds 7401 to 7403.

# Stage 2 (from 26 December 2026)

## 18. Own checks of the review, before anything else

- **The label-free rival reproduces.** With my own programs (`tables.py`, `s2_repro.py`) on tuning world 901: counted table started from all past, the shop's 200 unsorted notes labelled by the table itself, zero sorted bags: .999 on set B and .998 to .999 on set N at four settings (per shop .994 to 1.000). The reviewer's .998 stands. The condition "at least .99 or stop" is met.
- **The style is readable without labels.** My own, block-free form of the measure (which of the words that every past shop writes stand in one note with which other words; correlation with each past shop's table) is in `room.py`. Its hit rate is a result of S5, not assumed.
- **Rulings of the coordinator applied:** 30 processor minutes, eight final worlds 4501 to 4508, ask at 27; trained single-shop readers only on the world of E4 (4501), closed forms on all eight; the page images are accepted and named in the ledger as "rendered by the first author; route not recorded; venue open access; content checked against the official page"; nothing is quoted from the two unread images; "prompt" is "code" (z_i), "soft prompt" only for the published method.
- The three false statements are removed from the programs' docstrings and will not appear on the page: "the style shows in no written word", "agreement needs sorted bags" as the only way to see a style, and every line that treats 20 bags or a refitted layer as the way to learn a new style.

## 19. The plan, frozen before the first final run

Sections 1, 3, 6, 7, 9 to 13 above are the design as reviewed. Where this section differs, this section holds.

**Arms (all are given the twelve past books, the new shop's K sorted bags and its 200 unsorted notes; none is told tradition, closeness or style).**

| Family | Arm | Numbers fitted for the new shop |
| --- | --- | --- |
| Trained reader (16 numbers per word, squared error) | one answer for all; layer each; practise layer; code each; practise code: each with the layer refitted | 68 |
| | each of the five, layer refitted on the bags and on the unsorted notes labelled by the reader itself | 68 |
| | code each, practise code: code fitted | 6 |
| | code each: best past code looked up | 0 |
| Counted table | own bags only | 2,336 |
| | started from all past; from the closest writing; from all past shops with close writing | 2,336 |
| | started from all past, then the unsorted notes labelled by the table itself (**top rung**) | 2,336 |
| Ridge on words (closed form, no narrow middle) | own bags only; all past pooled and refitted; closest writing and refitted | 2,340 |
| Limits | commonest destination; best possible on the exam; best possible for the whole world (10,000 fresh bags) | |

Only "counted table, own bags only" and "ridge, own bags only" learn nothing across tasks. A counted table started from the past is the smallest learner across tasks: a start from past tasks and n_0, chosen on other new tasks.

**Training search (tuning world 901, then 902; nothing else was looked at).** Score fixed beforehand: mean accuracy over K = 0, 5, 20 on the twelve new shops of the tuning world (six of known style, six with a style of their own, together), each plan at its own best fit setting. 400 exam bags per shop in tuning.

| Plan | Score along the rate list .0001, .0003, .001, .003, .01, .03, .1 (decay .001, 1,200 steps, world 901) | Two best on 902 | Chosen |
| --- | --- | --- | --- |
| one answer | .839 .878 **.884** .879 .876 .874 .872 | .001: .921; .003: .910 | .001 |
| layer each | .845 .892 .900 **.906** .904 .899 .862 | .003: .924; .01: .922 | .003 |
| practise layer | .841 .903 **.903** .892 .888 .887 .865 | .001: .932; .0003: .944 | .0003 |
| code each | .829 **.894** .882 .864 .867 .890 .884 | .0003: .932; .03: .922 | .0003 |
| practise code | .858 **.903** .886 .877 .893 .869 .368 | .0003: .937; .01: .917 | .0003 |

- The planned list was .003, .01, .03. Three plans chose .003, its lower end, and code each chose .03, its upper end, so the list was widened for all plans, twice downwards (.001; then .0003 and .0001) and once upwards (.1), until every best value lay inside. This changed the picture: at the planned list code each was at .890 and practise code at .893; at the widened list both are near .90 at a rate thirty times smaller.
- Decay 0 and .001 gave scores within .002 of each other at every rate tried (three pairs per plan); decay .001 is kept. Decay .01 was not run: no best value lay at that end.
- Chosen by the mean of the scores on 901 and 902 among each plan's two best.
- **Length.** Every plan at its chosen rate for 3,600 steps on 901: one answer .884 to .874, layer each .906 to .898, practise layer .903 to .903, code each .894 to .884, practise code .903 to .884. No plan gained, so 1,200 steps stay for all. Rule written here before the check was read: a plan is trained longer only if its score rises by more than .005.
- **Common setting** for the second report: rate .0003 (highest mean score over the five plans on 901: .894; .001 gives .891, .003 gives .884). Practise layer, code each and practise code have it as their own best, so only layer each is trained a second time per final world.
- Practising plans practise with K drawn from 2, 5, 10, 20 and 20 query bags.
- Not run: width 32 (cut 3 of the review; the full-rank ridge stands in for "no narrow middle"). Codes of 3 and 12 numbers are a side run on world 901.

**Fit settings (tuning worlds 901 to 903, 36 new shops, both kinds together, per K, K = 0 included).** Lists: pull 1e-4 to 1e4 (9 values); smoothing 1e-4 to 3 (10 values); n_0 1 to 10,000 (9 values); ridge strength 1e-3 to 100 (6 values). Ties go to the more cautious value (larger pull, larger n_0, larger smoothing, less weight on self-labelled notes). The score along every list for every arm and K is in `provenance/choose-*.txt`; the frozen values are in `fit_settings.json`. What the lists showed:
- Reader, layer refitted on bags and self-labelled notes: its first lists (pull .01 to 100; weight of the notes .1, 1; rounds 1, 3) had best values at both ends with gains up to .017. Widened for all five readers: pull to the full list; weight to 3, then to 100, then to 100,000, where the score no longer moves (.955, .954, .955 at 1,000, 10,000, 100,000: the layer is then fitted on the notes alone); rounds to 10 and 30. This is the arm that the page says loses to the counted table, so it was widened first and furthest.
- Counted tables at K = 0 choose smoothing 3 with n_0 3,000 (300): only the ratio counts there, and smaller and larger ratios are inside the lists through other n_0.
- A pull of 10,000 at small K means "do not move": the scores are flat from 1,000 on (gain 0 to .0003).
- Ridge on own bags at K = 5 and 10 chose pull .0001, the lower end, with a gain of .0005 over the next value (7 of 14,400 bags). Not widened; said here.
- The self-labelled counted table was searched in two steps: smoothing and n_0 with weight 1 and 5 rounds, then weight (.1, .3, 1, 3) and rounds (1, 2, 5, 10) at the chosen pair. It chose weight 1 at every K.

**Finals.** Worlds 4501 to 4508; six new shops of set B and six of set N each; 800 exam bags per shop. Seven readers per world (the five plans, layer each at the common setting, code each with random ways). World 4501 is timed first and also carries E4 (twelve readers trained on one past shop each) and the scrambled shops; 4502 carries scrambled shops and E5's trained rotation.

**Success lines S1 to S6 and the controls** are those of the design review above, unchanged. My operational readings, fixed now:
- "Best arm that does not use unsorted notes" (S1) and "best trained network arm" (S2) are fixed per K by the tuning scores (mean of both kinds), not by the finals.
- S3 at the common setting: layer each is retrained at rate .0003; the other three arms are identical at both settings and the page says so.
- S5's style share is over the 48 shops of set B; interval by Wilson's formula; chance 1 in 3 is stated for the past shops of the right tradition (4 shops, styles 0, 1, 2, 0 or the like: the chance of a right style from a random shop of the right tradition is 5 in 12 when the new shop's style is the doubled one and 1 in 4 otherwise, 1 in 3 on average over styles; printed beside the share).
- S6: the notes are the first 0, 10, 20, 50, 200 of the shop's unsorted notes at the K = 0 settings chosen with 200 notes (said on the page). Sorted bags of the tradition: counted table on all eight worlds and three rotations; trained reader on one rotation set (world 4502).
- Controls: one style only, and false friends removed: three worlds each (4501 to 4503), all three differences printed with a t interval of 2 degrees of freedom, and the page says that three worlds can only show a large effect. Random ways (R_1 to R_m fixed at their random start): all eight worlds, before any reason for the code's gain is given. Scrambled shops: worlds 4501 and 4502, 12 shops each.
- A line that comes out against expectation changes opening, section, answer, closing table and Readiness, and the coordinator is told before the page is written.

**Processor time at freezing: 20.9 of 30 minutes** (stage 1: 13.1; reproduction .02; training search 114.2 + 27.8 + 24.8 + 33.1 + 47.3 s; fit settings 151.9 + 32.3 + 15.8 + 17.5 s and the rounds run). Planned from here: eight finals at about 28 s, E4 36 s, E5's trained rotation 10 s, controls 36 s, code length 12 s: about 5.3 minutes. Cuts if the timed world says more, in the review's order; never a rival, the self-labelled arm or a control of a null.

**Frozen 26 December 2026, 15:00, before any final world was opened.** After the rounds run the notes arms' lists end like this on the tuning worlds: rounds 3, 10, 30 give .952, .951, .951 (layer each, K = 0); weight 1,000 to 100,000 within .001 of each other. Remaining best values at an end are the weight's limit (the layer fitted on the notes alone) and 30 rounds with gains of at most .0013; not widened further. The rounds run cost 62.2 s, more than planned: **21.9 of 30 minutes are used.** To stay under 27 the side run on the code's length and E5's trained rotation are dropped before the finals (neither is a rival, the self-labelled arm, or a control of a null; the counted form of the amount setting runs on all eight worlds, and the trained reader's version stays a pilot number from stage 1, marked as such). If the timed world 4501 costs more than 30 s without E4, I ask before going on.

## 20. Finals against the success lines (eight worlds 4501 to 4508)

Written after the app restart by the author who took over at the page stage; every figure is read from `public/learn-code/nlp-meta/analyse.stdout.txt`, which `check_claims.py` reproduces from the saved runs. Median over worlds; differences are means with a 95% t interval (7 degrees of freedom); "settled" only where the interval excludes 0.

- **S1, top rung: holds.** Self-labelled table .9993 (B) and .9992 (N) with no sorted bag; best possible .9997. Ahead of the best arm without notes (fixed on the tuning worlds) at all seven K in both sets, +.026 and +.086 at K = 0. At K = 100 the close-writing table (not the tuning-chosen arm) is level with it on set B (+.0002, interval −.0002 to +.0005); the page says so. Limit: scrambled shops .238 with no bag.
- **S2, count rule: holds on B, fails on N below K = 5.** B: ahead of the best trained reader (+.026 to +.050) and of the pooled ridge (+.004 to +.024) at all seven K, each settled. N: behind the best trained reader at K = 0 (−.047), level at 2, ahead from 5; behind the ridge at 0 and 2, ahead from 5.
- **S3, practising: leads, settled, already at K = 0.** Code: +.007 to +.011 at all K in both sets. Layer on B: +.037 (own best) and +.015 (common) up to K = 10; not settled from 20 at own best. Layer on N: +.014 at own best up to 10, not settled at the common setting (−.002 to −.003). The lead is present at zero bags (better unadapted reader). Beside the Transfer vs. Meta-Learning result, no reason offered.
- **S4, small piece: the code adapts almost nothing.** Practise code goes from .941 to .945 (B) between K = 0 and 100. Layer minus code level up to K = 20, ahead from 50 in both sets. Ceiling rule met on N (code .934 at 100, gain from 20 .0022, layer ahead +.039 settled) and the code stops near its level on B too (gain .0049). Random-ways control: on B as good as code each or slightly ahead (−.004 settled at K = 0), so no reason is given for the code's lead over one answer; on N code each leads it at all K.
- **S5, who helps whom.** Same minus other tradition +.548 (interval .516 to .581). Closest writing named the tradition 48 of 48 and the style 13 of 48 (interval .17 to .41, chance about 1 in 3); standing together named the style 46 of 48 (.86 to .99); agreement on 10 bags 35 of 48. One closest shop lost to all past at K = 0 (counted −.085 B, −.011 N; ridge −.076 B); all shops with close writing gained +.014 (B) and +.035 (N).
- **S6, related or seen.** Unsorted notes 200 minus 0: +.036 (B) and +.129 (N). Past bags of the tradition 2,000 minus 60: +.229, +.149, +.055 at closeness .25, .55, .90, each settled: **sorted tradition bags matter, the stage-1 pilot reading did not hold**, and the page says so. Rank correlations: counted score with rho .98, with closeness .97, rho with closeness .99.
- **Controls.** One style only: code each minus one answer +.009, +.009, +.027 at K = 0, 5, 20 on three worlds, all intervals hold 0. False friends removed: one answer minus layer each +.010, +.011, −.002, all hold 0. Both passed as planned (a null there); three worlds show only large effects, and the page says it. Scrambled shops: counted from all past minus own bags −.148/−.149 at K = 2 and −.175/−.162 at K = 5.

Lines that came out against expectation (S2 on N, S6's amount) are in opening, sections, the closing table and Readiness.

## 21. Computing after the finals

Eight final worlds 267.5 s (34.4, 30.9, 30.1, 33.4, 29.5, 29.6, 44.2, 35.3); controls 42.8 s (six runs of 6.0 to 8.4 s); analysis 0.84 s a run, three runs; first check 1.1 s; tests and hand calculations a few seconds; `check_claims.py` about 2 s a run with its analysis. **About 27.3 of 32 processor minutes in all** (ask line 30). Peak memory 552 MB in world 4501 (first form of the program, which kept every exam in memory), 177 to 257 MB elsewhere. Dropped before the finals and said so on the page: codes of 3 and 12 numbers, E5's trained rotation, width 32.

## 22. After the closure review (round 1)

- Ridge on words, all past pooled and refitted, minus the best trained reader fixed on the tuning worlds (new row S2c in `analyse.py`): set B +.013 to +.032, set N +.008 to +.020, settled at all seven K in both sets. It now stands in the opening, sections 5 and 6, the closing table and Readiness.
- Sources: the closure reviewer opened the five official ACL Anthology PDFs and found every quoted figure as printed; the X-MAML AVG means are 66.314 and 69.867. The route of the page images is therefore the official Anthology PDF. The few-shot development set is "2.5k instances" in one column and "2k development examples" in the other; the page now says "about 2,000 to 2,500".
- MetaPrompting's strongest rival with a four-collection average, ContrastNet (71.84 / 81.85), read by me from the stage-1 page image of Table 1, is named on the page.
