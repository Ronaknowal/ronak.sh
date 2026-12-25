## Author record

**Lesson:** Policy Gradient Methods (REINFORCE, A2C), row 12 of the Reinforcement Learning module. New lesson, built 24 December 2026 from `research.md` (design, then "Resolutions" for the six changes of `design-review.md`).

**Scope.** Why learn a policy; the score-function gradient of one decision, checked exactly; softmax and Gaussian policies; REINFORCE and reward to go; the policy gradient theorem with d_pi(s) and the gamma^t that common code leaves out; the step to a critic; A2C targets, loop and loss; a small comparison on CartPole; the entropy bonus. One sentence on baselines and two on a blind critic, both linked to row 13.

**Files.** `src/learn/data/topics/policy-gradients.jsx`; `src/learn/components/lesson-labs/policy-gradients-reading-flow/`; `src/learn/data/policy-gradients-model.js` (labs) and `policy-gradients-results.js` (written by `make_results.py`); `public/learn-code/policy-gradients/`.

### Checks

| Check | How | Result |
|---|---|---|
| Gradients, scores, targets, updates | `test_policy_gradients.py`: exact values against finite differences and simulation; targets against a plain loop on 300 random cases and against three usual faults | 10 checks passed |
| CartPole | byte copy of row 7's `rl-contracts/cartpole.py` | equal at the end |
| Labs | `check_labs.mjs`, then `check_labs.py`: 616 corridor states and all resting points against Python; sampled estimates against exact mean and spread; 1,000 bonus runs per cell beside `entropy_runs.txt` | corridor values equal; samples agree |
| Practice | `check_practice.py` recomputes tasks 1 to 7 and runs the code printed in 4 and 6 | agrees |
| Outputs on the page | `check_outputs.mjs` | every rendered output found in its saved file |
| Layout | `check_layout.mjs`: 390, 768, 1280 px at 16 and a real 32 px default font | no overflow, clash, cut word, small label or line through a label in all six cases; every drawing looked at |
| Lab sweep | same script at 390 px, both fonts, 727 states | no clash, no overflow; largest span of drawing, controls and sentence 516 px (16 px font), 779 px (32 px font), under one screen |
| Text | `check_page.mjs` | no KaTeX errors, no process words |

### Results a reviewer should know
- **Nothing is settled on CartPole.** IQM scores 360, 401, 363, 292; every interval of a difference contains 0. The page says so and does not name a cause.
- **A2C failed in 4 of 12 fresh runs** at the step size its three practice runs preferred (one of those three had failed too). Three of the four are lock-ins: entropy near 0, return near 10. No rescue with a bonus or smaller step was run, and the page says that.
- **Step-size grids were extended twice** because a choice lay at an edge: CartPole by 0.03 for all arms (48 tuning runs instead of 36, 96 runs in all), the corridors by 0.001 and 0.0003. Fresh runs of the corridors were seen at 0.003 before the last grid; the same seeds were then used at 0.001.
- **`a2c.txt`** shows one seed with two step sizes. The first version showed only the large step, which happened to lock in; the small one was added because the pair teaches more. The page says that two runs prove nothing.

### Honest limits
- Sutton and Barto, chapter 13, could not be opened (certificate error at the authors' site, tried again in stage 2). The page says so and quotes nothing from it.
- Stable-Baselines3 is not installed: its three lines are labelled "not run here".
- The Gaussian policy is tested for its scores and trained on no task.
- 12 runs per method and one easy task are too few for a ranking.

## Closure (round 1, 25 December 2026)

**Verdict: NOT ACCEPTED.** The mathematics, programs, labs, links and layout are right. Eight text or drawing defects block; none needs new CartPole training.

### Blocking
1. **Section 9: required change 1/2 is not fully on the page.** The design review asked for the share of episodes that were cut. It is only in `compare_table.txt`, which the page does not link: 3.5%, 21.5%, 10.6%, 2.5%. Print it. Say also that the first two methods have no V, so they count a cut as an end (this departs from the module's rule and is the reason the second comparison has two changes), and that every update limits the gradient norm of each network to 0.5.
2. **Section 9, second table, row 1, and the paragraph after it.** "What differs: the zero point of the return" and "even a clear difference in its second row would have two possible reasons" imply one reason in row 1. The step sizes differ too (0.003 against 0.01). Add "and the step size chosen for each".
3. **Section 9: an untested cause.** "The learned critic starts out wrong, and it has to learn from the same few steps" explains a gap that is not settled. Delete it, or call it a possible reason that was not tested.
4. **Section 5 and `data-provenance.md`: corridor seeds.** The provenance file says "200 new runs (seeds 2000 to 2199)". They had been seen at step 0.003. The choice itself used only seeds 1000 to 1099, so the medians stand. The verdict "not settled" does not carry over: on 400 unseen seeds at 0.001 (7000 to 7199, 8000 to 8199) reward to go is ahead by 0.002 to 0.007 (middle runs -3.611 and -3.606 against -3.605 and -3.604); all 600 together give 0.002 to 0.006. Run and save an unseen set, disclose the earlier look in both places, and say that the gap is settled but tiny. Do not drop the first set silently.
5. **Further learning: "We could not open this chapter while writing".** Of no use to a reader and out of date. Replace by: "Second edition, 2020 printing, chapter 13. Section 13.1: reasons to learn a policy, with Example 13.1, a short corridor whose best rule is random. 13.2: the theorem and its proof, without a discount. 13.3: REINFORCE; its box has the gamma^t. 13.4: baselines. 13.5: actor and critic, one step at a time. 13.7: Gaussian policies." In section 1, name Example 13.1 for the similar world.
6. **Section 6, last deeper paragraph.** "Starts that reach every state" reads as "every state can be reached". Theorem 5.1 needs a start chance above 0 in every state; its Remark 5.1 leaves the other case open. Write "episodes that may start in every state".
7. **The opening question has no answer near the end.** The only late mention is in section 10, which the first-pass route skips. Add one sentence to the last section.
8. **Unnamed axes.** Upright axis of the hill in section 1 and of the climb lab (J); sideways axis of the draws lab (estimated slope); rows and columns of the A2C piece (environment, step). Section 7 should say that a bar reaches one spread to each side of 1.2.

### Minor
- Section 5 credits Williams (1992) with the update that contains gamma^t and reward to go. Name him for the method and Sutton and Barto, section 13.3, for this form.
- Empty cells in the row "average" of the first table become "Chance:" and "Reward:" with nothing after them at 390 px. Use a dash.
- Section 10: "the bonus rescues most of the lost runs" is true for weights 0.3 and 1, not 0.1 (21.7% to 15.4%). The 21.7% is a low draw: seeds 6 to 8 give 24.8%, 25.8%, 24.9%, and 4,000 runs of my own code 25.0%.
- Andrychowicz and colleagues give two guesses; the first is that PPO's loss already limits the step. Say that the test used PPO.
- Discount: no plain sentence at first use ("a reward k steps later counts gamma^k").
- The actor-critic drawing writes "p, r" in the world box, while p is the chance of going east.
- "Practice runs" for tuning runs: the module keeps "practice" for the exercises.
- Bonus lab: the key shows a diagonal cross, the drawing an upright one.
- `a2c.py` says it trains one run in half a minute; it trains two (README: 2 minutes).

### Checked
- Own code: theorem and score identity against finite differences; best p 2/3; both rest points; four spreads and their common mean 1.2; blind critic 0.8 with J -4; Gaussian slopes by integration; entropy cells and end points; practices 1 and 3 by code, 2 to 7 by hand.
- `runs.json`: every score, interval, last check, failure and update count of section 9 recomputed; intervals agree within 2 points. 48 tuning and 48 final runs. The fourth step size is disclosed on the page and the reason in the provenance file. Lock-ins: seeds 1001, 1007, 1011, entropy 0.001 or less at the end.
- Reruns: final seeds a2c 1001, minus average 1000, minus V 1005, equal to the saved three decimals. `one_decision`, `corridors`, `no_hill`, `entropy_runs`, `a2c` print the shown output; 10 tests pass. Hashes equal; CartPole equals row 7's file.
- Built page: all lesson ids exist in the catalogue, all file links exist. Pages at 390 and 768 px (32 px font) and 1280 px (16 px) looked at; 390 px at 16 px by script only. Labs at 768 and 1280 px in both fonts: 1,788 states each, no clash, no overflow, largest gap 355 px; 1,672 climb states agree with my formulas.
- Rows 9, 13, 14, 15, 16, 17 and RLHF section 5: same signs, names, visits and wording.

### Not checked
`reinforce.py runs` in full; web sources beyond the local text copies (Williams's copy is unreadable, so his paper was checked only through Sutton and Barto's remarks).

## Corrections (25 December 2026)

Author's answer to closure round 1. Symbols, signs and section numbers are unchanged.

**Blocking**
1. Section 9: the first table has the share of cut episodes (3.5%, 21.5%, 10.6%, 2.5%). The text says that REINFORCE and "minus average" have no V, so a cut counts as an end for them, against the rule of section 8, and that every update limits the gradient of each network to length 0.5.
2. Second table, row 1: "the zero point of the return, and the step size". The paragraph says that at least two things differ in every row.
3. The untested cause is deleted.
4. Corridors: 400 unseen seeds (9000 to 9399) at step 0.001, named in research.md before the run. Medians -3.608 and -3.604, interval 0.0014 to 0.0058: settled but tiny. The first set stands beside it, with the earlier look disclosed on the page and in data-provenance.md. reinforce.py prints both sets.
5. Further learning has the checked text on chapter 13 (wording compared with the text copy of the 2020 printing); section 1 names Example 13.1.
6. "episodes that may start in every state".
7. The last section answers the opening question: east in two of three corridor moves, at random, 3.6 moves on average.
8. Names: J on the upright axis (hill, climb lab), "estimated slope" (draws lab), env. and step (A2C piece), one spread to each side of the average (section 7, key and text). Also named: the push drawing, the bell curve and the CartPole plot.

**Minor:** Williams is named for the method and Sutton and Barto, section 13.3, for this form; dashes in the empty cells; the bonus sentence is split by weight, and says that 21.7% is a low draw (seeds 6 to 9: 24.8% to 25.8%, own runs, in data-provenance.md); Andrychowicz: PPO and both guesses; gamma explained at first use; "p, r" in the world box is now "reacts"; "tuning runs"; the cross in the bonus lab matches its key; the a2c.py docstring says two runs, about 2 minutes.

**Found while rereading:** "Our A2C had no protection" contradicted the gradient limit and was reworded. The page now says which step sizes were added after a first look, for the corridors and for CartPole. The climb lab shows three decimals everywhere.

**Checks:** see evidence/ (tests, outputs, layout and lab sweeps with the root font size printed).

### Round 2 (25 December 2026)

**Verdict: NOT ACCEPTED, for one sentence.** All eight blocking defects and all minors of round 1 are closed. The new column broke a reference.

**Blocking (regression).** Section 9: "The most telling number is the last one in the first table." The last column is now "Episodes cut", so for A2C the sentence points at 2.5%, not at 4 of 12. Write, for example, "The most telling numbers are in the column 'Failed'." A check of this sentence in the source and in the built page is enough to close; no further round is needed.

**Minor**
- Section 9: "for each of the two networks on its own". REINFORCE and "minus average" have one network. Write "each network on its own".
- Section 11: "nothing limits how far one update moves the policy" now stands beside a gradient limit. Add that a limit on the gradient is not a limit on the change of the policy.
- Section 7, key of the bars: "striped" has a plain blue square beside it.

**Checked**
- Corridors: all 800 main runs repeated (seeds 9000 to 9399, both ways). Medians -3.6077 and -3.6041; interval with my own bootstrap 0.0014 to 0.0058. Plan, output, page and provenance agree; the first set and the earlier look are disclosed. "Settled but tiny" is right and nothing claims more.
- Section 9: cut shares equal those computed from runs.json in round 1; cut rule and gradient limit match a2c.py; the untested cause is gone; no sentence says that nothing learns without the limit. Added step sizes disclosed for both experiments.
- The 21.7% note: seeds 6 to 8 agree with my runs; seed 9 not repeated.
- Chapter 13 entry against the text copy; condition of theorem 5.1; answer to the opening question; all axis names.
- 10 tests pass; 28 hashes equal; no source newer than the build; cartpole.py equals row 7's file; practice text and answers unchanged where read; no broken lesson or file link.
- Layout at 390, 768 and 1280 px with a measured root font of 16 and 32 px: no overflow, split word or label clash. Labs at 768 and 1280 px in both fonts: 1,788 states each, clean, largest gap 355 px. Drawings looked at for 1280 px (16 px font) and 390 px (32 px font).

After round 2 the coordinator fixed the one remaining sentence (section 9 now names the column "Failed") and the three minors: "each network on its own", half a sentence on the gradient limit in section 11, and a striped sample in the key of the bars. The rebuilt page was checked at 390 and 1280 px: new sentences present, old one gone, no sideways scroll, no errors, key looked at.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
