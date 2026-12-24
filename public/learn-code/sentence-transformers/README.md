# Sentence transformers: programs

Run the programs from this folder with Python 3.12. They import each other, so keep them together. `--work FOLDER` names the
folder for everything that is built or trained; keep it outside any folder you publish.

| File | What it does | Needs |
| --- | --- | --- |
| `by_hand.py` | the small calculations of the lesson, and the gradient cache on a tiny network | PyTorch, transformers |
| `build_pairs.py` | questions and passages from the docstrings of installed packages; prints counts | the ten packages named in `data-provenance.md` |
| `mine_negatives.py` | wrong answers from BM25, without known right ones; `--check-teacher` tests a cross-encoder | the pairs; sentence-transformers for the check |
| `train_encoder.py` | one training of 300 steps, stage one or two; `--check` compares our loss with the sentence-transformers library | PyTorch, transformers |
| `evaluate.py` | chooses settings on validation, scores the test once, and shows what changes a score | all runs |
| `top_two.py` | which pairs of passages can come out on top, and a small "who likes what" test | NumPy; sentence-transformers for the last part |

Order:

1. `build_pairs.py --work W`, `mine_negatives.py --work W`
2. `train_encoder.py --work W --stage one --seed S` for seeds 0, 1 and 2, and `--stage none` once
3. `train_encoder.py --work W --stage two --arm A --rate R --seed 0` for the arms random, bm25 and mined and the rates 2e-5 and 5e-5
4. `evaluate.py --work W --choose`, then the chosen rate of each arm with seeds 1 and 2
5. `evaluate.py --work W --test`, and `--change`

Training uses a graphics card if there is one; `--device cpu` forces the processor. To try the program quickly, add
`--rows 150 --steps 2`. A stopped run goes on from its last saved step when the same command is given again.

`evaluate.py --test` writes `test_ranks.csv` into the work folder. It holds the rank of the right passage for every test question and every method, without any package text.

The `*.stdout.txt` files hold the output of one run each. Messages from the model loader are left out. The 15 trainings ran on an RTX 2060
with 6 GB (peak 2.6 GB), four to nine minutes each; everything else ran on the processor. A new run gives slightly different
numbers. The data is described in `data-provenance.md`.

The library check (`train_encoder.py --check`) printed: our loss 1.556374, library loss 1.556375, largest gradient difference 2.7e-06.
