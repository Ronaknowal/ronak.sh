# Audio classification: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another. The first program that needs
the generated clips makes them and keeps them in a folder `cache`; trained networks are kept in `trained`. Delete both to start again.

| File | What it does | Time |
| --- | --- | --- |
| `sounds.py` | the generator: six kinds of sound, homes, clips, the log-mel table | imported |
| `sets.py` | which homes are for training, validation and test | imported |
| `rules.py` | from scores to events, and the two ways of scoring | imported |
| `network.py` | the small network, five ways to train it, thresholds | imported |
| `intervals.py` | average precision, and intervals made by drawing homes again | imported |
| `make_examples.py` | writes the seven sound files of the lesson | seconds |
| `check_giveaways.py` | do level, length, start or background name the kind? | a minute |
| `average_baseline.py` | logistic regression on averages over time | a minute |
| `pooling_by_hand.py` | max, average, linear softmax and attention on six steps | seconds |
| `events_by_hand.py` | cleaning rules, both ways of scoring, the empty cases | seconds |
| `clip_labels.py` | trains 30 small networks and compares the pooling rules | about 20 minutes the first time |
| `picture_or_sound.py` | moves and mirrors sounds and asks the network again | minutes |
| `rooms.py` | known homes, new homes, a new microphone; a kind tied to a room | minutes |
| `all_day.py` | half an hour in each of 12 new homes, false alarms per hour | a few minutes |

Everything ran on the processor of a laptop. `clip_labels.py --short` is a quick trial with little training; its numbers mean nothing.

Run with NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0 and scikit-learn 1.7.2.

Each `*.stdout.txt` file holds the complete output of one run. The sounds are described in `data-provenance.md`.
