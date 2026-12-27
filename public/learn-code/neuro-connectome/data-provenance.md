# Where the numbers come from

**Simulation of ours [ours].** Every result of the mini-brain and the five-cell circuit is computed by
`connectome_sim.py` and `hub_circuit.py`, saved in `runs.json` and `hub.json`, and summarised by `judge.py`.

**Choices [choice].** Every setting of the mini-brain (120 cells; 20 sensory in 4 senses, 80 interneurons of which 24
inhibit, 20 output cells; connection probabilities; synapse counts with a mean of about 5; efficacy spread; thresholds,
gains and time constants; gap junctions; drive; stimulation strength; the 1 Hz criterion; the map's error levels; the
state dial) and of the five-cell circuit (time constants, tiring strengths, inhibition) is invented. Nothing is a
measurement of a real cell, brain or animal. The map's error levels are placed near published rates and are not a
claim about any real map as a whole.

**Published sources [source]** quoted on the page are listed in its technical references, each with its conditions:
the FlyWire map (Dorkenwald and colleagues), synapse detection (Buhmann and colleagues), transmitter prediction
(Eckstein and colleagues), the fly brain model (Shiu and colleagues), the fly visual models (Lappalainen and
colleagues), the worm stimulation atlas (Randi and colleagues, abstract), the crab circuit models (Gutierrez, O'Leary
and Marder, abstract; Gonçalves and colleagues), the human cortex volume (Shapson-Coe and colleagues), the mouse
cortex volume (MICrONS Consortium), the human brain count (Herculano-Houzel) and the worm proposal (Haspel and
colleagues, abstract). No published data are used by these programs.
