# Design review (27 December 2026)

Row N15, `neural-development-injury-and-repair-as-engineering-constraints`. Neuro, round 13.
Read: research.md, the scratchpad pilots (neurorepair/: pilot1–3, psi0_0.5.out, psi0_0.7.out), neuro-brief.md, resume-rulings.md, neuro-terms.md (rounds 1–12 and the one-course table), the published N2, N4 (glia-myelin.jsx) and N5 (plasticity.jsx) pages, and the designs of N7, N8, N9, N13, N16 and N17.
Checked by hand: D3 at d = 30 mm and 1 mm/day (.469); D4's .571 (no stagger) and .596 (double rate); D5's 0.19 ms excess and 0.15 ms spread; D6's 20 % and 12.5 %. All agree.

**Verdict: REQUIRED CHANGES (8).** The design keeps its sources' species and preparations straight. It names the unsourced numbers that decide its results (ψ₀, displacement) in the same breath as the results, and it lets the plain cut-share curve win where it wins. The changes concern one symbol clash, one sentence too close to a clinical outcome, and making the "by construction" parts and the window's assumption explicit.

## Required

1. **H is taken: write "the repaired share" in words.** *H*(*f*) is N7's frequency response (round 8), so N15 drops the symbol *H*, as it offered. Programs may keep `H` internally; the page and tables use the words.
2. **"Unit" always as "motor unit".** Round 5 keeps bare "unit" for N3's sorter's hypothesis. Write **late motor unit**, **motor-unit count** and **the late-motor-unit reading** throughout, including table headings. "Late units (of 20)" becomes "late motor units (of 20 sampled)".
3. **No clinical-outcome sentence.** Drop de Ruiter 2013 ("disappointing recovery" is a statement about patients' outcomes). Keep Gordon 2020's ulnar sentence only as an anatomical report: "the review reports random reinnervation of hand muscles in a study of patients", with no word about recovery or function. Every other human figure (1 mm/day; retraction bulbs after four decades) stays a quoted statement with its source and setting.
4. **The window: name the condition used, and run the other asymptotes.** Gordon et al. 2011 give three asymptotes (35 ± 1 for prolonged axotomy, 41 ± 10 for a denervated graft, 13 ± 5 for denervated stump and muscle together). D2 uses the steepest. Do three things:
   - say in D2's sentence that 13/99 is the "stump and muscle denervated together" condition;
   - add a row to D3's table at *a*_∞ = 41/99 (and Lab 1's readout at both);
   - say on the page that the source's time constants describe how many motor neurons regenerated after a *delayed repair*, which the page turns into the target's acceptance at the moment of arrival (open question 4). That sentence goes wherever a D3 number concludes, not only in D2.
5. **Say where the "how much" result is built in.** With sprouts never pushed out and sprouts adopting free fibres with a 30-day time constant before most axons arrive, the repaired share is mostly set by the cut share. That is why the cut-share curve wins (.10 against .15) and why the share "stops moving after day 60". Say so beside L5's result.
   - Displacement (open question 3): no source either way, so **no default**. The "how much" answer is printed under both choices, side by side, in the opening, the answer and the closing table. If the cut-share curve loses with displacement on, the opening says "depends on a choice no source settles" and gives both errors.
6. **ψ₀ = 0.3 stays a declared [choice], with the sweep** (open question 2). Lead the opening with the conditional form: "a latency reading of single motor units tells early **only if** newly arrived fibres conduct at about a third to a half of normal speed; at 0.7 the lead is gone; no source we could read gives that speed." The ψ₀ = 0.7 row is printed wherever the lead is. Re-tune every arm at each ψ₀ (as planned).
7. **Wording against the numbers.** Write "balanced accuracy .60 to .73 (a coin scores .50)", not "only a little better than a coin". Define balanced accuracy in one sentence at first use (the mean of the share of regrowing injuries called regrowing and the share of stopped injuries called stopped). Pilot 2's score detects at all only because complete cuts have no score gain in the toy: the split by cut share is printed beside the score's row (you planned this; it is required).
8. **Move the pilots.** Copy neurorepair/ (pilots, outputs, terms_world.py) into this record folder before building. The scratchpad is not the record.

## Rulings on the author's open questions

1. The late-motor-unit reading as an idealisation is accepted. Say once, where the reading is introduced, that it assumes single motor units recorded with latency to 0.03 ms and with size, that this is idealised, and that methods belong to the EMG row (linked). A compound-response control is optional. If it is not run, write "a compound response was not simulated", never "would bury the difference".
2. ψ₀: change 6.
3. Displacement: change 5. No default; both choices printed side by side.
4. Gordon 2011 mapped onto "the target waits until the axon arrives": accepted with change 4.
5. CNS without simulation: keep it so. Practice 4 may set the stop-at-repair world beside the spinal case as a **contrast**, never as a model of it. The written solution should make the point that the page's motor-unit readings do not see a spinal lesion: the motor neurons and their axons are intact, so latency and count change little while the score returns. That is a good transfer question as it stands.

## Borders and symbols

- **N4 (published):** Schwann cells and myelin reminded, not re-taught. The short internodes of regrown fibres taken up, as N4's page promised. N4's round-5 rule applies: the regrown speed (ψ_∞) is a sweep between a quoted normal-speed report and a quoted model's 10 % slowing, with no curve of N15's own presented as fact. As designed.
- **N5 (published):** plasticity's five parts and the kinds of time on the calendar, used unchanged.
- **Row 35:** the foreign-body response is not taught; linked. Agreed.
- **N13 and N16:** practice 2's independent sample is linked to N13. Every source figure carries its species (N16's concern). Agreed.
- **Symbols:** τ_w and τ_mat in days, unit always written beside round 3's τ in ms: accepted. *v*_grow, ψ, *a*(*t*): accepted. *H*: change 1.

## Optional

- Practice 1: rather than excluding 45 mm from Lab 1's reachable states, use a distance off the 5 mm step (for example 47 mm).
- Drawing 3 (the injury calendar) follows N5's kinds-of-time rule well. Keep each band's species on the band itself.

No therapy or device claim is made in the design. Brushart 2002 stays at its title, as planned.
