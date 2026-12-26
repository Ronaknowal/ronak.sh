# Self-supervised learning from film: the programmes of the lesson

Everything here runs on an ordinary processor except the trainings, which were run
on one graphics card through a queue. Nothing is downloaded: the films are drawn by
`films.py`, and the only outside file is the shared ruler, copied unchanged.

| File | What it does | Cost |
|---|---|---|
| `films.py` | the world: window displays, films, engines, timetables, dust, grain | under a second |
| `holes.py` | the four ways of hiding, with an exact count of hidden places; and the three ways a hole can keep a copy | under a second |
| `leak.py` | the table of what the other pictures give away (`leak.stdout.txt`) | about a second |
| `rivals.py` | the rules that need no training, the exact ceilings of the timetable exam, and what a tube leaves unwinnable (`rivals.stdout.txt` for the final world 311, `rivals302.stdout.txt` for the tuning world) | about five seconds |
| `bars.py` | the plain copying rule on the final world, and the positive control of the swap (`bars.stdout.txt`) | two seconds |
| `filler.py` | the readable one-network filler, and the measurements made on it | — |
| `lanes.py` | the same filler, many of them side by side in one job | — |
| `test_lanes.py` | checks that a lane takes the same step as the readable one-network code | ten seconds |
| `gate.py`, `gate_sup.py` | the gate that had to be passed before any final seed was opened | about three minutes on a card |
| `finals.py` | the search, the six final seeds, and the supervised rival | about nine minutes on a card |
| `report.py` | the comparisons written down beforehand, in both readings, from `runs/finals.json`, and the exams along the list of learning rates from the search logs (`report.stdout.txt`) | five seconds |
| `make_results.py` | turns `runs/` and the saved outputs into the file the page reads | under a second |
| `make_photos.py` | writes one film out as numbers for the page's first drawing | under a second |
| `ssl_eval.py`, `test_ssl_eval.py` | the shared ruler of the self-supervised module, copied unchanged | — |

## Running them

```
python films.py            # nothing is printed; it is imported by the rest
python leak.py
python rivals.py 311
python rivals.py 302       # the tuning world, for rivals302.stdout.txt
python bars.py 311
python report.py           # reads runs/finals.json
python test_lanes.py       # these two are scripts, not pytest files: run them
python test_ssl_eval.py    # directly, so that no cache folder lands in public/
```

The trainings need a card and are not meant to be repeated casually:

```
python gate.py cuda 1500 750
python gate_sup.py cuda 750
python finals.py search cuda
python finals.py search cuda widen
python finals.py finals cuda
python finals.py supervised cuda
```

Every programme fixes its thread count before NumPy or torch is imported and runs
on one thread. The card is chosen by the command line; `cpu` works everywhere and
is slower by about four times.

## The ruler

`ssl_eval.py` and `test_ssl_eval.py` are the self-supervised module's shared ruler,
copied byte for byte. Their SHA-256 sums are
`57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4` and
`0f729d3a915eede443efffdc235bbc7ba3013dc43173ffb728b5b87eef455ede`.
Nothing in this folder edits them; anything extra lives in `filler.py`.
