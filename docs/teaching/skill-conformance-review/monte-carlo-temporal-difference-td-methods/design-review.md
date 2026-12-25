## Design review (24 December 2026)

**Verdict: APPROVED once the five required points are resolved in research.md. No second design review needed.**

Read: the whole design, and the batch-updating section of the draft Sutton and Barto, which supports the claims made from it. Recomputed with my own code and agreeing: true values and the variance 18; all three rows of the eight-sheet table and both error sums; 6.5 and 5.25 for the hidden arrival; the first- and every-visit table (a million repeats); n-step bias and variance from Test for both guesses; the cut-off numbers 2.5, about 4, 1.75, 2.0; the online/offline gaps; the grid values of the noisy policy. The claim that the squared-TD-error answer is nearly always 2, 1, 1, 1.5 is right, because Test to Fix and Fix to Test occur equally often in finished sheets. Not rerun: the random-sheet agreement tests and the learning curves.

### Required
1. **Practice 6 asks what section 5 states.** "TD minimises squared TD error" is refuted in the body with numbers. Use claims the page does not judge.
2. **Practice 2 and 3 copy the body.** Two entrances into a shared state with a question about what was recorded is section 5; a time limit treated as an ending is section 8. Keep the skills, change the structure. For 2, for example, a chain in which only one state's average differs between the methods and the learner must say why the others agree. For 3, a fault with another symptom, such as a last value carried into the next episode.
3. **Counts are written N(s)**, not visits(s). The same letter serves arms, novelty counts and tree search in later lessons. It always carries its argument.
4. **Name the measure of the gap** in the worked sheet: 36%, 6.2% and 0.6% are ratios of Euclidean lengths over the states. By largest state the first is 49%.
5. **State the start of the cut-off example.** 2.5 and 2.0 hold for jobs that begin at Post or Counter with a limit of 4 steps. Starting at Test gives about 3.0 and 2.66.

### Decisions on the open points
- **z_t(s): approved**, always with its argument. Row 13 writes GAE as a sum of TD errors and needs no trace. G_t^(n), G_t^lambda and alpha_k are approved too.
- **No actions in the main example: yes.** It isolates prediction. Row 1 will introduce the name Markov reward process; recall it. The courier grid shows a policy with choices.
- **Positive hours as reward: yes**, with the one sentence planned.
- **Length: keep ten sections and three labs.** Shorten true online TD to its result, its update and what it equals, with no derivation, and keep the squared-error trap to one short deeper paragraph. The hidden arrival stays in the main route.
- You introduce the n-step return, bootstrapping and the zero after a terminal state. Rows 5 and 13 rely on that.

### Optional
- In section 3's picture, "full search" is not taught here: label it as the far corner and link later.
- The courier grid's near-level result is worth keeping beside the walk. Say which episodes the error is averaged over in the same sentence as the result.
