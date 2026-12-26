# Design review (27 December 2026)

Row N16, `comparative-neural-systems-model-organisms-and-translation`. Neuro, round 7.
Read: research.md and pilots/ (pilot_bench2.out, lever_arm.out), neuro-brief.md, resume-rulings.md, neuro-terms.md (all rounds and blocks), the published neuro pages, and the designs of N7, N8, N9, N13 and N17 submitted the same day.
Checked by hand: More & Donelan sums (14.35 ms at 0.025 kg, 72.81 ms at 70 kg, nerve share 12 % and 26 %), the lever arm 15.02 for mouse + rat, the confounding factor 0.409, Herculano-Houzel's 1.544 and 1.041 and the inverted 11.2 billion. All agree.

**Verdict: REQUIRED CHANGES (11).** The core is right and new: the lever arm, size against lineage, and the preparation shift as a chain of assumptions. The faults lie in what the design claims from the bench and at four borders with other rows.

## Required

1. **A false sentence in the answer (section 1, point 3).** "Mouse + rat ... 2.6 at ζ = .15, worse than carrying the nearest animal's number" holds only for the pooled column. On the size kind at ζ = .15 (pilot_bench2.out), carrying the rat is off by 4.03 and the mouse + rat line by 2.55, so the line wins there. The pooled result comes from the constant kind (2.65 against 1.38) and from the equal mixture of kinds, which is a [choice]. Rewrite it by kind: the line through two close species loses to carrying on the constant kind and beats carrying on the size kind.
2. **No pooled numbers in the opening, the answer or the closing table.** "1.07 to 1.40 for the best animal rule", and every "all kinds pooled" figure, depend on the one-third/one-third/one-third mixture. Report by kind everywhere. The pooled column goes only in the provenance file, with its mixture named.
3. **Say what the bench builds in, and stop calling it a finding.**
   - Measure the person (1.06) is σ/√n, which you chose.
   - The raw dish (1.79) is the median of U(.1, .4).
   - The floor is 10^(0.6745ζ).
   - L1, L5 and L6 cannot fail.

   Label L1, L5 and L6 **checks**, not success lines, and present them as consequences of 4.4 and 4.5 that the simulation confirms. The opening's point 1 then becomes an argument (section 4.5: the person's own departure cannot be learned from other species), not "beats every animal rule on our bench".

   The page's results are what the bench measures that is not obvious:
   - where the line through two close species crosses carrying the number, by kind and ζ;
   - the ζ at which the primate step stops paying (pilot: 1.27 against 1.30 at ζ = .10);
   - the shrunk line.

   Fewer arms is fine. Drop "average" unless it wins somewhere.
4. **Add the hand rule.** Your own world says the wave carries "by a known scaling rule", and More & Donelan explain the nerve part by fibre length at nearly constant speed. Yet every arm is fitted. Add **carry with a fixed exponent**:
   - On the size kind: the nearest species' value × (M_body,person / M_body,j)^b₀, with b₀ = 0.25 [choice, standing for a textbook exponent].
   - On the real case: the length argument (b₀ = 1/3) for the nerve part, against their fitted 0.30.

   Print it in every table by kind and in the closing table (brief: "which SIMPLE method has not been tried here?"). Pilot it on pilot seeds only.
5. **Give the opening question an answer it can reach.** It asks "what must it achieve in a person?", but the design never prints a person's figure (rightly: humans are not in More & Donelan's data). Either:
   - (a) ask about a 70 kg mammal by the scaling rules, and name *measure the person* as the step that would settle it for people, linking N2's measured human ladder; or
   - (b) take a human figure from a source you may read, with its muscle and conditions.

   (a) is enough. 72.8 ms never stands next to "person" or "human".
6. **Say what the device's deadline consists of.** The 14.35 ms includes electromechanical and force-generation delay (17.6 M^0.20 is the largest part). A stimulator that catches a stumble replaces sensing, conduction and the synapse, but it still waits for the muscle. Before "five times too short", list which of the six parts the device replaces and which it inherits, and carry only the relevant ones.
7. **Update and qualify the organism counts.**
   - "Fly about 100,000 neurons; connectome" is out of date. Scheffer et al. 2020 is the hemibrain, which is part of the brain. A whole adult fly brain was mapped later (FlyWire, Dorkenwald et al. 2024, *Nature*, about 140,000 neurons). Print a count from a source you may open, with its year, or write "about 100,000 as quoted in 2022; a 2024 whole-brain count is larger".
   - The worm's 302 is the hermaphrodite's count.
   - Macaque 6.4 billion: check it on the page image of Haynes et al. Table 1, or print "billions" (the table rule binds).
8. **Sena 2010 belongs to N17.** N17 builds its lesson on the drawer and quotes Sena's 31.3 % → 23.8 % and the missing experiments. Drop Sena's numbers from section 6 and link N17 for publication bias. Keep van der Worp 2010's external-validity points (age, comorbidity, time to treatment, outcome measure): N17 leaves those to you.
9. **The 3Rs need one sentence on this page.** N17 lists N16 as its prerequisite and comes after it, so practice 3 cannot rest on "the 3Rs as N17 teaches them". Name the three words (replacement, reduction, refinement) once, with the NC3Rs page as [source], as the reason that model choice is also an ethical choice. Link forward to N17 for definitions and rules. Practice 3's welfare part must be answerable from that sentence alone.
10. **The line fit needs a prerequisite or a teaching step.** The design uses S_xx, the least-squares line and the variance of a prediction, and neither catalogue prerequisite (N2, N15) teaches them. Link **Linear & Logistic Regression** at first use. In the body, teach the lever arm with D5 and the one-line formula; put the full 4.1 derivation in a marked Deeper part.
11. **Practices.**
    - Practice 5's answer (1.270) is printed by `pilots/lever_arm.out`. Remove that line from the shipped program and its output.
    - Practice 1: the sensing delay's interval, 0.6 ± 0.9 ms, reaches −0.3 ms. Say what to do at the negative end (clip at 0 and say why), or use a component whose interval stays positive. Run the hint once before printing it.
    - Practice 2: confirm that Lab A offers no mouse + cat design.

## Rulings on the author's open questions

1. "By construction": yes, as written. Changes 2 and 3 fix it. No new runs are needed beyond the hand rule's.
2. The masses may stay [choice]. Optional: one sentence saying the lever arms move with them, with one example (a dog of 10 or of 40 kg).
3. No human reflex latency: accepted, with change 5.
4. The macaque count: change 7.
5. The shrunk line, unpiloted: accepted as planned (c chosen on seeds 1690–1694, list printed). The page says it was added at design, before the finals.
6. lever_arm.out: change 11.

## Optional

- One sentence can use N15's closing window ("a rat figure, never carried to people") as a quantity whose kind is unknown.
- D3: draw the owl monkey/agouti pairs only with sourced brain masses, as planned.

Seeds 1600–1619 stay unopened.
