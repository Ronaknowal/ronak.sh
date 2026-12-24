# Entity linking programmes

Python 3.10 or later. The first two need nothing else except SciPy.

| Programme | What it does | Needs |
|---|---|---|
| `archive.py` | Reads entries and documents, makes the lists, prints what the documents hold | – |
| `cluster_scores.py` | MUC, B-cubed and CEAF, with tests | SciPy |
| `linking.py` | Scores, weights and cut-offs; the rule that groups names | – |
| `find_names.py` | Finds names, writes `found_names.json` | PyTorch, Transformers |
| `score_pairs.py` | Compares names with entries, writes `text_scores.json` | PyTorch, Transformers |
| `choose_entry.py dev` or `test` | Four ways to choose an entry | the two JSON files |
| `link_document.py dev` or `test` | The whole chain, and the runs with right answers put in | the two JSON files |
| `compare_ways.py first` | First test: every way on the sentence and on the whole report, beside a rule that reads no text | `text_scores.json` |
| `compare_ways.py practice` or `second` | The same for the second test, with settings chosen again on all practice texts | the files of scores |
| `score_second.py` | Compares the names of the second test with entries, writes `practice_2.scores.json` and `test_2.scores.json` if they are missing | PyTorch, Transformers |
| `age_words.py` | How far a word for youth or age gives away “no entry” in the second test | – |
| `simple_rules.py` | More rules that need no model, beside the best way of the second test. Written after that test had been scored | the answers of `compare_ways.py second` |
| `with_libraries.py` | The same route with ready-made parts | Transformers, Sentence Transformers |

All files of scores are included, so you can start with `choose_entry.py` and need no model. The models are `dslim/bert-base-NER`, `sentence-transformers/all-MiniLM-L6-v2` and `cross-encoder/ms-marco-MiniLM-L-6-v2`. Everything runs on a processor.

Choose settings with `dev`. Use `test` and `second` once, when nothing is left to choose.
