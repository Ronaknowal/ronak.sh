# Machine translation: programs

Keep the files in one folder: they import each other. Python 3.12, NumPy, scikit-learn; `translate.py` and `low_resource.py`
also need PyTorch 2.6 and sentencepiece; `metrics.py --minilm` needs sentence-transformers and a cached
`all-MiniLM-L6-v2`.

| File | What it does | Without Blender | With `--blender FOLDER` |
| --- | --- | --- | --- |
| `prepare_data.py` | checks sentence pairs, groups near copies, splits them | runs on `sample-pairs.tsv` | also checks four languages |
| `align.py` | Model 1: which word goes with which | runs on `sample-pairs.tsv` | also learns from 20,355 pairs |
| `metrics.py` | BLEU, chrF, paired bootstrap | runs fully | not used |
| `translate.py` | trains a Spanish-English translator, beam search | explains and stops | trains, then scores |
| `low_resource.py` | few Catalan pairs, four training sets: four trials and three runs each | explains and stops | `--floors`, one training per call, then `--report` |
| `context.py` | messages that need more than one translation | explains and stops | counts them |
| `library_routes.py` | the same steps with maintained packages | **not run** for the lesson | not used |

`FOLDER` is where your own copy of Blender is installed, for example
`"C:/Program Files/Blender Foundation/Blender 4.5"`. The lesson used version 4.5.

The two training programs use a graphics card if PyTorch finds one, and the processor otherwise.
`--minutes 9` pauses a run; the same command continues it.

`metrics.py` counts every order of character runs from 1 to 6. sacreBLEU leaves out orders that a very short
text cannot contain, so scores of texts under six letters can differ.

The `results-*.txt` files hold complete outputs. `data-provenance.md` says where the texts come from.
