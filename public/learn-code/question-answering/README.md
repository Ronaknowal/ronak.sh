# Question answering: programs

Run the programs from this folder with Python 3.12. They import each other, so keep them together. `--work FOLDER` names the
folder for everything that is built or trained; keep it outside any folder you publish.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `archive.py` | the invented archive, its questions, and checks on them; writes `archive.json` | nothing | a second |
| `score_answers.py` | the answer contract, exact match and token F1 | nothing | a second |
| `span_decoding.py` | two ways to find the best span; reading a long text in windows | NumPy; the windows need a trained reader | seconds; a minute with a reader |
| `build_questions.py` | turns headlines into questions, removes look-alikes, prints counts | a local copy of AG News and `dslim/bert-base-NER` | 2 to 5 minutes |
| `train_reader.py` | trains one reader, with or without the question | PyTorch, transformers, `cross-encoder/ms-marco-MiniLM-L-6-v2` | 2 to 3 minutes on a small graphics card; about 20 minutes or more on a processor (64 of the 600 steps took 2 minutes) |
| `library_bridge.py` | the same reader through the transformers classes | a trained reader | a minute |
| `no_answer.py` | a cut-off for "no answer", chosen on development data | a trained reader | a minute |
| `open_domain.py` | BM25 search, then reading, and where the errors come from | a trained reader | a minute |
| `generate_and_check.py` | GPT-2 writes answers and three checks judge them | `gpt2` weights; the checks need a trained reader | minutes with `--generate` |
| `shortcuts.py` | compares the readers with rules that cannot read | all trained readers | a minute |
| `repairs.py` | two repairs for the readers, on the first archive and the headline test; with `--second`, on the second archive | the three full readers | about 5 minutes on a processor |
| `archive_two.py` | the second archive and its checks; writes `archive_two.json`. The plan for its one scoring is `second_test_plan.md` | nothing | a second |

Order: `build_questions.py`, then `train_reader.py --mode full --seed 0` (and seeds 1 and 2, and `--mode passage`), then the rest.
The programs use a graphics card if there is one. `--device cpu` forces the processor. `train_reader.py --minutes 8` pauses after
eight minutes, and the same command goes on from there.

Each `*.stdout.txt` file holds the output of one run. Training, `no_answer.py`, `shortcuts.py`, the windows and GPT-2's writing ran on
an RTX 2060; everything else, including the reading in `open_domain.py` (under 3 minutes) and the checks of GPT-2's answers, ran on the processor.
`repairs.py` ran on the processor too, for every number it prints. A new training run gives slightly different numbers. The data is described in `data-provenance.md`.
