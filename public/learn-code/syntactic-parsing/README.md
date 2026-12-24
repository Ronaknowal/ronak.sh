# Programs for "Syntactic Parsing & Coreference Resolution"

Download the whole folder, because the files import each other. Python 3.10 or later.

| File | Needs | What it does |
| --- | --- | --- |
| `cky.py` | nothing | fills the chart, prints both trees, counts parses for longer sentences |
| `arc_standard.py` | nothing | prints the twelve actions for each reading; tries every tree of up to five words |
| `best_tree.py` | nothing | finds the best tree, also when the best arrows form a loop; compares with trying every tree |
| `sentences.py` | nothing | writes the sentences and tests simple clues on them |
| `stories.py` | nothing | writes the stories and checks that every pronoun has one answer |
| `train_parsers.py 0 1 2` | PyTorch | trains two parsers; the numbers are random seeds |
| `coref.py 0 1 2` | PyTorch, transformers, `bert-base-uncased` already on the machine | trains two coreference models |
| `trees.py` | nothing | checks trees and computes UAS and LAS; used by the others |

The first five finish within seconds. The two training programs use a graphics card if PyTorch finds one, and the processor otherwise. One run of a model took between 12 seconds and two minutes on an RTX 2060. On a processor expect a few seconds for each pass through the training sentences, so several minutes for all runs together. Their results can differ a little from the ones in the lesson.

`hand_written.txt` holds 24 sentences with their trees. `data-provenance.md` says where all the text comes from and what it cannot show.
