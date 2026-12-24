# Spatial audio programs

Python 3.12 with NumPy 2.4 and SciPy 1.16 made the outputs shown in the lesson. No data and no downloads are needed. Keep all files in one folder.

| Program | What it does | Time |
|---|---|---|
| `round_head.py` | delay, level and filters of a round head; used by the others | |
| `two_ears.py` | prints delays and levels, filters a short list and a burst of noise, writes `noise-45-left.wav` | 1 s |
| `turn_the_field.py` | stores a sound in four channels, turns the head, plays it from four loudspeakers | 1 s |
| `microphone_line.py` | direction from a delay, beam width, false directions, noise after adding | 1 s |
| `compare_correlations.py` | plain correlation against PHAT in twelve cases, with faded and with hard-cut ends; writes `compare_correlations.csv` and every single answer to `compare_answers.csv` | one to two minutes |

Run one with `python two_ears.py`. Each `.stdout.txt` file holds the printed output.

Angles: 0 is straight ahead, positive is to the left. Channel order for ambisonics: W, Y, Z, X with SN3D scaling.

`noise-45-left.wav` needs headphones: the left channel is for the left ear. Set the volume low first.

`microphone_line.py` refuses empty, silent, non-finite or unequal signals and a spacing that is not positive. It does not notice swapped channels, a wrong sample rate or a wrong spacing. Check those with a sound from a known side.
