# Dialogue systems: programs

Every program runs on an ordinary processor. Run them from this folder.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `worked_booking.py` | follows one booking and computes the three scores | Python | under 1 s |
| `tracker.py` | trains small state trackers on simulated dialogues and scores them on simulated and written ones | NumPy, scikit-learn | about 25 s |
| `confirm_policy.py` | finds the cheapest move for each belief and tries policies on different users | Python | a few seconds |
| `follow_up_search.py` | searches 24 facts with a follow-up question written in different ways | sentence-transformers and the model `all-MiniLM-L6-v2` | under a minute once the model is loaded |
| `checked_update.py` | checks a proposed state update before using it | Python | under 1 s |

Shared parts: `booking.py` holds the slots, the update rule and the scores; `simulator.py` is the simulated caller; `rules.py` is the tracker made of patterns.

The files ending in `.stdout.txt` are what the programs printed with Python 3.12, scikit-learn and sentence-transformers on Windows. Other versions may change the last digits.

Where the dialogues and facts come from: see `data-provenance.md`.
