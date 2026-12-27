# Where every setting comes from

All results are simulations of ours; nothing was measured. Markers: [source] a paper, [choice] picked by us.

## Membrane
- Squid gate rates, densities (gNa 120, gK 36, gL 0.3 mS/cm²), reversal potentials (+50, −77, −54.4 mV), rest −65 mV: hhlib.py, a byte-for-byte copy of the Hodgkin-Huxley lesson's public/learn-code/firing/hhlib.py (its sources are listed there).
- Gate-rate factor 3^((°C − 6.3)/10), Q10 = 3: [choice], as in the Hodgkin-Huxley lesson.
- Node membrane capacitance 1.0 µF/cm² (the squid patch's value). Node channels: squid densities × 25 by default (gNa 3000 mS/cm²) [choice]; × 3 to × 100 in the tests.
- Node without potassium: gK = 0, leak × 10, leak reversal set so that the node rests at −65 mV [choice]. Its first definition (gK = 0, leak unchanged) fired by itself: e3_nok_unbalanced.json.
- Fast-sodium node: sodium activation rates × 3, same steady state [choice].

## Fibre
- Axon 2.6 µm and sheath ratio 0.62: [source] Wu et al. 2012 (axons 2.65 and 2.55 µm, ratios 0.61 and 0.64).
- Sheath period 15.6 nm per lamella of two membranes; 0.9 µF/cm² and 1.0 mS/cm² per sheath membrane; cytoplasm 70 Ω·cm (wrapped); node gNa 3,000 mS/cm² (squid × 25): [choice], picked to match the parameter list (Table 1) of Arancibia-Cárcamo et al. 2017, eLife 6:e23329, read only as text extracted from the paper (Europe PMC) and not checked on the page image (the publisher's site asked for a bot check). No result of that paper is taken from them. Cytoplasm 35.4 Ω·cm (bare axon): [choice].
- Node 1 µm long, 10 segments per internode (20 in e3_fine.py), fibre at least 12 mm, speed timed at −20 mV between the nodes at ¼ and ¾.
- Node load: capacitance at the node without channels, × 1 to × 30 [choice]; nobody measured it for us.
- Time step min(0.002, 0.02 ÷ gate-rate factor) ms; backward Euler for the voltage, exponential steps for the gates.
- In the two axon-size cells of e3_spacing.py the spacings are scaled with the axon (× D_a / 2.6).

## Settings tried, per program
- e1_bare.py: diameters 0.5, 1, 2, 10, 500 µm; 6.3 and 18.5 °C; grids 22.4, 11.2, 5.6 µm × √D; dt 0.01 to 0.00125 ms; temperatures 6.3 to 36 °C.
- e2_diameter.py: axons 0.25 to 20 µm, spacing 127 × axon, 20 °C, channels × 25, load × 3.
- e3_spacing.py: 13 spacings, 25, 50, 100 µm and then steps of √2 to 3,200 µm (141, 200, 283, 400, 566, 800, 1131, 1600, 2263, 3200); cells as listed in the program.
- e4_margins.py: 31 nodes; spacings 100, 200, 329, 658, 1,316, 2,000 µm; loads × 1, × 3, × 10; margin by 9 halvings between 1 and 64; charge ratio with a 0.01 ms pulse, 30 halvings.
- e5_demyelin.py: 31 nodes, internode 15 thinned; shares 1 to 0.005; block share by 12 halvings between 0.0001 and 1; temperatures 20 to 45 °C by 8 halvings.

## Processor time (as printed by each program)
e1 16.6 s; e2 13.0; e3 groups 142.0, 63.3, 40.5, 41.8; e3_fine 161.8; wu 22.1; maps 3.0 (first runs); e4 112.9, 54.8, 114.4; e5 46.3, 56.9, 21.4. A run of group 1 that stopped on a printing error used about 25 s more. Total about 16 processor minutes.

## Program versions
The first finals ran with an earlier hhlib.py (the Hodgkin-Huxley lesson's draft copy, with the same squid rate functions). After it was replaced by the lesson's published file, e1_bare.py, maps.py and wu.py were run again: every printed line except the processor time, and both JSON files except their processor time, came out identical (11.3, 2.2 and 17.9 s this time); the outputs in this folder are from these runs. check_claims.py repeats one speed of e3 groups 0, 2 and 3 and one hop of e5_demyelin.py with the final files.
e1_bare.py and e3_spacing.py groups 0 and 2 ran before two changes to axonsim.py that do not touch their fibres: the leak reversal became a setting (used only by the node without potassium) and a node's channels can be shut (used only by the charge ratio). check_claims.py repeats one speed from each with the final axonsim.py and compares.
