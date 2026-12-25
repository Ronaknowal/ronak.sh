# Design review: row 30, Landmark RL Systems (AlphaGo, AlphaZero & MuZero)

## Design review (25 December 2026)

**Verdict: APPROVED, with 15 required changes.** The board, the eight simulations, the table loop and the order are right. Three things are wrong and would reach the page: the hunch does *not* miss the winning first move; half of the success number cannot fail; and "it forgot the rest" is mostly "it never saw the rest".

### What I recomputed with my own code
Own board, solver and search (`scratchpad/rlreview/r30.py`, `r30a.py` to `r30h.py`), nothing taken from the pilots.

| Claim | Mine |
|---|---|
| 4,707 positions; 2,602 / 1,321 / 784; 2,416 decision positions; 10 lines; first moves draw, win, draw, draw; even draw 0.448 | same |
| Hunch 0.703; average result 0.090 | same |
| **"There is one winning first move, and the hunch misses it"** | **Wrong.** The chances on the empty board are 0.1, 0.4, 0.2, 0.3: the favourite IS slot 2, the winning move. Alma gives the win away later (below) |
| Eight simulations at P, every path, value and count; 1, 3, 6 after ten | same in every row |
| Table 3.3 up to 64 simulations | same within 0.002. The small differences come from ties (change 4). Worse: 28.6, 19.7, 11.6, 3.6, 2.0, 1.7, 0.6% |
| Even prior and value 0: 0.915, 0.978; even prior with hunch value: 0.969, 0.986; hunch prior with value 0: 0.957, 0.990 | same within 0.001 |
| Hidden move first tried at 98 or 1,822 | **100 and 1,793** with the page's own tie rule. 1,822 is a step of the pilot's search grid (`n += n//50`); 98 is rounding in a tie that begins at 97 |
| Table loop: 16 simulations 0.962, 0.995, 1.000, 1.000, nothing lost from round 4; 4 stays at 0.936 to 0.937; 2 at 0.747; 1 never moves | same |
| 2,074 codes, largest 161; same counts at 32 simulations | same (up to four boards of every code with more than one) |
| Blind value: 518 positions; 7, 2, 7 against 2, 13, 1; 0.969 against 1.000 | same |
| Policy loss 1.004, floor 0.898; practice 1 and 3 | same |

New, exact:

| Question | Result |
|---|---|
| Where does the hunch lose the win? | On her third move. After 2, 4, 2, 2 (Alma, Bruno, Alma, Bruno) only slot 1 wins; its chance is 0.143, slot 4 has 0.429. With the hunch the search is right for good only from simulation 187; 16 and 64 simulations still choose slot 4 and lose |
| One larger search against repetition | One search of 48: 0.985, of 64: 0.990, of 128: still loses the game from the empty board; 256: loses nothing. Four rounds of 16 (64 for each position in all): 1.000, loses nothing |
| Loop with only the chances replaced / only the value replaced | 4 simulations: 0.809 / 0.913 (both 0.936). 16 simulations, round 4: 0.983 and the game lost / 0.990 and nothing lost (both 1.000) |
| Loop started from an even prior and value 0 | 4 simulations: 0.956 **and nothing lost from the empty board** (from round 7). 16: 1.000 in round 4 |
| Can the second player lose anything from the empty board? | No. With best play they have already lost. It is 0 for every player, also the untrained network, in every line of the pilot logs |
| Hunch inside one code | differs in 306 of the 637 codes that hold several boards |
| Codes with wrong arrows (3 draws each) | 5% wrong: 0.899 to 0.904 at 16, 0.954 to 0.962 at 64 (no fault: 0.915, 0.978). 20% wrong: 0.866 to 0.891 and 0.899 to 0.930 |

Training, the author's program with three printouts added, seeds 900 to 902, width 128, 60 rounds. Three runs: a reason to plan, not a finding.

| Arm | Share, network alone | Decision positions ever met in training | Share with 16 simulations |
|---|---|---|---|
| From the empty board, last 10 rounds kept (E) | 0.651, 0.691, 0.701 | 9 to 13% | 0.892, 0.908, 0.883 |
| From the empty board, **everything kept** | 0.715, 0.805, 0.748 | 9 to 13% | 0.949, 0.959, 0.940 |
| Random first moves, last 10 rounds (A) | 0.863, 0.893, 0.890 | 33 to 35% | 0.970, 0.971, 0.977 |

No search, 512 games, seed 900, three other settings: 0.698 to 0.738, having met 82 to 90% of the decision positions; the game from the empty board lost each time.

*Read, not rerun:* average results at 128 simulations, noise at the root (72%), the other value errors (0.948, 0.907), the regularised-policy formula, random playouts, reanalysis, all pilot runs of the author. *Opened:* the author's saved texts of AlphaGo, AlphaGo Zero, AlphaZero (both), MuZero and Wang at the passages used below; the `mctx` page; abstracts of 1712.01815 and 2306.00840. The review site of the Gumbel paper asks for a browser check; I stopped there.

### Could it come out differently?

| Control or arm | Could it? | Use |
|---|---|---|
| Second player from the empty board | **No**, always 0 | leave out of the success number and the tables |
| 1 simulation repeated | No: all visits go to the favourite | a check, and the "search switched off" case. Say why |
| Same counts in codes and boards | No: the codes are built so | a check. The contrast is a table with wrong arrows |
| Empty board, value 0, no ends reached: counts copy the prior | No | a check of the program |
| 4 simulations repeated | Yes, and it depends on the start | print both starts |
| One search of 48 or 64 against rounds of 16 | Yes | **missing; add** |
| Only chances or only value learned | Yes | **missing; add, exact, no training** |
| A against B | Yes | differs in simulations and so in effort; same games, updates, store |
| A against C | Yes, but not clean | also 4 times the stored moves with the same 20 updates, so each is reused a quarter as often |
| A against D | Yes, but not clean | differs in the policy target, games (32 / 512), reuse (ten rounds kept / each move once), updates (20 of 128 / 2 large), root noise, entropy term |
| A against E | Yes | starts differ, and with them how much is ever met |
| E against E with everything kept | Yes | **missing; the only test of forgetting** |
| F at 64 against the networks | Yes | network alone against search is not equal effort at play; print both columns |

### Decisions
1. **World and measures: approved.** `lost_result` from the empty board is reported for the first player only. After two discs both roles stay.
   **Terms:** `c_puct`, prior(a|s), pi_search, `tau_visit`, `n_sim`, `mix_noise`, `conc`, inner_k with encode, advance, predict, *hunch*, *result*, *decision position*, `share_best`, `lost_result`: approved. ***Code* is not:** row 22 owns code_t. Use ***future number*** (`future_id`), "boards with the same future".
   **Time: up to 35 processor minutes**, for a changed set of arms: A, B, D, E and E-all. **Drop C**; it is not clean and the table loop answers its question. The machine rules stay.
   **Forgetting stays in the first pass**, as one short part with the right name (change 3).
   **Success number: 90% stays, k of 10**, with the second half corrected to "loses nothing as first player from the empty board". Write in the plan that this changes no pilot verdict.
   **Arm without search: plain policy gradient.** No PPO. The sentence about it must be narrow (change 9).
   **AlphaTensor and AlphaDev:** one joint sentence in the deeper part, "DeepMind reports", no numbers.
2. **Switched-off parts.** With the additions all are shown: search without learning (F and one long search), learning without search (D), network alone (every arm), repetition with 1 simulation, only chances, only value.
3. **Is the board right for "does repeating help?" Yes**, because each position has a known answer and one search of 128 still loses while four rounds of 16 do not. The page may claim: "with 64 simulations for each position, four rounds of 16 ended better than one search of 64, on this board". It must say beside it that the loop searches all 4,707 positions, far more simulations in all than one game needs. It may not claim that learning is needed here. In section 1 and again beside the runs: "64 simulations with random playouts and no learning already find a best move in about 99% of positions."
4. **Is arm E enough? No.** With only the starts changed it shows that narrow starts hurt. In my runs keeping everything recovered a part, and most of the gap to A stayed: those positions were never met. Two causes, two names.
5. **MuZero section: teaches the right idea, but as built it could mislead**, since perfect codes show only the end that MuZero aims for. With the wrong-arrow table, and its limits in the first pass, it is honest.
6. **Length.** Readers expect: Fan Hui, Lee Sedol 4-1, Zero 100-0, chess, shogi and Go with AlphaZero, Atari with MuZero. All in one table and one strip. Join sections 10 and 11. Leave out: the drawing of the regularised policy, the case "0.3 for whoever moves" (one sentence stays), EfficientZero's numbers, arm C.
7. **Sources:** see changes 12 and 13.
8. **Sentence for row 29:** "AlphaZero always played against its newest self, and a new version did not have to win a test first; its progress was rated in games among its own versions and one outside program." The author's wording ("the opponent on whom progress was measured was another program") is not right: the final paper rates "iterations of AlphaZero during training, and also a baseline player".

### Required changes
1. **Correct the story of the first move.** Remove "the hunch misses it", "throws the first move's win away" and the ending "Alma plays slot 2" as the thing learned. True and better: her hunch starts right and gives the win away on her third move; there only slot 1 wins. Use that position in PriorLab or RepeatLab and in the closing. Correct "the few hard positions stand at the start" in the same way.
2. **Take the second role out** of the success number and of every "from the empty board" column. One sentence says why it is always 0.
3. **"Forgot the rest" becomes two results:** *never met* (about a tenth of the decision positions occurred at all) and *lost again*. Print for each run: share ever met, share right among those, share once right and now wrong. Add the arm E-all (all rounds kept, E's setting).
4. **Ties.** Fix one rule: scores closer than 1e-9 count as equal, the lowest slot wins, in Python and JavaScript. Recompute every table with it. Otherwise the promised check on every position will fail on ties.
5. **Hidden move:** 100 and 1,793, or the values of the rebuilt program with that rule. Say "about 1,800" in the text. Never report a value found on a grid as exact.
6. **Add one long search beside the loop** (48, 64, 128, 256), with the total number of simulations of both.
7. **Add the loop with only the chances and with only the value replaced** (exact). On this board the value carries more. This also tests the sentence "knowledge moves back from the ends".
8. **"4 simulations: stuck" depends on the start.** From an even hunch the same loop reaches 0.956 and loses nothing from the empty board. Say: "a poor hunch held it back".
9. **Arm D.** List all differences beside the figure. Replace the planned sentence by: "On this board, for about the same number of network answers, this loop did better than this policy gradient." Tuning at the edge of the grid is extended at both ends.
10. **Tune E itself**; it may not take A's setting unseen. Every arm starts from the same networks for the same seed.
11. **Future numbers.** Call the equality a check. Say that it holds with an even prior and value 0, because the hunch reads the board and differs inside a group. Add the table with 5% and 20% wrong arrows, with several draws, and call it "our own faults, not MuZero's". CodeLab gets that switch, so that its two counts can differ. Move these to the first pass: MuZero learned its model, does not see ends inside the tree and masks moves only at the root.
12. **Matches, complete and with conditions.** Add from the final paper: shogi against Elmo 91.2% won; Go against AlphaGo Zero 61% won; the book match had little variety, over 90% draws. Preprint and final paper are two rows, never mixed. AlphaGo Zero's 100-0 was against the version that beat Lee. Say "in the authors' own matches".
13. **Read or leave out.** MuZero's tables before any Atari number; otherwise only "best mean and median at its time, by its own report" and the link to row 20. The numbers of the Gumbel paper (2 against 16 simulations) only from a text the author has opened, not from a summary. The Stockfish critics only with name and article, no hash remark. AlphaTensor and AlphaDev as decided. `mctx`: I opened its page; it offers `muzero_policy` and `gumbel_muzero_policy`, takes a root and a `recurrent_fn`, and recommends the Gumbel one. The author must read it too.
14. **Use the published controlled test** in MuZero, section 4: MuZero against a version with a Q-learning target that used no search at all, and MuZero trained with fewer simulations. It speaks for "search as teacher" on a large task. One paragraph with its limits: one game (Ms. Pacman), the first comparison changes target, heads and search together, and the reason given is the authors' own guess.
15. **Rename *code*** to *future number* everywhere, including CodeLab, drawing 9 and the program.

### Overlap
- Rows 2, 3, 12: recalled in a line each; no clash. Row 4: UCB1 beside ours in one line, right.
- Row 20: no Atari ranking here. Row 22: learned models and value equivalence stay there; link. Wrong arrows here are shown only through the search.
- Row 28: `lost_result` is its gap with the role fixed; say so once. Row 29: opponents, leagues, ratings stay there; use the sentence above.

### Order
Good. Failures before repetition is right. In section 6 the order should be: loop, one long search, only chances or value, then the network. History after the mechanism is right.

### Optional
- Drawing 7 can mark two boards: her third move (2, 4, 2, 2) is repaired in round 3, her second (after 2, 4) in round 4, and that is the last of all. Wrong positions left after rounds 1 to 4: 91, 11, 1, 0.
- Practice 9: ask for the test first, then the cause.
- A line under the bill: how many simulations one whole game costs at 256 a move.
