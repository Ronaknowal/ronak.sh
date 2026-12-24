# Programs of the lesson "Information Extraction & Knowledge Graphs"

Python 3.11 or newer. Only `audit.py` needs NumPy; everything else uses the standard library. Put all files in one folder. No network, no training.

| File | What it does | Time |
|---|---|---|
| `one_day.py` | one job, two reports of its start, five days | under 1 s |
| `build_graph.py` | reads claims and date phrases, stores them in SQLite, computes the facts; `relink`, `remove_text` and `rebuild` undo a mistake | under 1 s |
| `query_graph.py` | a question in two steps, with its texts | under 1 s |
| `builds.py` | the six ways to build a graph, used by the programs below | |
| `ask.py` | the 32 questions; `python ask.py faults` follows single mistakes | 1 s |
| `one_link.py` | gives one text at a time to the namesake and counts changed answers, for every day. The first version asked only on the first day of each month and showed no damage for d3, d4 and d7 | about 50 s |
| `audit.py` | one hour of reading, drawn 5,000 times for each of ten graphs | about 10 s |
| `which_value.py` | which report to believe, in six drawn worlds | about 40 s |
| `copies.py` | counts copies once or like other texts, in one drawn world | a few seconds |
| `choose_window.py` | the window used by "most reported near the day" | a few seconds |
| `test_graph.py` | checks of the rules | a few seconds |

Data: `texts.jsonl` (30 texts), `claims.jsonl` (53 claims read from them), `schema.json`, `phrases.json` (phrases, ranges and rules), `timeline.json` (what "really" happened in the invented world), `questions.jsonl`, `key.jsonl` (settled key), `everyday.jsonl` (other fair answers to q09, q22 and q31, added after the scoring), `key.writer.jsonl` and `answers.reader.jsonl` (before settling), `answers.json` (written by `ask.py`), `which_value.output.txt` (output of `which_value.py`).

In the page the six ways are called: newest = `newest`; newest up to the day = `up_to_day`; most reported = `most`; most reported near = `near` (240 days); ranges, nearest text = `ranges_near`; ranges, may dispute = `ranges`.
