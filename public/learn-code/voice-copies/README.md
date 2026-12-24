# Voice copies: programs

Python 3.12 with NumPy and SciPy. Keep the files together: they import one another. No graphics card, no download, no recording.
Every voice is generated from pulses and filters. The programs have no option for a sound file.

| File | What it does |
| --- | --- |
| `by_hand.py` | the small worked cases of the page |
| `voices.py` | generated voices, texts and microphones; turns a table of heights into sound |
| `copy_ways.py` | reads a sample; the ways to guess a voice from it |
| `judges.py` | the voice judge, the sound judge, the ruler for formants |
| `compare.py` | builds the system and the judges, chooses settings, tests 60 voices |
| `report.py` | prints every table from `answers.npz` |
| `check_causes.py` | checks made after the test: hiss, fitting, the error of the reading (about 7 minutes) |
| `export_data.py` | writes the page's data file and the sounds of the first lab |

`python report.py` takes seconds and needs only `answers.npz` and `settings.json`, which are here.
To compute everything again, in this order: `compare.py --prepare`, `--settings`, `--test 0 60`, then `report.py --collect`.
Together that took a little over an hour of computing on one thread. Every step saves its parts in the folder `voice-cache` and goes on from there when it is started again.

`report.py.stdout.txt`, `check_causes.py.stdout.txt` and `by_hand.py.stdout.txt` hold the complete output (Python 3.12, NumPy 2.4.4).

The arrays `room-*` in `answers.npz` start with a slope on the microphone's curve. It was meant to be the share of the room that was copied.
Hiss does not follow that curve, so the slope is not a share here, and the report uses the distance to the true table instead.

`answers.npz` holds one number for each voice and sample, so that every mean and interval can be computed again.
