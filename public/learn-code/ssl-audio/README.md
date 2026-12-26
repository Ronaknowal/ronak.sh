# SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE): programs

You need Python 3.10 or later with NumPy; `listener.py`, `listen.py`, `study.py` and `test_audio.py` also need PyTorch. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Put all files in one folder and run them there. Nothing is downloaded. The language, its speakers and all recordings are invented by `tapes.py`.

| File | What it does | Time |
|---|---|---|
| `tapes.py` | Makes a language, speakers and recordings, and turns them into frames | (imported) |
| `holes.py` | How long a hole must be; the arithmetic of section 2 | seconds |
| `names.py` | How much names tell; section 3 | seconds |
| `prepare.py` | k-means, the hand rule, and the worlds for the experiment | half a minute for each world |
| `listener.py` | The network, holes, both losses, counting edits; many networks can stand side by side | (imported) |
| `listen.py` | The whole route once, shortened | some minutes on a processor |
| `study.py` | The measured experiment. Needs a graphics card; `SMALL=1` allows trials without one | minutes for each call |
| `lost.py` | Marks the exam of the lost sound | seconds for each network |
| `report.py` | All tables and intervals from the raw scores in `runs/`; `report.py settings` prints the search | a second |
| `ssl_eval.py` | Straight reader and intervals, copied unchanged from SSL Augmentations, Invariance & Representation Evaluation | |
| `test_audio.py` | Tests: hidden frames cannot reach the network, holes agree with the formulas, networks side by side equal single ones | under a minute |

The `.stdout.txt` files hold the printed output. `runs/scores.jsonl` and `runs/lost.jsonl` hold the score of every network, settings and finals. `runs/losses.jsonl` holds the losses while listening. The networks themselves are too large to publish. `data-provenance.md` says how the settings were chosen and what else was tried.

One world as on the page (needs the card):

    python prepare.py FOLDER 101
    python study.py FOLDER listen P1:101 HP:101 rate=2e-3 steps=6000
    python study.py FOLDER tune exam=t steps=2000 L:101:100:2e-3 H:101:100:2e-3 P1:101:100:2e-3 HP:101:100:1e-3
    python study.py FOLDER score

These are the step sizes of the page. `results.stdout.txt` is the output of `report.py`, `settings.stdout.txt` that of `report.py settings`.
