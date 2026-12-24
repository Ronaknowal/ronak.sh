# Music information retrieval: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another.

| File | What it does | Time |
| --- | --- | --- |
| `make_music.py` | the generator; writes the lesson's `song.wav` and `song-labels.csv` | seconds |
| `onset_tempo.py` | the onset curve, by hand and for the song; which lags match | seconds |
| `beat_path.py` | the best beat path and the rigid grid | seconds |
| `scores.py` | F, longest run, any level, overlap; refuses broken input | seconds |
| `chroma_chords.py` | folding, tuning, 24 patterns, the steadied names | seconds |
| `genre_split.py` | the six songs, then invented genres split by song and by artist | about 9 minutes for `20 out.csv` |
| `run_beats.py` | the comparison of path, grid and click on 220 test pieces | about 5 minutes |
| `run_chords.py` | the comparison of named frames and steadied names on 240 test runs | about 3 minutes |
| `with_librosa.py` | the same steps in librosa | seconds |

Run with NumPy 2.4.4 (2.3.5 for `with_librosa.py`), scikit-learn 1.7.2 and librosa 0.11.0. The installed numba 0.62.1, which librosa
0.11.0 uses, refuses NumPy above 2.3.

To try a recording of your own, read it as one channel at 16,000 samples per second and hand the array to `onset_curve`,
`find_period` and `best_path`. The file stays on your computer.

Each `*.stdout.txt` file holds the complete output of one run. `data-provenance.md` says how the pieces were made and scored.
