# Programs for "Meta-Learning for Drug Discovery & Molecular Properties"

Everything here runs on a made-up world, the fly box. No molecule and no measurement of one is simulated.
Python 3.12 with NumPy; scikit-learn only for the small forest. One thread is enough.

| File | What it does |
| --- | --- |
| `flies.py` | The world (flies, bodies, waters, outings, four kinds of world), the fingerprint, the similarity, the score, the exact expected score of a shuffled list, and the two supports of an exam |
| `arms.py` | Every rule that ranks the untried flies, with the list of settings each one may choose from |
| `run_world.py` | Scores every rule on one world: settings chosen on the 30 choosing waters, the 30 exam waters scored once; writes one result file with full digits |
| `units.py` | Minutes and seconds on waters with nothing to learn, with the three checks of section 8 |
| `make_results.py` | Reads all result files and prints every table of the lesson, the paired intervals and the thirteen lines that were fixed before the final worlds |
| `page_data.py` | The example fly, one outing and six cliff pairs for the drawings and labs |
| `one_body.py` | Solution of practice 4 |
| `test_flies.py` | Tests of the world, the judge and the arms |
| `*.stdout.txt` | What the programs printed when the lesson was made |

## Run

```sh
python -B test_flies.py
python -B run_world.py 4601 --forest 1 --net parts,fp --steps 4000 --decay 1e-4 --out results
python -B run_world.py 4611 --mode unrelated --arms light --out results
python -B units.py 4601 --out results
python -B make_results.py results results.js
python -B one_body.py 0
```

`run_world.py 4601` with the forest and both networks takes under a minute. The saved result files of the lesson
(ten main worlds 4601 to 4610, unrelated waters 4611 to 4615, far cliffs 4616 to 4620, shared average only 4621 to 4625,
other sizes and fewer past waters on 4601 to 4605, units on 4601 to 4603) lie in the repository's teaching documents, in the folder named after the lesson id
`meta-learning-for-drug-discovery-molecular-properties`, under `raw/final/`.

## Words

Fly = molecule, body = scaffold, bead = attached group, water = target, outing = assay, strength = 1 minus log10 of the
minutes to the first bite. "With siblings": half of the 16 readings lie on the four bodies that hold the exam flies.
"Without siblings": none do. The score is average precision minus the share of working flies; a shuffled list of 24 flies
with 12 working is expected to score +0.06 on it, not 0.

For real molecules, fingerprints, scaffolds and similarity are computed by RDKit; the lesson shows that route as code
that was not run here.
