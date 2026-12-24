# Speaker programs

Python 3.12 with NumPy 2.4, SciPy 1.16 and PyTorch 2.6 made the outputs shown in the lesson, all on the processor. No recording and no download is needed. Keep all files in one folder.

| Program | What it does | Time |
|---|---|---|
| `by_hand.py` | the small worked cases | 1 s |
| `der.py` | diarization error rate and Jaccard error rate, tested on hand cases | 1 s |
| `voices.py` | generated voices, microphones, conversations; writes the four sound files | 5 s |
| `vectors.py` | mean and spread, LDA, and the trained network as one vector for each clip | 1 min or more |
| `train_network.py` | trains the network; `--steps 20` is a short check | 9 to 21 min each |
| `verify.py` | thresholds on development voices, then one test | a few minutes |
| `inside_the_vector.py` | microphones, and the settings that make a voice | several minutes |
| `diarize.py` | conversations: pieces, groups, scores | a few minutes |
| `look_afterwards.py` | why some test conversations were grouped badly; written after scoring | 1 min |
| `band_means.py` | LDA with and without each band's mean; settings chosen for each arm; corrects a first version | several minutes |
| `pitch_only.py` | groups the conversations by measured pitch alone; writes `pitch_recordings.csv`; added after scoring | 1 to 2 min |
| `other_training_sets.py` | the LDA trained on four other sets of voices; added after scoring | a few minutes |

The first run of each makes its sounds and keeps their tables in a folder `voice-cache` (about 1.5 GB in all; set the variable `VOICE_CACHE` to put it elsewhere). Order for the whole experiment:

```
python train_network.py --seed 0
python train_network.py --seed 1
python train_network.py --seed 2
python train_network.py --seed 0 --one-microphone
python verify.py --set development
python verify.py --set test
python inside_the_vector.py
python diarize.py --set development
python diarize.py --set test
python band_means.py
python pitch_only.py
python other_training_sets.py
```

`python verify.py --again` and `python diarize.py --again` print the tables of the lesson from the saved answers in `verify_scores.npz` and `diarize_recordings.csv`, without any sound or training.

`der.py` refuses empty truth, times that are not finite or run backwards, and stretches without a name. It cannot notice a wrong time unit or a shifted recording. It was compared with a second program that tries every matching, on 991 random cases; it was not compared with an established scorer, because none is installed here.
