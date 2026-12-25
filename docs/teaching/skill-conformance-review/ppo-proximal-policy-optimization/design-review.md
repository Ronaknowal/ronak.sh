## Design review (24 December 2026)

Reviewer: the independent design reviewer of the module. Read: the whole design, the pilot code and its logs, rows 12 to 14, section 8 of the RLHF lesson, the saved copies of the Spinning Up, SB3, CleanRL and Baselines code.
Opened by me: Engstrom and others (ar5iv 2005.12729, tables 2 and 3) and the "37 details" post, both through a page reader that gives back extracts.

**Verdict: APPROVED once the required changes are made.** The order (reuse, who still pulls, ways out, penalty, loop, instruments) is right. The exact part is correct. The weak part is what the final runs can support.

### Recomputed with my own program (`rlreview/r15.py`), all agree
Evening table at 0, 10, 40 and 5,000 looks; clipped mix after 40 looks and at rest; clip width 1 at 10 and 20 looks; first-step ratios and KL; penalty table; resting ratios for 0.01 to 0.5 with small steps, and the behaviour between 0.5 and 0.833 and above; 0.9 to 0.991; Adam coasting to 1.43 and plain steps to 1.24; the three KL estimates and spreads; explained variance 0.76, 0.83, 0.45, 0.23; the 20,000 evenings (fresh random numbers, equal to within 0.01); practices 1 and 2. Practice 3 by hand.
Not recomputed: the 40 evenings in a row (5.98), the network pilots.

### Required

1. **Comparison 1 cannot answer its question.** It has clip-10, none-1, none-10 and the penalty. Passes and brake change together between clip-10 and none-1, and drawing 9 ("four panels by passes") has no final data behind it. Add **clip 0.2 with 1 pass**, tuned like the others, so that brake (yes, no) and passes (1, 10) form a full square. Drawing 9 becomes those four panels. The 3 and 30 pass numbers are pilots and stay off the page.
   Say also that one pass here is **8 gradient steps**, not one, so clipping can already act inside the first pass.
2. **"No difference here" must cover more than the last score.** In the author's own logs the changes do differ early: at 20,480 steps, scaled rewards, the base stands at -491, no normalising -762, value clipping -1,030, torch's start -243, constant step -426 (pilot, 8 runs). The end hides it because every arm reaches about the level of the hand rule and has little room above. Fix a **second measure now**: the evaluation return after update 10 (20,480 steps), same runs, same intervals. Then write "no visible difference at the end, on this task" and what the early measure says.
3. **Run the same five changes with both reward scales.** Raw rewards already are the harder case: the limit on the gradient norm does nothing with scaled rewards (-172 against -174) and seems to help with raw ones (-269 without it against -189). A table with only three raw arms hides this. Twelve arms: base and five changes, times two scales. **No third task is needed.** State that the raw arms use the step size tuned for scaled rewards.
4. **What a reader may conclude**, in this wording or close to it: "On one small task, with this budget, these changes did not alter the final score. Published tests found several of them important on larger tasks. Test a detail on your task, at your reward scale." Put it directly under the table, not in the limits section.
5. **The explained variance warning has to survive its own trap.** The page teaches that a target made with lambda 0.95 contains the critic and flatters it. The 0.98 of the broken run is measured on such targets. On seeds 3000 to 3015 also compute it against **complete discounted returns** of fresh episodes of the final policy (gamma 0.9; leave out the last 50 steps of each episode). Decide the sentence before running: print it only if at least 12 of the 16 unclipped runs score below -900 **and** have at least 0.9 on both measures. Otherwise report the counts and use the weaker sentence: "explained variance is about the critic, not about the policy". In either case write "describe well", not "perfectly".
6. **Fix the broken arms so that they are broken whatever tuning gives.** "Step size 3e-2" is in the tuning grid, so it could win. Use 30 times the chosen step for "step too large", and the chosen step for "clipping removed". Take the healthy arm from comparison 1's clip-10 logs. Name arms by what was changed; drop "healthy = learned and KL below 0.05". The number 0.05 comes from the same pilots, and the tuned base may cross it (step 3e-3 gave a largest KL of 0.057).
7. **Engstrom's table, read with its intervals.** I checked the numbers; they are right, the sentences are not.
   - "PPO leads on two": only Walker2d is clear (3,292 [3,157, 3,426] against 3,050 [2,976, 3,126]). On Hopper the intervals overlap for most of their length (2,513 [2,391, 2,632] against 2,466 [2,381, 2,549]).
   - "plain PPO and plain TRPO are near each other": true for Walker2d and Hopper; on Humanoid plain PPO is ahead (674 [656, 695] against 586 [576, 596]).
   - PPO without clipping: 2,867 [2,701, 3,024], 2,371 [2,316, 2,424], 831 [798, 869]: above plain PPO on all three. Say that its extras and settings were tuned.
8. **Per-minibatch normalising changes the six cases.** Subtracting the minibatch mean can flip the sign of an advantage near the mean, and with it which side is silent. The page teaches silence by sign (section 3) and normalises in section 6. One sentence with one number in section 6, linked to row 13's reversal.
9. **Route 2, wording.** There the good action's ratio stays *inside* the range; what leaves is the other action (ratio 0.093) and the KL. Say that first. And "half of the outside cases still pull" means two of the four **cases**, not half of the samples.
10. **The KL estimate and the data it uses.** Two of the three estimates are unbiased, the first as well as the middle one; what sets them apart is the spread. All three are taken on the same batch that trained the new policy, so none is an unbiased measure for fresh data. One sentence. The comparison logs should use the exact KL per visited state, as `many.py` already does.
11. **Practice 2 sits on an edge:** 0.0068 against a limit of 0.0067, so a reader who rounds gets the other answer. Use delta_KL 0.015 (limits 0.01 and 0.0225). Then the weight goes 4, 8, 16, 8, 16 and never settles, a better lesson about a factor of 2. Checked from the same table of KLs.
12. **Practice 4, answer.** The *formula* of explained variance does not change, but its value does in training: targets 100 times larger take the critic far longer to reach (author's raw-reward log with value clipping: 0.34). Say so in the solution, or a correct reader is marked wrong.
13. **Practice 6, answer.** Setting the policy loss to zero is not a stop: Adam's running average still moves the weights (this is route 4). Make that the test that must fail. Joint gradient limiting also changes once the policy part is gone.
14. **The time estimate looks low.** With the measured 90 to 110 s for 8 runs of 102,400 steps, 16 runs of 61,440 steps cost about 2 minutes, so 12 arms cost about 24, not 11. Measure one arm of 16 first and write the real total.

### Optional
- Lab A: mark on the pass slider where each song goes silent.
- Route 1 with two good actions of old chance 0.05 each rests near 2.95 and 2.75 in my run: "each may pass the edge" holds beyond one good action.
- Route 4: say that the two curves use different step sizes (0.05 for Adam, 0.5 plain), so the point is the coasting at slope 0, not which is larger.
- Section 10: Andrychowicz and others read the 95th percentile of random settings, not a mean over seeds of one setting.

### Answers to the open points
1. **c_pen for both: yes**, with one sentence: row 14 computes it from a proof, here it is chosen or adapted.
2. **The word `clip`** in formulas and code, no epsilon and no `eps_clip`. One line: papers write epsilon.
3. **The longer plan, up to 45 minutes** of one-thread time, split by seed through small.sh. The cheaper option is refused for the two broken arms and accepted for the healthy one (point 6).
4. **Yes**, with points 2 to 4.
5. **No TRPO run: agreed.** Link row 14's program and show the published table with its intervals.
6. Settled by the coordinator: row 7 owns `pendulum.py` and `cartpole.py`; this lesson ships a tested copy.

**Step sizes per arm:** right, and needed. If an arm's best value is still at the edge after one extension, print that.
**Four ways out:** they are distinct and exact; keep all four, with point 9.

### Fit with neighbours
RLHF: no table, plot or shared-weight case is repeated; keep the line that maps rho and epsilon. Row 12 owns the Gaussian policy and the action limit, recall only. Row 13 owns the reversal. Row 14's snow and ice is not used.

### A small run of my own (author's `many.py`, 8 fresh seeds 900 to 907, 61,440 steps, scaled rewards)
No clipping, 1 pass: step 1e-2 gives -1,427 (interquartile mean; runs from -1,604 to -729), step 3e-2 gives -1,514 (-1,823 to -577). Larger steps do not rescue the one-pass arm. The unclipped arm at **smaller** steps with 10 passes, which decides comparison 1, I could not finish: the machine's queue was too long and I withdrew the job. The author's tuning covers it; if 3e-4 wins, the extension to 1e-4 is not optional.

## Final run plan (24 December 2026)

**Verdict: GO, after the six changes below are written into the plan. They need about 5 minutes of extra tuning runs and no second look from me.**

I ran `compare.py report` on the saved tuning files: the table agrees, and the folder holds only tuning and timing runs. Points 1, 2, 3, 5, 6 and 14 of the review are met in structure. The time (32 minutes, about 37 with the changes) is within the 45.

### Exact changes
1. **The value-clipping claim needs its own step-size check.** Before the final runs, on tuning seeds 200 to 205 with raw rewards, run base and value clipping at 1e-3, 3e-3 and 1e-2 (3e-3 may be reused if it exists): at most 36 runs. Comparison 2 itself stays at 3e-3. Fixed reading:
   - value clipping worse at all three steps, and the final interval at 3e-3 below 0: "with raw rewards value clipping hurt here, and in six tuning runs it did so at each of three step sizes";
   - otherwise: "with raw rewards **and this step size** value clipping hurt", with the step where it did not.
   For every other detail the page may say only "at the step size tuned for the unchanged version with scaled rewards". Raw against scaled is never compared as a result about reward scale, because the raw base has no step size of its own.
2. **"Did as well" is wrong for an interval that holds 0.** The plan itself says such an interval means "not settled". Fixed wording: "One pass also learned here, once its step was ten times larger. The difference to ten passes is not settled." If clip-10 is ahead: "Ten passes ended higher, each arm at its own best step. One pass learned too, so repeated passes were a help here, not a condition." Do not call the difference the effect of the passes alone: step size and gradient steps differ as well.
3. **One pass with clipping has a narrow best step** (-894, **-297**, -1,554). Add 2e-2 and 5e-2 on the same six tuning seeds and take the best cell. The ten-pass arm is flat around its best (-190, -183, -250), so the extra cells favour the rival. State this extra search.
4. **Failures.** Keep -300, since it was fixed earlier, but it cuts through the middle of that arm, where the count is little better than a coin toss. Add now a second count, *did not learn*: final score below **-700**, about halfway between random torque (-1,240) and the hand rule (-150). Lead with all 16 dots; use the -300 count in no sentence about clip-1.
5. **Two unclipped arms, two names.** "No clipping, step 3e-4: its best in tuning" and "Clipping removed, step 3e-3: nothing else changed", the step always in the label. One sentence where the second appears: "The first asks whether PPO without clipping can be made to work. The second asks what you would see if clipping were missing by mistake."
6. **Disclose on the page, beside the explained-variance sentence:** "We had already seen this in 5 of 6 tuning runs; these 16 fresh runs check it." In the data note, say also that the other hypotheses came from pilots.

### Six tuning runs a cell: accepted
For arms whose cells differ clearly (clip-1, clip-10) or lie flat (penalty) the choice is good enough. For the arms without a brake the choice is mostly noise, as the plan says. The page may then say "none of the step sizes we tried learned, with six runs each", not "cannot learn". Single runs did better (-525 at 3e-3), so show lowest and highest. Tuning scores are not results: the chosen cell was picked for being good, so expect its fresh score to be somewhat worse.
