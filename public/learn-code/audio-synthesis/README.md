# Audio synthesis: programs

Run every program from this folder with Python 3.12 and NumPy, and keep the files together: they import one another.
Nothing else is needed, no graphics card and no download.

| File | What it does | Time |
| --- | --- | --- |
| `make_sound.py` | adds sines; sends pulses through a two-number filter | seconds |
| `join_frames.py` | joins frames of a tone that start again, and measures its level | seconds |
| `griffin_lim_tiny.py` | Griffin-Lim on four samples; good and bad starts | half a minute |
| `griffin_lim_clip.py` | true and mel magnitudes, true and searched angles, ten starts, two clips | a minute |
| `look_back_and_levels.py` | how far WaveNet sees; mu-law against even steps | seconds |
| `learning_steps.py` | two learning signals by hand; no network | seconds |
| `codes_by_hand.py` | four samples through three codebooks; bit rates | seconds |
| `kmeans_codec.py` | a codec with a fixed transform and residual codebooks | a minute |
| `score_wave.py` | three scores for changed copies of a clip | 5 seconds |

`sounds.py` holds what the others share: generated clips, the spectrogram and its inverse, the scores. `make_clip.py` and
`see-two.wav` come from the lesson Audio Sampling, Spectrograms & Speech Data Pipelines.

Each `*.stdout.txt` file holds the complete output of one run with NumPy 2.4.4. The `.csv` files hold every single result.

`griffin_lim_clip.py` and `kmeans_codec.py` also save a few arrays (`_true.npy`, `_mel.npy`, `_books.npy`) that the page's labs were made from.
