# Programs for one small model that reads and writes words, flag boards and horn calls

Python 3.12, NumPy 2.4 and PyTorch 2.6 on the processor made the outputs shown in the lesson. No data and no downloads are needed. Keep all files in one folder. Everything about the harbour is invented; these are no real sea signals.

| Program | What it does | Time |
|---|---|---|
| `harbour.py` | writes and reads the three forms of a notice, splits the notices, and checks both on 1,920 rounds | seconds |
| `mix.py` | shares of examples, codes and loss | under a second |
| `what_comes_next.py` | which mark is chosen, strays, and the allowed list by hand and with the Transformers library, if it is installed | seconds |
| `who_reads_whom.py` | the reading rule around a picture block, tested with PyTorch's attention | seconds |
| `any_to_any.py` | one training and its answers: `python -B any_to_any.py direct 0 answers` | 7 to 10 minutes on our computer |
| `read_answers.py` | rules without a network, and all tables from the saved answers | seconds |

`plan.json` holds the settings and seeds. They were fixed before the first training; the number of threads comes from a short timing run: 1, 2 and 4 threads were timed twice each, and the setting with the fastest single time was taken, although the two times of a setting differed by up to 40%. It changes only the speed and the last digits. Its hash is written into every saved answer file.

`answers/` holds one `.npz` for each of the six trainings: for every test question the four details read from the answer (-1: not readable), the counts of codes of a wrong kind, the mean shares at the marks, and ten answers with the shares of all 40 codes at every place. So every table can be computed again without a new training. The weights are not included.

PyTorch may give slightly different numbers on another machine or with another number of threads.
