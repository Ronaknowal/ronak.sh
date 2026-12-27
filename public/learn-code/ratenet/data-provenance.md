# Data provenance: Firing-Rate Models and Recurrent Network Dynamics

No data were recorded from cells or people and nothing was downloaded. Every number on the page comes from
one of these programs, run with Python 3.12, NumPy 2.4 and SciPy 1.16 on one processor thread, or from a
document named on the page.

## The simulated network (netlib.py)
800 excitatory and 200 inhibitory leaky integrate-and-fire cells, τ_m 20 ms (E) and 10 ms (I), threshold
20 mV above rest, reset 10 mV, refractory 2 ms; each cell draws 80 excitatory and 20 inhibitory inputs at
random without replacement; current-based synapses decaying in 3 ms (E) and 6 ms (I); a delay of 1.5 ms;
outside drive μ_ext (mV) with white noise σ_ext 4 mV (τ_m dV/dt = −V + μ + σ√τ_m ξ); time step 0.1 ms,
exact update; 2.3 s per run, the first 0.3 s discarded. Every setting is a [choice].

## What each run tried (all settings fixed before the final runs)
- finals_par.py: ΔV_EE 0.15, 0.25, 0.35, 0.45 mV × ΔV_IE 0.6, 0.9 mV × μ_ext,E 19, 22 mV; ΔV_EI = ΔV_II = 3 mV;
  μ_ext,I 16 mV and 17 mV (the +1 mV); seeds 2401–2404, paired. Arms: the hand rule, the weights-only rule,
  the rate model with outside noise and with the network's own noise, the carried number (development
  network with the nearest ΔV_EE, a tie to the larger), try it.
- finals_osc.py: ΔV_EE 0.35 and 0.45 mV, ΔV_IE 0.5, μ_ext,E 20, τ_syn,I 4, 8, 10, 14, 20, 28 ms; seeds
  2401–2402. "Oscillating": SD of the E rate in 1 ms bins over 0.3–2.3 s above 4 times its Poisson SD in both
  seeds.
- finals_step.py: 3,000 unconnected cells, steps 16 → 20 and 20 → 16 mV at 500 ms, σ 2.5 and 5 mV, seeds
  2401–2405 averaged; lags searched from 0.5 to 60 ms in steps of 0.5.
- finals_bal.py: 4,000 + 1,000 cells, inputs ×4, ×16, ×64 (k_E 200, 800, 3,200), jumps divided by √f, drive
  multiplied by √f, synapses 1 ms, seed 2401. Planned slow-synapse rows were cut for the processor budget;
  the page quotes development runs (one seed each) for them.
- finals_ring.py: 32 units, τ 20 ms, w_0 −2, w_1 6, background 1, cue 1 for 0.5 s, 10 s of darkness;
  unevenness 0, 1, 2, 5 % × noise 0, 0.05, 0.1; seeds 2401–2420. The line attractor: τ 20 ms, Γ_E 0.9, 0.98,
  1.02.
- finals_half.py: E-par's four settings with ΔV_IE 0.6 and μ_ext,E 19 at dt 0.05 ms (seed 2401); unconnected
  cells at μ 12, 16, 20, 24 mV, dt 0.1 and 0.05 ms.
- demos.py: data of the drawings (seed 2401; the transient with seeds 2401–2404). After the final runs its
  self-consistency settings were changed (outside drive 12 mV, ΔV_EE 0.1, 0.2, 0.3 mV, crossings by bisection)
  so that the drawing shows one crossing and three; it was rerun and only those entries changed.
- after_check.py, after the final runs: finite pushes of 0.1–1 mV against the model's linear response at the
  two settings where the own-noise model missed the sign; the E-osc linearisation at 14 ms with delays 0,
  1.5 and 3 ms.

## Development (not printed except where the page says so)
Before the final runs, development used seeds 1–20 at ΔV_IE 0.5 mV and μ_ext,E 20 mV (and an earlier default
with ΔV_EI = ΔV_II = 2 mV and μ_ext,E 18 mV). The carried number reads four of those runs (seed 3):
ΔR_I +0.64, +0.45, +0.18, −0.70 Hz at ΔV_EE 0.1, 0.2, 0.3, 0.4 mV.

## Processor time
Final runs and drawings 922.9 s (finals_par 514.0, finals_osc 125.1, finals_half 121.1, finals_step 69.3,
finals_ring 48.2, demos 31.3, finals_bal 13.9); after the final runs, demos.py again 21.3 s and
after_check.py 5.7 s; practice checks 63.8 s, and practice 1 again with new settings 10.5 s.
