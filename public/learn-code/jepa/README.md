# Joint Embedding Predictive Architectures (JEPA): programs

You need Python 3.10 or later with NumPy; the networks also need PyTorch. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Put all files in one folder and run them there. Nothing is downloaded. The networks are our own small ones; none of them is I-JEPA.

| File | What it does | Time |
|---|---|---|
| `under_the_cat.py` | The hand case: best answers, the cost that remains, the energy table | seconds |
| `quilts.py` | Draws the quilts and the uncut cloth; the frequency rule | seconds |
| `holes.py` | Chooses targets and visible patches; counts targets whose piece shows nothing | seconds |
| `jepa.py` | Encoder, predictor, target network and one training step, written to be read | seconds |
| `context_share.py` | How much of a picture the released I-JEPA sampler shows (our rewriting of its rules) | a minute |
| `study.py` | The measured trainings, many networks side by side. Needs a graphics card. `python study.py --list` shows the plan | 2 to 8 minutes for each group |
| `score.py` | Names the cloth from saved features with 2 and with 10 labels; also pixels and the frequency rules | 2 seconds for each network and step |
| `report.py` | Search, every table and every interval from `runs/results.json` | seconds |
| `ssl_eval.py`, `test_ssl_eval.py` | The measuring program, copied unchanged from SSL Augmentations, Invariance & Representation Evaluation | |
| `test_jepa.py` | Tests: hidden patches cannot reach the encoder, the networks side by side take the same steps as the readable one, the measurements are right on made-up data | one minute |

The `.stdout.txt` files hold the printed output. The losses in `jepa.stdout.txt` can differ in the last digit on another machine. `runs/results.json` has the scores, losses and measurements of every network at every reading; the networks themselves are not published. `chosen.json` holds what the search chose. `data-provenance.md` says which seeds were used for what.

The whole study again:

    python study.py waves search-blocks search-scattered --out my_runs
    python score.py my_runs
    python score.py my_runs rivals
    python report.py --collect my_runs
    python report.py --choose
    python study.py quilts-1 quilts-2 quilts-3 cloth guards --out my_runs
    python score.py my_runs
    python report.py --collect my_runs
    python report.py
