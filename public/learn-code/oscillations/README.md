# Programs for Neural Oscillations & Attention in the Brain

Python 3 with NumPy and SciPy. Run every program from this folder, for example `python -B one_rhythm.py`.

| File | What it does |
|---|---|
| `ratemodel.py` | The two-population rate model of the lesson *Firing-Rate Models and Recurrent Network Dynamics*, copied unchanged. |
| `test_ratemodel_copy.py` | Checks that `ratemodel.py` is that file, byte for byte (SHA-256 f61194576708b0efa7b1f5cfe4ad0d902c56c4b53e5f2cd119247c098a1df5e9). |
| `engine.py` | Many noisy E/I sites at once on `ratemodel.derivative`: input noise, delayed links between sites, brief pulses, and the measures of a trace (peak, envelope CV, share of time above 6 × the median power, cycles kept) and the linear resonator (AR(2)) rival. |
| `one_rhythm.py` | One sustained and one damped network, 20 s each, with the resonator fitted to each (section 2). Output: `one_rhythm.stdout.txt`. |
| `pulse_test.py` | The lag rule and the pulse test on two wirings (section 5). Output: `pulse_test.stdout.txt`. |
| `plv_mean_check.py` | Expected mean PLV of 30 phases at the read locking, against the root-mean-square formula (section 9, line 12b). Seed 20261227, about 5 s. Output: `plv_mean_check.stdout.txt`. |
| `practice_4_solution.py` | Solution to practice 4: shuffle-in-time and AR(1) surrogate nulls on 200 rhythm-free experiments. Seed 20261227, about 5 s. Output: `practice_4_solution.stdout.txt`. |
| `f1_regimes.py` | Final runs of sections 2 and 3: regimes, envelopes, frequency against drive and against τ_I. |
| `f2_locking.py` | Final runs of section 5: five wirings, calibration, the pulse test. |
| `f3_confounds.py` | Final runs of section 6: PLV, PPC, spike-field coherence and the matched comparison under changes of rate, power and timing; field-to-field coherence and transfer. |
| `f4_behaviour.py` | Final runs of section 7: shuffle-in-time, detrend-only and AR(1) surrogate tests on simulated detection experiments. |
| `make_results.py` | Merges the four result files in `runs/` into the page's data module. |

The four final runs took about 16 processor minutes on one core in all. `runs/` holds their result files; `runs_f*.log` their printed logs.
