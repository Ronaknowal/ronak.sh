# Data provenance

No outside data. Every pattern, event, trial and menu fact is made by these programs from fixed seeds.

- **Working memory** (`wm.py`): seeds 3301–3305; each condition draws its own trials from `seed × 1000 + an offset`
  given in `run_all`. The half-step check uses seeds 77 and 78. Model values (τ 10 ms, R_max 80 Hz, θ 10, k_R 2,
  w_ii 2 or 1, w_iI 0.15, w_Ii 1, p_0 0.2, τ_F 1.5 s, τ_D 0.2 s, noise 1.0, cue 25 for 250 ms, ping 10 for 50 ms,
  wipe −40 for 200 ms) are choices.
- **Events** (`episodic.py`): worlds 3301–3310; damage draws from `seed + 7`, projections and fresh codes from
  `seed + 11`. The separation curve and the lab grid use 3301.
- **Capacity and forgetting** (`capacity.py`): seeds 3301–3303.
- **Menu** (`semantic.py`): seeds 3301–3310 at step 0.1; 3301–3303 at step 0.05 (the check). The menu's 10 dishes and
  their facts are written in the program.

Development runs (seeds below 100) are not part of `finals.json`.
