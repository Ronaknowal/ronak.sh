# Design review: row 25, Decision Transformer & Sequence Modeling for RL

## Design review (25 December 2026, second reviewer)

**Verdict: APPROVED with 15 required changes.** The main idea, "the number selects pages, it does not make coins", is right and rarely taught this clearly. The exact tables hold. One hand argument is wrong (the poster), several planned runs have an answer fixed before they start, and one small change to the poster notebook gives the lesson what it lacks: a case where the number **and** the sequence are both needed. No second design round is needed.

### What I recomputed with my own code
Scripts: `<scratchpad>/design2/dt/` (own exact laws by writer, own tables, own search at the poster; the author's networks for new questions).

| Claim | Mine |
|---|---|
| Ask 3: 16 pages, play 3/4, rest 1/4; ask 6: play; ask 30: 1 page, Opera, truly worth 1 | same |
| Writers 8.1, 10.5, 18.6, 5.2; best 21 in both streets; best inside the logged pairs 21 in all four cases | same |
| The whole asked/received table, four cases, 3 to 60; which numbers are not logged | same |
| 30 brings 6 and 21 brings 21 on the lucky street (*whole*); 12 is the end in *halves* | same |
| Clone 12 in all four; one step of improvement 15 in *whole*, 12 in *halves* | same |
| Sampling changes a row by less than 1 coin between 3 and 60 | same (at most 0.81) |
| Asked number: 5, 5.56, 6.17, 6.86; 21 down to 0; 11 tokens before the choice in half-hour 3 | same (by hand) |
| Torn page: at least 9 | same |
| Practices 1, 2, 3 | same |
| First street (10 with chance 0.1), exact: 30 brings 6 | same |
| Poster: "place and half-hour at most 15"; "number network at most 18" | **both wrong**: 17 and 19.5, change 1 |

Expected pages of 300 in *whole*: 12.9 with 21, 9.7 with 30 or more, 0.7 with 60 or more.
Read, not rerun: "ask 9, then 12 again"; the averages-instead-of-luck repair; the author's network pilots (the table agrees with the logs).

**New pilots** (author's networks, step 3e-3, 300 updates, 3 spent seeds; signs only):

| Notebook | Asked | number network | sequence clone | transformer | clone, best 10% |
|---|---|---|---|---|---|
| poster, readers 0.2, early 0.4, late 0.4 | 21 | 15, 15, 15 | 15, 21, 15 | **21, 21, 21** | 15 |
| *whole*, lucky, Opera writers 0.02 instead of 0.2 (0, 0, 2 lucky pages) | 30 | 9, 21, 6 | not run | 21, 21, 21 | not run |

Processor time: transformer 5 to 6 s, number network and clones 1 to 2 s for 300 updates. The times in the design were clock times on a busy machine.

### Decisions

1. **The changed prize stays.** Do not run the first street as an arm: prize, chance and number of lucky pages all changed at once, so it shows no cause. Instead run **"few lucky pages"**: the present street, Opera writers 0.02, early 0.38. Only the number of lucky pages changes. It lets the reader see when the fault does *not* appear. The page tells the first street in two sentences beside that result (change 3).
2. **Tuning on the steady twin: fair, but do not tune on true scores.** Change 4.
3. **Budget: up to 30 processor minutes**, change 5. Lucky *halves* stays exact only.
4. **The 21 inside *halves*: yes.** State it, say it was found by trying all plans inside the logged steps, link IQL, do not show the backup. Row 24 has the same boundary.
5. **Names:** all accepted, with limits in Round 21 below. *Writer* is also row 24's word. Say once: "the driver of the offline lesson".
6. **What the transformer and the number are good for:** change 2.
7. **Sources:** changes 11 to 14.

### Required changes

1. **The poster's ceilings.** The poster is read in half-hour 0, so a rule without memory can still turn it into something it will see later. *Place and half-hour only:* on Bridge nights walk away at once, wait at the Opera, come back to the Bridge for the late crowd (13), on Station nights stay (21): **17** on average. *With the number:* on Bridge nights play at once, on Station nights rest once; the different numbers left, 18 and 21, then tell the nights apart: 21 and 18, **19.5**. 15 and 18 are the best only for rules that ignore the poster. Print 17 and 19.5 as what is *possible*, 15 as what the logged pages lead a network to, and never "it cannot remember". This is also a fine sentence for 3.5: the asked number is a small memory.
2. **Make the poster a two-by-two test.** Use readers 0.2, early 0.4, late 0.4. Exact, commonest action: without memory 15 with or without the number; memory without the number 15; **memory and number 21**. In the design's notebook (readers 0.6) the sequence clone already gets 21, so the number is never shown to matter together with the sequence. With the new one, four networks (number yes or no, sequence yes or no) separate the two causes. Keep one exact line for readers 0.6: there the sequence clone gets 21 too. Then the page may say, each sentence only if the fresh runs bear it out:
   - *The number* is good for choosing one kind of evening out of a mixed notebook, and one network can be asked for many amounts. Filtering the pages does the first as well, not the second.
   - *The sequence* is good when something seen earlier matters and is no longer visible.
   - *Both together* are needed where both hold, as at the poster. For the notebooks without a poster, if the final runs agree: "A table look-up or a small network scored the same in k of 10 runs."
   Not allowed: "the transformer is better", "the sequence is useless", "the number makes the coins".
   Add one arm there: a **best-trips sequence clone** (keep the best tenth, sequence, no number). It may well reach 21, and the reader must see that.
3. **Lucky pages as the cause.** Two notebooks, 20 in place of 10 for the few-lucky one, because its runs will differ. Print the count of lucky pages beside every run. Allowed: "With about ten lucky pages of 300, asking for 30 sent k of 10 networks to the Opera; with about one, k of 20." In my three runs the number network was unsteady (9, 21, 6), so plan the sentence "mixed".
4. **Choose settings without true scores.** Each arm takes the setting with the lowest prediction loss on 300 *fresh pages* of the tuning notebooks (steady *whole* and the poster, seeds 200 to 202), ties to the first in order. This is what someone with only a notebook can do. It also removes the trap of section 11, since a hardly trained network has the higher loss. The same setting serves the lucky street and *halves* unchanged. Say: "Settings were chosen by how well each network foretold the writers' actions, never by coins." The best-trips share is fixed at 0.1; 0.05, 0.2 and 0.4 are shown for information.
5. **Run plan.** Ask first whether a run can come out differently.

   | Notebook | Arms | Runs | Question |
   |---|---|---|---|
   | steady *whole* | clone, best-trips, number network, transformer | 10 | does asking beat cloning? |
   | lucky *whole* | the same four | 10 | does luck reverse it? |
   | few lucky pages | number network, transformer | 20 | how many lucky pages does it take? |
   | steady *halves* | number network, transformer | 10 | what does a network do with a number nobody reached? |
   | poster, readers 0.2 | clone, number network, sequence clone, transformer, best-trips sequence clone | 10 | number, sequence, or both? |

   Settings: step {1e-3, 3e-3} x {300, 600} updates. Fresh runs about 17 minutes, tuning about 9. Drop first: best-trips sequence clone, then the second ten of few-lucky; never the poster's four or the lucky *whole*. Decide now that there are no further seeds; drop "if the clock allows".
   *Left out because the answer is known:* a sequence clone in the notebooks without a poster (nothing is hidden there, the exact clone gives 12); clones in *halves* (12). Lucky *halves* adds no new sentence.
6. **The success test cannot be passed in *halves*.** Highest logged number 12, clone 12. Take that case out of comparison (a). Report instead the curve from 12 to 60 and "k of 10 networks fell below 12 when asked 21".
7. **Which number is asked.** "The highest logged return" is 60 on about half of the lucky notebooks, carried by one page, and 30 on the others. Main number: **the highest that stands on at least five pages**, fixed now (21, 30, 12, 21). For the few-lucky notebook ask 30 always. The highest logged number is shown beside it. Say that five is our choice.
8. **Intervals.** Many arms will give one value in all runs, and then the bootstrap has width 0. Print "10 of 10 runs" with the exact interval (69 to 100%), and the bootstrap only where runs differ. IQM hides the rare bad run: show every run, and the mean beside it.
9. **"The return alone does not join halves": give its limit.** Our table and pilots do not join. But Brandfonbrener and others, appendix B, built one data set ("stitch-easy") on which a network with state and return, asked for a number not in the data, did nearly as well as value methods, while the Decision Transformer failed because it saw the history; on their harder set both failed. So write "not in general, even with endless data; a network sometimes does it by luck of how it fills gaps". The sentence "nothing was selected" is true of the table only.
10. **Clone is not the writers.** The notebook's own mean is 9.8 coins in *whole*, the clone gets 12. One sentence, as in row 23, so that "beats the clone" is not read as "beats the writers".
11. **RvS, table 1.** The text copy of this table is scrambled and may not be used. A rendered page, read through a page reader, gives Gym 54.7 (network with the number), 57.0 (DT), 56.2 (filtered clone), 63.0 (CQL); AntMaze 53.5 with a goal, 25.6 with the number, 19.8 DT. These agree with the design. Its Gym average **includes the random data sets**, unlike CORL's: say it if both are named. The authors marked some AntMaze numbers as version v0.
12. **CORL.** No copy lies in the papers folder. A page reader confirms clone 50.40, best tenth 69.29, CQL 78.28, IQL 81.63, DT 73.84; 4 seeds, v2, last scores; DT kept its own training length. Open the table itself and name version 4 (October 2023). If it is the main table, show the rows by data set too: an average over nine hides where filtering wins.
13. **DT's own tables.** Table 3's reading agrees with mine (56.1, 56.7, 52.7, 49.4, 39.5, 43.5), but two cells are shifted in the text: check on the rendered page. Table 4 has four games; Breakout alone is the best case. In Qbert the clone and the best quarter are ahead of DT. Print all four or say so. "Some games go beyond the best logged return" needs the game's name (Seaquest).
14. **Read before use, or leave out.**
    - *ESPER:* the results table is fine; say its groups are learned by a separate network and that our table is told the groups.
    - *Trajectory Transformer, Online DT, Diffuser, Decision Diffuser:* at most two sentences each, on what the opened parts state. "Its sampling joins trips" stays the authors' hypothesis.
    - *Bhargava:* state that the noise was added when testing, not in the data. This is another kind of luck than ours.
    - *Brandfonbrener's bound:* conditions in words, no formula, since the proof was not checked.
    - *Omori:* "sparsified" and "workshop" stay beside the numbers; the spreads overlap.
    - The five papers found by search: further reading only after they are opened.
15. **Practice.** Exercise 2 repeats section 3's luck; keep it for the threshold, but let the town's 10 also vary, so the reader has to state the rule. Exercise 6's fourth log is the poster again: use a case where the needed fact is *not* in the log, so that no sequence helps.

### Overlap
- *Row 9:* memory, padding, reset: links. *Row 11:* one sentence is right. *Row 22:* planning: right.
- *Row 23:* clone, best-trips clone and choosing without trials are linked. *Row 24:* owns joining; its design names this lesson in one clause. *Row 26:* one sentence on drift; "copying with a number" may be called that.
- *Transformer lessons:* section 5 must not explain attention again. Causal Language Modeling owns "predict every position without seeing tomorrow"; Language-Model Batches owns padding. New here: three tokens a step, one time embedding, reading at the state token.
- *Row 27:* goals in place of numbers: one sentence and a link.

### Order
Good: counting before networks is what makes the lesson work. Section 7 (torn pages) is needed before anyone uses a real log, so put its one-line warning on the main route in section 6: "a page that was torn off has no known number".

### Optional
- Lab D could show the poster's four networks as a two-by-two.
- Drawing 9 with six panels stacks badly on phones; the curve for *halves* can stand in section 4.

## For rl-terms.md (Round 21)
### Round 21 (row 25, 25 December 2026)
| Symbol or word | Meaning and limits |
|---|---|
| ask_t; `ask` | number asked for at step t: coins still wanted. Papers: target return, return-to-go at test time |
| *return-to-go* | the papers' word for G_t with gamma = 1, read from a finished page |
| *asked* / *received* | number given at the start / true mean return of the policy it produces. Row 22's *received* is the same idea; its *promised* is an estimate, *asked* is not |
| *writer* | a behaviour policy that filled pages; the notebook of rows 23 and 24. Row 23's story says *driver* |
| *page*; *torn page* | one episode in the notebook; one cut from outside |
| `context` | steps the model sees (paper: K) |
| *number network* | network with state and asked number, no history (RvS-R) |
| *sequence clone*; *best-trips sequence clone* | the same transformer without the number; the same after keeping the pages with the highest returns |
| *whole*, *halves*, *lucky*, *steady*, *few lucky pages* | row 25's notebooks and streets. Row 27's *whole* and row 28's *steady* are other words |
| *reader* | row 25: the writer who follows the poster. Do not also call the person at the page "the reader" beside it |

| Matter (row 25) | Decision |
|---|---|
| Asking for a return | selects pages. Never "aims at", "tries to reach" |
| Joining by a return | "not in general"; joining by value backups is row 24's |
| Settings in fixed-data lessons | may be chosen by prediction loss on fresh pages when the arms are all copies of logged actions; if true scores are used, the caption says so |
| Several causes (number, sequence) | crossed in four arms, as in row 28 |

World: busker's evening with steady twin and poster (row 25). For practice: fruit stall, taxi rank, chimney inspections.
