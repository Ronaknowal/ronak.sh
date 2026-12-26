# Where the numbers come from

Every result of this lesson that is not quoted from a text is a simulation or arithmetic of ours. No recording, no downloaded data.

## Taken from texts
| Number | Source | Conditions |
| --- | --- | --- |
| membrane time constant "in the range of 10ms" → 10 ms | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, section 1.3.1 | "a typical neuron"; textbook value |
| rest "about –65 mV"; spike initiation "about 20 to 30 mV above the resting potential" | *Neuronal Dynamics*, section 1.2 | textbook values |
| excitatory reversal potential "E_syn ≈ 0"; conductance time constant "e.g., τ=5 ms" | *Neuronal Dynamics*, section 3.1 | textbook values ("e.g.") |
| depression equation 3.8; τ_P = 500 ms | *Neuronal Dynamics*, section 3.1 and the caption of Figure 3.3 | a model's setting in a figure; no preparation |
| band 300–6000 Hz, the waveform's formula, the frequency weight of the band | the signalling lesson's programs (`../signalling/stairwell.py`, `exact.py`) | the formula copied unchanged; E1 leads with it on a window from −3 to +6 ms (see below); that lesson cites its source for the band |

## Chosen by us
- One input's answer at rest peaks at 0.5 mV.
- The input rates (200 to 3000 Hz, many inputs lumped into one train), and the limit of 15 mV above rest for claims.
- 4 s per test run after 0.2 s, ten test seeds.
- One test input every 250 ms, its baseline over the 5 ms before it, 100 ms of answer, the budgets of 75, 300, 1200 and 4800 test inputs.
- The fitted kernel's 0.5 ms grid and 100 ms of lags.
- The decay search of the two-number shape (1 to 20 ms in 0.05 ms steps).
- The lower corners 150, 300 and 500 Hz; orders 1, 2 and 4 per edge; the 0.3 ms window for the main trough; the 200 kHz grid.
- The share lost per input in the tiring synapse, φ = 0.2, 0.5 and 0.8 (the textbook gives no value).
- The time step of 0.1 ms.

## Seeds
| Use | Seeds |
| --- | --- |
| E2 test runs | 1 to 10 at every rate |
| E2 averaged response (pool of 4800 test inputs per rate) | 1000 × rate + k |
| E2 estimator check on the linear membrane | 5000 + 97 × r, r = 0 to 3 |
| E2 fitted kernel | 201 |
| E2 twin-run limit | 7000 + rate + k |
| E3 the three tests | trains 7 and 8 |
| E3 random trains | 100 × rate + s (s = 0 to 9) |
| E3, added after its line failed | 50000 + 1000 × rate + s (s = 0 to 99) |

## Changed after a first run (said on the page too)
- E1's waveform window: the copy as the signalling lesson stores it spans −0.8 to +1.4 ms and ends with the broad waveform's rebound still at 0.261 of its depth. E1 now leads with the same formula on −3 to +6 ms and prints the cut copy beside it.
- E1's one-delay rule: first computed from the band as one transfer function, which loses its digits at order 4 on the 200 kHz grid; now summed over the second-order sections.
- E2's scoring: the fitted kernel, the averaged response and the twin runs were first scored around the test run's own mean voltage and input; now around the means of their own measurement runs, with the first scoring printed beside.
- E1's check against the signalling lesson: a sampled filter on a 20 kHz grid bends the 6 kHz corner, so the check compares the lesson's own frequency weight with our filter on our 200 kHz grid.
- E3's section 4 was added after its line E3b failed, to test two explanations: the spread of ten trains and the rested start.
