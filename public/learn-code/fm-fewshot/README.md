# The tool library: five ways to use a ready-made model

Everything on the lesson's page comes from these files. They need NumPy and
PyTorch on an ordinary processor, one thread, and nothing else. No data set and
no weights are downloaded: the tool library, its written record and the phrase
machine are all built here from nothing.

| File | What it holds |
| --- | --- |
| `tool_library.py` | the world: 24 tools, 24 faults, the three questions, the written record, and the phrase machine with its training loop |
| `doors.py` | the five doors and every rival: rules on the machine's own answers, straight lines on any description, nearest-note rules, the small added part and the whole machine |
| `prompt_door.py` | the prompt door: GPT-2 small reading examples in its input |
| `exact_facts.py` | the facts that need no machine: how many notes the world holds, what the trivial rule scores, and what every writable rule can reach; writes `runs/exact.json` |
| `run_finals.py` | trains the machines and runs everything the page prints about the phrase machine |
| `run_prompt_door.py` | the prompt door's scores: GPT-2 small on 100 judge notes |
| `side_checks.py` | forward passes on the saved machines: their own two answers, the rule door replayed on the finals' draws with equally near rules averaged, and the tossed answer page compared like with like. Written and run after the finals; nothing in the finals was chosen or changed on its results. |
| `make_results.py` | turns the saved runs into the data module the page reads |
| `runs/` | the saved machines and the saved scores, so every number can be recomputed without a new training run |

## Running it

```
python exact_facts.py              # a few seconds, NumPy only
python run_finals.py time          # trains one machine and reports its cost
python run_finals.py train 1       # a machine for world 1
python run_finals.py finals 1      # the doors on world 1, three questions
python run_finals.py wording 1     # does the answer move with words that mean nothing
python side_checks.py              # about twelve processor seconds, nothing trained
```

`run_finals.py train 1 rule 216 0.03` prints an answer page into the record
before training: the judge set's own notes with their answers. `tossed` prints
the same notes with their answers tossed, which can only be learned by heart.

## The prompt door and its weights

`prompt_door.py` reads **GPT-2 small** (124 million weights, released 2019). You
have to fetch those weights yourself; this folder does not contain them and
nothing here downloads anything. With them in place:

```
python -c "import prompt_door as P; tok, m = P.load(); print(P.note_text('jigsaw','sparking'))"
```

**A trap worth knowing.** A model keeps the states of the words it has read so
that a long prompt is not read again for every question. Those states are
changed in place as it reads on, so handing them straight to the next question
leaves the previous question in front of it. `score` copies them for every batch
and never reuses them, and `test_notes_kept_apart` checks it: one note scored
alone must give the same number as the same note scored last.

## What this can and cannot show

The world is invented, and so is the phrase machine; we know every line it has
read, which is what makes an answer page possible to print and to remove. It
shows how the five doors behave against each other at a given number of labels,
and what changes when the question moves away from the jobs the model already
does. It is not evidence about real tool libraries, and the sizes of the gaps do
not carry over to large models. The lesson's own section on published
comparisons gives what has been measured there.
