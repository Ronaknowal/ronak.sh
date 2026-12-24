# Speech emotion programs

Python 3.12 with NumPy 2.4 and scikit-learn 1.7 made the outputs shown in the lesson. No downloads are needed. Keep all files in one folder.

| Program | What it does | Time |
|---|---|---|
| `votes.py` | majority, pairwise agreement and Fleiss' kappa for six invented calls | under 1 s |
| `pitch_by_hand.py` | finds the pitch of a short list | under 1 s |
| `voices.py` | makes generated voices and measures them; `python voices.py 1001` writes one world | under a minute per world |
| `measure_clip.py` | one voice in both settings; writes `voice-7-usual.wav` and `voice-7-raised.wav` | 1 s |
| `pack_voices.py` | copies the samples of the two sound files into `voice-7.json` for the play buttons | under 1 s |
| `splits.py` | four worlds by four splits; reads every `world-*.csv`, writes `split-answers.csv` | about 10 s per world |
| `shared_names.py` | counts shared names among the five nearest clips; reads every `world-*.csv` | a few seconds |
| `which_measurements.py` | the split table again without length and pauses; reads every `world-*.csv` | about half a minute |
| `one_measurement.py` | one measurement alone, and a check of the pitch search; reads every `world-*.csv` | about 15 s |
| `habit.py` | speakers whose usual voice is loud; needs worlds 1001 to 1010, writes `habit-answers.csv` | about a minute |
| `other_days.py` | an own baseline on louder and quieter days; needs the ten worlds, writes `other-days-answers.csv` | 1 to 2 minutes |
| `read_answers.py` | counts every score of sections 6 and 7 from the two answer files | a few seconds |
| `soft_votes.py` | learning from the majority or from the spread | 1 s |

`split-answers.csv`, `habit-answers.csv` and `other-days-answers.csv` hold every answer behind the lesson's split and speaker tables, so `read_answers.py` runs at once. To make them again, first write the ten worlds:

    python voices.py 1001 1002 1003 1004 1005 1006 1007 1008 1009 1010
    python splits.py
    python habit.py
    python other_days.py
    python which_measurements.py
    python one_measurement.py
    python read_answers.py

`splits.py` replaces `split-answers.csv` with the answers for the worlds it finds, so keep a copy if you want ours. `habit.py` and `other_days.py` refuse to run without exactly ten worlds.

A 1 in an answer means "raised", a 0 "usual".
