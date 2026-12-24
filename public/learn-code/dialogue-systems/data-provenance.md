# About the data

Nothing here comes from real callers.

- `written_dialogues.json`: 24 booking dialogues, 107 user turns, written by hand by the author of the lesson, with the change each turn makes. They include corrections, indirect answers and short replies such as "the second one".
- `simulator.py`: a program that draws a random booking and fills sentence templates. The tracker is trained on 250 of its dialogues and tested on 300 others.
- `facts.json`: 24 facts about four invented restaurants.

The same person wrote the dialogues, the simulator and the patterns in `rules.py`. The patterns were written after the dialogues, so their score on the written dialogues is flattering. The simulator was repaired after two early trackers had been scored on the written dialogues: it could try to confirm a booking with nothing in it, and some of its questions were not good English. The way words are counted was changed at the same time. The written dialogues did not change, but they are not a clean test set.

What the data can show: how errors behave inside a conversation, and that templates are easier than freer writing by the same person. What it cannot show: how real callers speak, how often they correct a system, the effect of speech, accents or other languages, or a score to expect in service.
