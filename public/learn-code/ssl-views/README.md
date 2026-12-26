# Views and an honest ruler for representations

The programs of the lesson "SSL Augmentations, Invariance & Representation Evaluation".

| File | What it does |
|---|---|
| `one_tin.py` | start here: one tin of buttons, two change lists, one ruler; about two minutes on a processor |
| `ssl_eval.py` | the ruler: linear, nearest-neighbour and few-label probes, twin score, coin toss, spread and rank, intervals. NumPy only; works with any table of features |
| `test_ssl_eval.py` | its tests (some of them compare with scikit-learn) |
| `by_hand.py` | the ring, the piles and the colour dial of the first sections |
| `buttons.py` | draws the photographs |
| `encoder.py` | the small encoder, the changes and the trainings; many networks side by side |
| `rules.py` | hand-made features: what somebody who knows buttons would measure |
| `trainings.py` | all trainings behind the tables: `tune` on tins 200 to 202, `final` and `longer` on tins 1000 to 1009 |
| `chosen.json` | the settings that `tune` led to |
| `score.py` | measures what `final` and `longer` saved; `python score.py --again` prints the tables from `results.json` |
| `digits.py` | the ruler on handwritten digits |
| `keys.py` | draws keys for practice 5 |
| `keys_start.py` | a start for practice 5: one training on keys, with its own short change list |
| `test_ssl_views.py` | tests of the pictures, the networks and the saved tables |

Needed: Python 3.10 or newer, NumPy, PyTorch; scikit-learn only for `test_ssl_eval.py`.

    python one_tin.py
    python trainings.py final --quick --folder try      # 20 steps on two tins, to see that the networks run
    python trainings.py final
    python trainings.py longer
    python score.py                                     # the real thing; a graphics card helps
    python digits.py ../image-classification            # folder with optdigits.tra and optdigits.tes

Measuring your own encoder takes three steps: put its features into tables with one row per picture, say in `groups`
which object each row shows, and call the probes with the same draws for your encoder, for the same encoder before
training, and for the raw input.
