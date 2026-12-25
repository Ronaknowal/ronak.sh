## Design review (24 December 2026)

**Verdict: APPROVED for building, with six changes. None needs a new design. Change 1 adds a short part to section 9, without a new run.**

Read: the whole design, the pilot code and logs, the review copy of R2D2 on this machine, and a reference page on POMDPs (belief update, belief MDP, convex value; it agrees). Recomputed with my own code and agreeing: all beliefs in the text, v_h(0.5) for 0 to 5 looks, the values from 0.75, the exact best 17.065 and 8.50, "told the truth" 30 and 18.87, "leave at the first flash" 14.32 and 7.262, the plain cut-offs at road 0, both rows of the burn-in table, practices 1 and 3, and practice 6's exact 5.23. By hand: the coin example. Not rerun: the best windows, the line counts, the wrong-model table, the network runs.

### Required
1. **The reader does not yet see how a recurrent policy is trained from experience.** Section 7 trains on a listed sum, and section 9 shows only the start of a piece. The lesson's row asks for "how to train them". Add to section 9 one drawing and about fifteen lines of pseudocode for a batch of stored sequences:
   - what is stored: observations, acts, rewards, `terminated`, `truncated`, and the memory at the start;
   - unroll in time order, reset the memory wherever an episode begins inside the piece, and mask the padding;
   - lead-in steps run without loss and without gradient;
   - one marked place where the loss goes in, "from DQN & Rainbow Extensions or Policy Gradient Methods (both planned)";
   - backpropagation through the piece, not beyond it.
   Mark it "not run here", or test only the reset and the mask on a hand-made batch. No learning run is needed.
2. **Rename the looks left.** A beginner meets v_h and h_t in one lesson, and h_t is fixed by the published RNN lesson and by rows 20 and 22. Write v_k(b), k looks left. rl-terms.md already equates V_k with v_h. Say once: "the MDP lesson writes v_h". Plain h then never appears. Also write "road = 0" and "road = 3" instead of d.
3. **The belief rows of the ladder know something the windows do not.** The exact best also uses the number of looks left; no window is told it. Add a row "belief without the count, best fixed cut-off". I find 17.00 (cut-off 0.78) at road 0 and 8.47 (0.76) at road 3. So the count is worth about 0.06 and 0.03, and the gap to the windows is about the readings. Print it; it makes the comparison fair.
4. **Disclosure of the short-road-first arm.** The plan is honest, but fix these sentences now:
   - direct training stuck in five of six pilot runs; the short road was tried *after* that; the final seeds are new;
   - both arms are shown whatever the fresh seeds give. If direct training does not stick there, the page reports that and drops the story of the failure;
   - the direct arm's step size was not tuned, so the claim is "with these settings", not "direct training cannot";
   - the cause stays open.
5. **R2D2's lengths are misread.** The review copy trains on 80 steps **plus** a lead-in of 40 in front (line "80 (+ prefix of l = 40 in burn-in experiments)"), not 80 with 40 inside. On this page name the idea only: three starts, and that the authors combine a stored state with a lead-in. Leave lengths and results to row 20.
6. **Staleness.** Your pilot found almost no harm after the untrained network. Say on the page that stored states are written by older weights, that it hardly mattered here, and that larger systems report otherwise. The build uses all ten runs, as planned.

### Answers
- **Exact expected return: honest and clear**, because the page says that training uses the world's chances, that the policy sees observations only, and that real tasks need samples. It isolates "can it hold the memory" from sampling noise. Put that sentence before the result, not after it. With change 1 the gap to real training is closed.
- **The hidden limit of 8 looks: accepted.** Row 7's rule says a limit that belongs to the task is part of the state. This lesson is about parts of the state that are not shown, and the agent can count. Say so in the main text in one sentence, with your measured reason (a visible count lets a policy without memory hide the flash in the moment it leaves). Not only in a deeper part.
- **Prerequisite "RNNs, LSTMs & GRUs": yes.** The coordinator records it.
- **Time: up to 30 minutes of processor time is accepted** for thirty runs. Do your speed-up of the road first. Do not cut seeds or steps, and do not ask again if it stays under 30. Peak memory above 400 MB means heavy.sh, split by seed, not small.sh.
- **R2D2:** nothing in this lesson needs the published version once change 5 is made. OpenReview shows a verification page from here; do not try to get around it. Row 20 needs the final paper, or must cite the review copy as such.
- Length: keep. Your cut order is right.

### Optional
- Practice 7 applies section 9's rule directly. A third log whose evidence is partly before and partly inside the piece would test judgement.
- Your tip about the 2020 printing of Sutton and Barto is recorded in rl-terms.md.
