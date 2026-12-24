# Programs of the Document AI lesson

Python 3.11 or later with Pillow, matplotlib (for its fonts) and torch (only for `tagger.py`). Run them in this order in one folder.

| File | Does | Time |
| --- | --- | --- |
| `invoices.py` | draws the lesson's invoice: `invoice.png`, `invoice.json`; other programs use its generator | seconds |
| `rule.py` | finds the fields with label words and distances | seconds |
| `score.py` | five outcomes, F1, row pairing | seconds |
| `embed.py` | scaled box, sum of six vectors, distances | seconds |
| `together.py` | chooses subtotal, tax and total together | seconds |
| `tagger.py` | first run: trains one input with one seed on 20 layouts, 800 steps, for example `python tagger.py boxes 0` | 2 to 5 minutes on 2 processor threads |
| `many_layouts.py` | second run: 200 layouts, 1,800 steps, for example `python many_layouts.py distances 0`; needs `tagger.py` and `invoices.py` beside it | 4 to 10 minutes on 2 processor threads |

`*.stdout.txt` holds our output. `results.json` (first run) and `results-many-layouts.json` (both runs on the second test) hold, for each test invoice, its layout, the true record and every
method's answers for the six fields, so that the field scores of the lesson can be recomputed. The order of the fields is given in the file; "label above/below/right" says
where the value stands. The trained weights, the line-item answers and the scanned words are not included.

The settings, measures and possible conclusions of each run were fixed, with a hash of every program, before anything was scored on its test layouts.
In the first run two things were changed before that point: the rule got "own values" after a first plan had been written, when the rule had been tried
on earlier layouts (field F1 about .99 on new combinations and .72 on new pieces), and the training was cut from 1,500 to 800 steps after timing.

Three parts of the first run came after its scores had been seen, and the lesson says so: hiding the label words, sending records of the rule to a
person, and counting how often a sum that holds goes with three right amounts. The split by side of the label and the table of empty fields use
measures that were planned.

The second run was made because a reviewer had found the first one too short. It keeps the network, the validation layouts and the rule for keeping
weights (lowest validation loss, looked at every 100 steps). Kept steps, seeds 0, 1, 2: first run words 700, 700, 300, boxes 400, 200, 200, distances
300, 200, 200; second run words 1800, 1800, 1700, boxes 1500, 800, 1700, distances 1700, 1500, 1300. Layouts and steps changed together, so the two
effects are not separated.

Two repairs were made to the generator after clue checks and before any rule or model was scored; see `data-provenance.md`.
