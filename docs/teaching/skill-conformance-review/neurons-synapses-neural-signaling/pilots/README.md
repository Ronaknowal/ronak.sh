# N3 stage-1 pilot files

Everything here is a **simulation**. No recording is used. Programs are run through
`scratchpad/small.sh` (one thread, NumPy only); each prints its own `process_time`.

| File | What it is | Status |
| --- | --- | --- |
| `stairwell.py` | the simulated electrode, detector, sorter, rivals and the ridge ruler | current |
| `exact.py`, `exact_out.txt` | deterministic arithmetic for the page (listening radius, audible-set counts, the relay, the band's volume bias) | current |
| `res_s11_e1_t200_p2_b21.json` | one electrode, 200 trials, α = 2, background derived (21.8 µV), seed 11 — **the numbers in section 6.1 and 6.4** | current |
| `res_s11_e1_t200_p1_b67.json` | the same with α = 1 — nothing audible | current |
| `res_s11_e1_t200_p3_b11.json` | the same with α = 3 | current |
| `res_s21_e16_t200_p2_b21_spread.json` | the electrode sweep 1→16, **section 6.2** | current |
| `res_s31_e8_t200_p2_b21_opposed.json` | opposed tuning, **section 6.3** | current |
| `res_s11_e1_t24_p2_b15.json`, `res_s11_e1_t200_p2_b15.json`, `res_s21_e8_t200_p2_b15.json`, `res_s21_e8_t200_p2_b21.json` | runs made **before** the two faults in section 6.5 were fixed (band-pass gain, ground-truth attribution) | **void** — kept only as the record of the fault. No number in `research.md` comes from them, and the purity values in them are wrong |

`res_s21_e8_t200_p2_b21.json` was produced after the filter fix but before the sweep was
added. Its scores are close to, but not identical with, the sweep's 8-electrode row
(sorted 0.848 against 0.843, crossings 0.635 against 0.634, level 0.675 against 0.675):
that run took the background from the shell integral at full precision, the sweep took it as
21.81 µV, and the different scaling changes which crossings are detected. Nothing in
`research.md` is quoted from it; the sweep file is the one cited. **The gap is itself a
stage-2 note: the printed digits of a simulated table must be stable, so the finals fix
σ_bg to one stated value for every world and repeat one world on a second seed to check the
last digit.**

Reproduce, from this folder:

```
python -I exact.py
python -I stairwell.py 11 200 1 1.0 2            # background derived from the shell
python -I stairwell.py 21 200 16 1.0 2 21.81 spread
python -I stairwell.py 31 200 8 1.0 2 21.81 opposed
```
