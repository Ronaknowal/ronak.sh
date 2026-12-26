# Programs of the lesson "Prototypical Networks"

Python 3 with NumPy. PyTorch is needed for the untrained encoder, `clouds.py`, `proto_net.py` and one test. No download. Run everything from this folder.

| Program | What it does | Time on one processor thread |
|---|---|---|
| `wool.py` | the wool shop by hand | a second |
| `rules.py` | every rule of the lesson: averages, weights and bias, several averages, soft vote, pull, ridge | imported by the others |
| `spaces.py` | the six descriptions of a drawing, spread along the line, directions in use | imported |
| `words.py` | signs told in words, and two ways from words to a stand-in | imported |
| `runs.py` | every measurement; its first lines list the commands in order | four to five minutes for each tuning world, two to three for each final one |
| `clouds.py` | the two measures for trained encoders; needs those saved by `runs.py` of the lesson "Episodic Training" | seconds for each world |
| `proto_net.py` | trains a small Prototypical Network; a demonstration, its score is not on the page | a few minutes |
| `test_prototypes.py` | each rule against a slow or independent version | seconds |

In the programs one example is called a *card*. `PROTOTYPES_CACHE` names a folder in which `spaces.py` keeps the descriptions between runs (65 MB for each world).

`glyphs.py`, `rivals.py`, `exact.py`, `net.py`, `linear_map.py` and `reference.npz` are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them.
`settings.json` holds the chosen settings. `runs/` holds the counts of right answers, one file for each world, and `clouds.json`. Files ending in `.stdout.txt` are the printed output of our runs.
