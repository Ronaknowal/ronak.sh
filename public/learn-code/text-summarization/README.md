# Text summarization: programs

Run every program from one folder with Python 3.12. The programs import each other, so keep them together.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `notice.py` | the texts, the stop words and the word splitter; imported by the others | nothing | |
| `textrank_mmr.py` | sentence links, voting rounds, settled scores, choosing without repeats | NumPy | a second |
| `rouge_from_scratch.py` | ROUGE-1, ROUGE-2 and ROUGE-L, the best pair of sentences | nothing | a second |
| `pointer_step.py` | one output step of a pointer model with numbers set by hand, and the overlap penalty | nothing | a second |
| `news_counts.py` | where title words fall, which headline words a vocabulary lacks, what ROUGE-1 misses | `news_pairs.py`, scikit-learn, pandas with pyarrow, huggingface_hub | half a minute |
| `claim_checks.py` | 36 claims, a name-and-number check and a cosine | sentence-transformers and the `all-MiniLM-L6-v2` weights | under a minute |
| `gpt2_tldr.py` | GPT-2 continues the notice after "TL;DR:" | transformers, PyTorch and the `gpt2` weights | under a minute |
| `library_route.py` | a trained BART model and the rouge-score package; **not run** for the lesson | transformers, rouge-score and the `facebook/bart-large-cnn` weights | |

`news_counts.py` expects 20 Newsgroups in the scikit-learn data folder. Call `fetch_20newsgroups()` once to fetch it.
Times are from a laptop processor that was busy with other work.

Each `*.stdout.txt` file holds the complete output of one run. The texts are described in `data-provenance.md`.
