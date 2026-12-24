# Multilingual lesson: programs

Run the programs from one folder with Python 3.12. Keep `news_twin.py` beside `known_words.py`.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `overlap.py` | counts the signs that English, Hindi and Chinese sentences share | `flores_tokenizer_sample.json` from the vocabulary lesson, as first argument | seconds |
| `shared_space.py` | the eight points of section 3: move, centre, turn | NumPy | seconds |
| `library_route.py` | the calls around a multilingual encoder, with a tiny random model | PyTorch, transformers | under a minute |
| `known_words.py --choose` | chooses all settings with texts of language A only; writes `settings.json` | NumPy, SciPy, scikit-learn, pandas with pyarrow, huggingface_hub; downloads AG News once | 3 minutes |
| `known_words.py --score` | every method on the test texts; writes `answers.npz` | the same, and `settings.json` | 7 minutes |
| `known_words.py --table` | prints all tables from `answers.npz` | NumPy, SciPy, scikit-learn, pandas, huggingface_hub | seconds |

`news_twin.py` reads the news texts, removes copies and builds the constructed language. The programs use one processor
thread and no graphics card. `--choose` held 1.1 GB at most; for `--score` memory was
not measured. The times are from a laptop processor that was busy with other work.

Versions used: Python 3.12, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2, PyTorch 2.6.0, transformers 5.5.4.

`settings.json`, `answers.npz` and `known_words-table.txt` are the files of the run shown in the lesson. The texts are
described in `data-provenance.md`.
