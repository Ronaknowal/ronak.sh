# About the data of the graph-generation lesson

## The toy molecules

The molecules in this lesson were made for it. They are not measured chemistry and not a
published dataset.

A toy molecule has 2 to 5 heavy atoms, each carbon, nitrogen or oxygen; bonds are single
or double; hydrogens are implicit, filling whatever valence the heavy-atom bonds leave
free. A molecule counts as valid when it is connected and no atom carries more bonds than
its valence (C 4, N 3, O 2). `toy_molecules.py` enumerates every valid molecule of that
description, keeps each one once in the canonical form of `graphgen_common.canonical_key`,
shuffles the list with seed 7 and splits it 80/20 into training and held-out molecules.

The enumeration is complete: nothing was sampled or filtered by hand. That is deliberate,
because QM9, the dataset most 3D molecule models are trained on, was also built by
enumerating molecules that satisfy a set of rules, which is why novelty is a difficult
metric on it.

What these molecules cannot show: real valence rules (charges, aromatic rings,
hypervalent sulfur and phosphorus), stereochemistry, whether a molecule is stable, whether
it could be made in a laboratory, and whether it would do anything useful. The validity
rule here is a teaching rule, not a chemistry toolkit. `rdkit_bridge.py` shows the same
metrics with RDKit, which applies real chemical rules; RDKit was not installed where these
programmes ran, so that file has no saved output.

## The graphs for the sequential model

`graphrnn_rings.py` trains on nine graphs made by NetworkX: rings of 6, 7, 8, 10, 11 and 12
nodes and ladders of 2 by 3, 2 by 4 and 2 by 6. The held-out graphs are a ring of 9 and a
ladder of 2 by 5. They carry no node or edge types; the point of that programme is shape
alone.

## The positions

`coordinates_edm.py` places the lesson's running molecule by hand in a plane, with bond
lengths rounded to the usual textbook values in ångström. The bond-length table it uses
for reading bonds back out of positions holds rounded single and double lengths for the
pairs of C, N and O. These are convenient round numbers for the lesson, not measurements,
and the molecule is drawn flat, which a real molecule of this shape is not. The noisy
copies move every atom by independent Gaussian noise with the stated standard deviation.

## Saved results

`graphrnn-samples.json`, `digress-samples.json`, `evaluation-results.json` and
`bond-rule-positions.json` are written by the programmes above, and the lesson's drawings
read them so that the page shows the same numbers the programmes printed. Rerunning a
programme with a changed seed or on another machine will give different samples; the
training runs fix their seeds, and the outputs shown in the lesson come from Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0 and NetworkX 3.3 on a CPU.
