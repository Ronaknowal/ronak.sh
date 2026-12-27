# Programs of the lesson "Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors"

Python 3 with NumPy and SciPy, one processor thread (set `OMP_NUM_THREADS=1`). Every random draw comes from a
stated seed. Times in ms, voltages in mV measured from rest, rates in Hz.

| file | what it does |
|---|---|
| `ratemodel.py` | the two-population rate model with the rate curve passed in: inputs, integration (RK4), nullclines, fixed points, slopes, Jacobian, loop gain Γ_E, classification, linear response to extra drive; `sigmoid_curve` gives Wilson and Cowan's sigmoid (Neuromatch's shifted form) |
| `test_ratemodel.py` | seven checks of `ratemodel.py` (run it: every line must say PASS) |
| `netlib.py` | the spiking network: 800 excitatory and 200 inhibitory leaky integrate-and-fire cells, fixed in-degree random wiring, current-based synapses, a 1.5 ms delay |
| `lifcurve.py` | the noisy integrator's rate curve R_∞(μ, σ_in), the network's own noise, and the network's settings turned into the rate model's (w_ab = τ_m,a ΔV_ab k_b) |
| `finals_par.py` | drive the inhibitory cells 1 mV harder: 16 settings × 4 paired seeds; the rate models, the hand rule, the weights-only rule, the carried number |
| `finals_osc.py` | slower inhibitory synapses: the model's eigenvalues against the network's population-rate spread |
| `finals_step.py` | 3,000 unconnected cells after a step in input: how fast the population rate follows |
| `finals_bal.py` | more, weaker inputs per cell: excitation, inhibition and the net input onto an excitatory cell |
| `finals_ring.py` | a ring of 32 rate units holding an angle in the dark; the line attractor's holding time |
| `finals_half.py` | the same runs at half the time step; unconnected cells against R_∞ |
| `demos.py` | the data of the drawings: rasters, rate curves, phase planes, self-consistency crossings, the transient after drive is switched on |
| `judge.py` | scores every line fixed before the runs; prints `judge.stdout.txt` |
| `finals.json` | every saved result, merged |
| `judge.stdout.txt` | what `judge.py` printed |
| `after_check.py` | two checks made after the final runs: finite pushes against the model's linear response, and the rhythm's frequency with the 1.5 ms delay in the linearisation |
| `after-check.stdout.txt` | what `after_check.py` printed |

Order: `python test_ratemodel.py`, then `finals_par.py 0` … `3`, `finals_osc.py 0.35` and `0.45`, `finals_step.py 2.5`
and `5.0`, `finals_bal.py`, `finals_ring.py`, `finals_half.py`, `demos.py`, `judge.py`, `after_check.py`. See `data-provenance.md`.
