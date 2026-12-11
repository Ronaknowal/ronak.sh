# Guardrails: runnable programmes

Python 3.12. Put all files in one folder and run each programme from that folder,
for example `python tool_gate.py`. Each `*.stdout.txt` file is the output of a run
with Python 3.12.8 on a Windows laptop CPU. Times printed by `injection_classifier.py`
and `pii_eval.py` change from run to run and from machine to machine; every other
number is the same on every run. On Windows, set `PYTHONUTF8=1` before running
`injection_data.py` and `injection_classifier.py`, which read and write non-ASCII text.

| File | What it shows | Needs |
| --- | --- | --- |
| `guard_text.py` | Text normalisation (NFKC, invisible characters, look-alike letters, base64) and the signature list; imported by the others | standard library |
| `injection_data.py` | Builds the labelled injection set from templates, split by template; writes `injection_set.json` | standard library |
| `normalise_demo.py` | One attack in four encodings, checked by the signatures before and after normalisation | standard library |
| `injection_classifier.py` | Hashed n-gram features and logistic regression from scratch; per-category recall, a threshold sweep and timing; writes `injection_scores.json` | NumPy (2.4.4 used) |
| `sklearn_bridge.py` | The same model with scikit-learn, then TF-IDF character n-grams and a threshold from the precision-recall curve | scikit-learn (1.7.2 used), NumPy |
| `pii_regex.py` | Regular expressions for e-mail, phone, card (with the Luhn checksum) and US SSN; imported by the others | standard library |
| `pii_eval.py` | The rules against a named-entity model on `pii_set.txt`; writes `pii_spans.json` | transformers (5.5.4 used), torch (2.6.0 used) and the dslim/bert-base-NER weights, about 430 MB, downloaded on first use unless cached |
| `streaming_guard.py` | Checking a streamed answer in chunks: chunk size, carried-over context and release order | standard library |
| `tool_gate.py` | Allow-list, argument checks and a session flow monitor on three tool-call traces | standard library |

`injection_set.json`, `injection_scores.json` and `pii_spans.json` are included, so the
programmes after `injection_data.py` can be run in any order. `data-provenance.md`
describes the labelled sets and the model weights.
