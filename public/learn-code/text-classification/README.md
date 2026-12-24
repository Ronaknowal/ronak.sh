# Text classification and named entities: programs

Keep all files in one folder and run them there with Python 3.12. The programs import each other.
`news.py` also needs the folder `../text-preprocessing/` next to this one.

| File | What it does | Needs |
| --- | --- | --- |
| `spans.py` | spans, BIO tags, reading broken tags, scores | plain Python |
| `score_spans.py` | the examples of the lesson by hand, checks against brute force | plain Python |
| `sentences.py` | the marking guide and 52 marked sentences | plain Python |
| `simple_rules.py` | how much rules that understand nothing find in these sentences | plain Python |
| `two_heads.py` | words, pieces, labels and the two heads | PyTorch, transformers |
| `tag_sentences.py` | a published name tagger on the 52 sentences | PyTorch, transformers |
| `broken_tags.py` | the same tagger on 2,000 news texts, three readings | the news texts |
| `baseline.py` | naive Bayes and a linear classifier on news topics | scikit-learn, the news texts |
| `one_encoder.py` | the six classifiers of `baseline.py`, a frozen encoder and a fine-tuned encoder with 200 and 800 labels | PyTorch, the news texts |
| `token_head.py` | part-of-speech labels with a frozen and a fine-tuned encoder | PyTorch |
| `label_wording.py` | sorting news without training, with different wordings | PyTorch, the news texts |

`news.py` and `tagger.py` are helpers. Set the environment variable `CLASSIFY_WORK` to a folder for results.
`spans.py` can be used by itself in other projects.

Each `*.stdout.txt` file is the complete output of one run. `one_encoder.py` has two: the choice of settings and the report.
The runs with an encoder used a laptop graphics card (NVIDIA RTX 2060). `one_encoder.py` and `token_head.py` take `--short`.
That only tests that the program runs: with one pass, fine-tuned tags are right for 60.5% of the words, which is no result.
`one_encoder.py simple` needs no graphics card. The data are described in `data-provenance.md`.
