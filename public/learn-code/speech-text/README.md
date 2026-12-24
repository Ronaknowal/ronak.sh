# Speech recognition and text-to-speech: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another. No graphics card.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `by_hand.py` | the transducer grid, letters chosen alone, sounds stretched to frames | NumPy | seconds |
| `reading_rules.py` | one reading rule per kind of token | nothing | seconds |
| `count_words.py` | one output, three ways to rewrite, wrong words | jiwer 4.0.0, openai-whisper 20231117 (one file of it) | seconds |
| `nine_sounds.py` | generates the nine sounds and their mel frames | NumPy, SciPy | about a minute |
| `giveaways.py` | clues that need no listening | NumPy | a minute |
| `window_rule.py` | rules that were told the times; look-ahead and hold time | NumPy | a few minutes |
| `train_namers.py` | trains one small network: `times-one-way`, `order-one-way` or `order-whole` | PyTorch | see below |
| `look_closer.py` | why look-ahead did not help the rule (written after its scores were seen) | NumPy | a minute |
| `waits_by_hold.py` | look-ahead at every hold time, errors on t and k, a lower score for quiet (written after the scores were seen; run it after `score_namers.py`) | NumPy | a minute |
| `score_namers.py` | errors and waits of the networks | PyTorch | a few minutes |
| `lengths.py` | where does each sound start, if the order is known? | PyTorch | a minute |
| `starts_by_kind.py` | the means of `lengths.py`, split into t and k and the other seven (written after its scores were seen) | NumPy | seconds |
| `where_ctc_writes.py` | when CTC begins to write a name (written after the scores of `lengths.py` were seen) | PyTorch | a minute |
| `equal_words.py` | words of equal sound, chosen by neighbours | PyTorch, transformers, pandas, GPT-2 and AG News in the local cache | minutes |
| `written_signs.py` | do written signs explain the lead of GPT-2? (from the saved answers, written after they were seen) | what `equal_words.py` needs, without running GPT-2 | seconds |

Order for the networks: `window_rule.py` first, because it saves the scaling of the bands. Then, for each of the three names,

    python train_namers.py NAME --seed 11 --rate .002
    python train_namers.py NAME --seed 11 --rate .005

and the better rate again with `--seed 12` and `--seed 13`. Then `score_namers.py` and `lengths.py`. Sounds and weights go to the
folder named by the variable `SPEECH_TEXT_CACHE` (default: a folder `speech-text` among your temporary files). They are not shipped; they can be made again.
Training and scoring use 1 processor thread, GPT-2 uses 2. Another number can change the last digits.

The window rule chose the smallest of its five ridge strengths, 1e-5, for four of the five look-aheads. A smaller one, which was not tried, might help it a little.

Each `*.stdout.txt` file holds the complete output of one run. The `.csv` files hold every single answer, so that each table can be
recomputed without a new run. `equal_words.csv` holds file, row and word number, never the news text.

`nine_sounds.py` and all results on it are about artificial sounds. Nothing in them can be carried over to real speech.
