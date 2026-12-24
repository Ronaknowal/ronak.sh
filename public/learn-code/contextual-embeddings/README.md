# Contextual embeddings: programs

Run every program from this folder with Python 3.12. The programs import each other, so keep them together.

| File | What it does | Needs |
| --- | --- | --- |
| `layer_mix.py` | ELMo's learned mix of layers, by hand and trained on a made-up task | PyTorch |
| `read_vectors.py` | takes one word's vector out of BERT; measures three common mistakes | BERT |
| `sense_test.py` | places 128 sentences with a sense, beside a rule that sees nearby words only, with four reaches; the same with each text cut off after the word; 12 pairs with the same beginning | BERT, GPT-2 |
| `crowding.py` | background cosines, large coordinates, standardising; `--toy` runs the four small vectors only | BERT, GPT-2 |
| `probe.py` | reads parts of speech from every entry, with control tasks | BERT |

`senses.txt` holds one sentence per line: word, sense, `p` (plain) or `c` (crossed), text.
`same_start.txt` holds pairs: word, sense of the first ending, sense of the second, beginning, first ending, second ending.
The programs write `sense-results.json`, `crowding-results.json` and `probe-results.json`.

Packages used: NumPy 2.4, PyTorch 2.6, transformers 5. Models: `bert-base-uncased` and `gpt2` from the Hugging Face Hub.
Every program uses a graphics card if there is one and prints which device it used. To force the processor, set `DEVICE=cpu`.
Numbers can differ in the last digit from one device to another.

`crowding.py` reads `../masked-language-modeling/alice_excerpt.txt`. `probe.py` reads `../../learn-assets/crf/ewt-sequences.json`.
Each `*.stdout.txt` file holds the complete output of one run. The texts are described in `data-provenance.md`.
