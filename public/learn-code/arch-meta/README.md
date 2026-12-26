# Meta-Learned Architectures: programs and results

Everything here needs Python with NumPy only and runs on one processor thread.

| File | What it is |
| --- | --- |
| `meta_arch.py` | The world (Kasia's quote book), the 924 settings, the record, and every way of choosing. Writes one result file per world. |
| `soft_start.py` | The soft sheet with a start learned on the past kinds of job, and with slope steps on the new one. |
| `rule_start.py` | What the learned start found, written as one rule and scored. Written after the final results were read. |
| `make_results.py` | Turns the per-world files in `results/` into `results.json`: means, medians, differences with 95% t intervals, the bill. |
| `hand_cases.py`, `hand_cases.stdout.txt` | The sums the lesson does by hand. |
| `ranked_head.py`, `ranked_head.stdout.txt` | The first eight entries of the ranked list of all 924 settings in one world. |
| `test_arch_meta.py`, `test_arch_meta.stdout.txt` | Checks: the size of the space, the check score against leaving each job out by hand, one world run again. |
| `results/` | One file per final world and condition (worlds 3601 to 3620). |
| `development-worlds/` | Likeness 0.5 on worlds 1 to 10, the worlds used while the lesson was designed. Only section 8 quotes them. |
| `results.json` | The tables of the lesson with full digits. |
| `final_run.stdout.txt` | What the final runs printed, with processor seconds. |
| `data-provenance.md` | Where each number comes from, what was tried for each way of choosing, what was changed and when. |

## Run

```
python -I -B test_arch_meta.py
python -I -B hand_cases.py
python -I -B meta_arch.py 0.5 results 3601          # one world, under a second
NEWJOBS=120 python -I -B meta_arch.py 0.5 results 3601
KEEP_PAST=6 python -I -B meta_arch.py 0.5 results 3601
python -I -B soft_start.py 0.5 results 3601         # about four processor seconds
python -I -B make_results.py
```

All final worlds together take about three minutes of processor time.

## Words

A *shape* is the wiring of a reckoning sheet (first term, second term). A *setting* is a shape with its dials (penalty, share of the newest jobs). A *training* is one fit with its check score. The *record* holds the check scores of all settings on the past kinds of job. *Lost share*: 0 is the best of the 924 settings on the exam, 1 is quoting the book's average hours.
