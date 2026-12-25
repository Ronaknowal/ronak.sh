## Design review (24 December 2026)

**Verdict: APPROVED for building, with five small changes.**

Read: the whole design and, through a page reader, the GAE paper. Recomputed with my own code and agreeing: the 81 walks, the baseline variances, all averages and variances over lambda for the blind, half and exact critic, and the reversed averages under normalising. By hand: the traced walk, the six-step buffer with all wrong versions, the gamma table, the flip at 0.795, practices 2 and 3. Not rerun: the best-lambda table and the learning runs.

### Required
1. **Section 3.5's last sentence** must use the shared wording: the update without the outer gamma^t *need not be the gradient of any function; in some tasks it still is one* (Nota and Thomas, version 3). "The gradient of neither objective" is too strong.
2. **Words at a boundary:** *ended, cut, ran out*. Replace "stopped". If both flags are true, terminated decides: say it beside the two masks and test it.
3. **Rows 7 and 12 now have designs.** Your overlap table says neither exists. Reread both and update the table; copy row 7's rule from rl-terms.md, Round 3.
4. **One main score for the learning runs:** the interquartile mean with its interval, plus every run and the share that carry. The median may stay as a second line, named beforehand.
5. **3D biped seeds in the GAE paper.** The page reader finds nine runs in the figure's caption and 99 in the text. Look at the paper itself before printing 9.

### Decisions
- **Tables only: yes.** The claim is about bias against exact advantages, and a network could not be checked. Rows 12, 14 and 15 supply the network runs.
- **Prerequisite MC & TD: yes.** The coordinator records it.
- base(s), base_*(s), hat A_t^(n), hat A_t^lambda, *credit*: approved.
- Keep the warm-up story and its run group. Keep section 8 separate.
- Row 12 keeps two sentences on a blind critic and links here.

### Optional
- Practice 4's two faults are both rows of the table in 3.6. Give the code a third fault that the table does not show.
