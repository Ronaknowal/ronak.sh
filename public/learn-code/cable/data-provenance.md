# Where each number comes from

Marks as on the page: **[source]** read in a document, **[choice]** picked by us, **[ours]**
computed or simulated by the programs in this folder. No data were recorded or downloaded.

## Values from documents
| value | source | how it was read |
|---|---|---|
| cytoplasm 100 Ω·cm, membrane 30 kΩ·cm² (g_L = 1/30 mS/cm²), dendrite of radius 1 µm, "λ=1.2 mm" | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, online section 3.2 | page read 27 Dec 2026; fragments quoted |
| C_m = 0.9 µF/cm² | Gentet, Stuart & Clements 2000, *Biophys J* 79:314 | as used by the module's opening lesson |
| d_lambda rule: `lambda_f` formula, `freq = 100`, `d_lambda = 0.1`, odd `nseg` | NEURON documentation 9.0.1, "Using the d_lambda rule" | source text read 27 Dec 2026 |

## Choices
| value | where used |
|---|---|
| soma: a sphere of 20 µm | all cells |
| the leakier dendrite: g_L = 0.09 mS/cm² (τ_m 10 ms) | S10 |
| the tree: trunk 2 µm × 600 µm, tips 0.7 µm × 400 µm, basal 1 µm × 200 µm | T27 |
| input time constants 0.3, 0.6, 1.2, 2.4 ms (E1, E2, E3 past); 0.42, 0.85, 1.7 ms (E3 test); 0.5 ms (tip-end voltage) | forward, grid, inverse |
| 1 pC per input (E1, E2); charges 0.005–0.05 pC log-uniform (E3); 10 % of E3 inputs at the soma | forward, grid, inverse |
| noise: Ornstein–Uhlenbeck, 20 ms, 0, 0.02, 0.05 mV r.m.s. | inverse |
| synaptic reversal 65 mV above rest; sizes 0.2, 1, 5, 20 nS (E1); 0.2, 1, 5 nS test, 0.3, 3 nS past (E3 exam 2) | forward, inverse |
| compartments of at most 10 µm, dt 0.025 ms, Crank–Nicolson | all simulations except E2's sweeps |
| seeds: worlds 1201–1210 (seed = world × 10 + noise index); exam 2's current past 12010 | inverse |

## Lines fixed before the runs, and what was tried
Every setting of every arm is in the programs. Arms in E3 choose their integration window from
10, 20, 40, 60, 80, 100, 115 ms and the lookup's neighbour count from 5, 15, 45, on past cases
only, each with the table it reads (the wrong-cell lookup tunes its count through the wrong cell's table on the questioned cell's known-size past); the fitted readout chooses its own window by its own fit; the wrong-cell lookup without a scale has no input of known size, so its window is fixed at 115 ms and its count is chosen by the place error on the wrong cell's own past. The shrinking weight runs from 0 to 1 in steps of 0.05. After the finished page was checked, the wrong-cell lookup (which had borrowed the right-cell lookup's count) and the fitted readout (which had borrowed the area's window) were given their own tuning and E3 was run again; the first run's values are in `inverse-first-tuning.json`. E2's tripling check starts at d_lambda
and triples at most three times. `branches.py` was written after the main runs and is not one of
the fixed lines.
