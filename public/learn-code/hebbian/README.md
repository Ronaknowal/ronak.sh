# Programs of the lesson Hebbian Learning & Synaptic Plasticity

Python 3 with NumPy and SciPy (library_route.py also uses scikit-learn), one processor thread
(set OMP_NUM_THREADS=1). Run each from this folder with `python -B`.

| program | what it does | output |
|---|---|---|
| choir.py | the choir: twelve voices, their means and covariance, drawn bars, the four songs, selectivity | — |
| rules.py | the rate rules (plain Hebb, covariance, fixed leak, hard bounds, Oja raw and centred, subtractive, sliding threshold) run on many choirs at once; the counted rule; angles | — |
| hhlib.py | the leaky integrate-and-fire cell of the Hodgkin-Huxley lesson, byte for byte | — |
| stdp.py | pair-based STDP by traces onto that cell, many runs side by side; the cross-correlogram | — |
| hebb_by_hand.py | one bar of Hebb's rule by hand, then the same bar repeated | hebb_by_hand.stdout.txt |
| library_route.py | the counted rule with scikit-learn's PCA beside NumPy | library_route.stdout.txt |
| e1_brakes.py | the brakes in twenty choirs; graded against sharpened; the counted rule against Oja's rule | e1_brakes.json |
| e2_songs.py | four songs: sliding threshold, Oja, subtractive, the imprint, fixed and slow thresholds | e2_songs.json |
| e3_timing.py PART | spike timing: `section`, `rate`, `drift`, `echoes`, `balance` | e3_PART.json |
| e4_nod.py | the late nod and the eligibility trace | e4_nod.json |
| gather.py | puts every part's numbers into results.json and every printed line into runs.stdout.txt | results.json, runs.stdout.txt |

Each program prints its results; the lesson's runs were saved as `<program>.stdout.txt` and then gathered.
Settings, seeds and the sources of every number are in data-provenance.md.
