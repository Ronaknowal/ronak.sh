## Design review (24 December 2026)

**Verdict: APPROVED once the five required points are resolved in research.md. No second design review needed.**

Recomputed or checked by hand and agreeing: the free-fall error, exp(pi omega h), the 0.90 ms threshold, the 12.7 ms limit, the stack (0.69, 0.35, 0.18; 7, 45, 178, 713 sweeps), the discount conversion, and the rest depth, which matches MuJoCo's documentation. Reopened through a page reader: MuJoCo 4.2.0 of 16 December 2026, its two-step advice, and Brax's "no longer maintained" with its replacements. Not rerun: the tuning table, the throughput, the other status claims.

### Required
1. **The soft-contact shift has a third candidate cause.** Your spring may only push (`np.maximum(0, ...)` in pilot.py), while its damping was derived for a spring that may also pull. So the loss asked for is not the loss delivered. After a 1 m drop with a still paddle and a tiny step, the ball keeps 0.647 (20 ms), 0.652 (5 ms) and 0.652 (2 ms) of its energy, not 0.64. Allowing the pull and removing gravity gives 0.640; allowing the pull with gravity gives 0.634 at 20 ms. With your fixed rule (60 starts, h = 0.2 ms, my starts) the mean error in height was:

   | Contact | push only | pull allowed |
   |---|---|---|
   | 20 ms | 7.7 cm | 5.6 cm |
   | 5 ms | 3.5 cm | 0.9 cm |
   | 2 ms | 3.1 cm | 3.1 cm (only 10 steps per contact) |

   It explains much of the 5 ms case and only part of the 20 ms case. First measure the delivered loss, then either tune the damping to deliver 0.64 or state the true value. Then test your two causes. Use at least 40 steps per contact. The page must not say "the ball loses 36%" about a spring that delivers another number.
2. **Symbols.** Control interval: Delta_t, not D (\mathcal{D} is the data set). Rise height: z_top, not H (entropy). h for the physics step is allowed in rows 8 and 32; say "in seconds" and that it is not row 1's hours left. m, k, c, e, u, y, omega and mu_f are fine as local symbols.
3. **Practice 4 is section 6G in other words.** The page explains gamma and reward per step for a changed interval. Ask for something it does not state, such as a time limit counted in steps, and let the learner find all the consequences.
4. **Call it tuning, not training.** Section 7's heading says what an agent *learns*. Three numbers chosen from 300 random settings are a tuned rule. Say so in the first sentence, and that a trained policy may exploit faults the rule cannot express.
5. **Say what the time limit does to the state.** The agent's three numbers do not contain the time left. One sentence and a link to row 7; do not teach the repair.

### Decisions on the open points
- **No neural agent: right.** The question is about the simulator, the rule makes the cause visible, and later lessons own training. 20 fresh tuning seeds are enough for E3. Keep the free-energy sentence conditional on the recorded paddle motion.
- **Boundary with row 7.** Row 7 owns terminated and truncated, the time limit and time left, seeding, wrappers, and what a batch returns when an episode ends (including keeping the last observation). Row 8 keeps one property in the family table and one test, and links.
- Friction is the first cut, as you propose. The stack stays, marked deeper.
- The two-sentence contract in section 1 is right until row 7 is published.

### Optional
- The scope row asks for rendering. Two sentences in section 1 on how a picture is computed from the state would cover it; now only its price is shown.
- One sentence that the same seed need not give the same run on another device or number type, with a link to row 7 for seeding.
