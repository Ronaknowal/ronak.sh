# The splice-junction data and how it was prepared

## Where it comes from

The data is [dataset 69 at the UCI Machine Learning Repository](https://archive.ics.uci.edu/dataset/69/molecular%2Bbiology%2Bsplice%2Bjunction%2Bgene%2Bsequences), downloaded on 13 September 2026. Geoffrey Towell, Michiel Noordewier and Jude Shavlik donated it. Its records come from primate genes in GenBank 64.1. The license is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), so keep this credit if you share the data. These are old public DNA windows, not new patient records.

The files came from the archive `https://archive.ics.uci.edu/static/public/69/molecular+biology+splice+junction+gene+sequences.zip`, whose SHA-256 was `3e7ce5dcbeec8c221f57dda495611b9d6ec9525551f445419f5c74cc38067e4e`. Only two of its files were kept. `splice.data` and `splice.names` are exact copies of the originals:

| File | SHA-256 |
| --- | --- |
| splice.data | ebbae10c85d3c285e2a2489a37e42bc2ee8d91d15005e391a9962fa3389a114f |
| splice.names | dd67d612a9c57a1230fbeed1e6e0a2130559f419b01765799627236bc7f6fff1 |

## What a row contains

Each of the 3,190 rows has a class, a name and 60 characters. Indices 0 to 29 are positions −30 to −1, and indices 30 to 59 are positions +1 to +30. There is no position 0.

- **EI** (767 rows): the centre is a boundary from exon to intron.
- **IE** (768 rows): the centre is a boundary from intron to exon.
- **N** (1,655 rows): neither.

Besides A, C, G and T, 60 characters mark an uncertain base: D means A, G or T; N means any base; R means A or G; S means C or G. They stay separate input symbols. The input symbol N is not the class N.

The original notes swap the words “donor” and “acceptor” in one place. This lesson uses only the directions EI and IE.

## How the rows were split

1. Rows with the same 60 characters were grouped. There are 3,005 different sequences.
2. One sequence appears with two different classes (source rows 1022 and 1969). Both rows were removed.
3. The first row of every other sequence was kept, which leaves 3,004 rows: 679 EI, 672 IE and 1,653 N.
4. Rows whose names share the same source record were joined into groups. Sources that share a sequence were joined too.
5. Whole groups were assigned to one role with scikit-learn’s `GroupShuffleSplit`. The first split used `test_size=.30, random_state=1991`. The second halved the remainder with `random_state=1992`.

| Role | Rows | Groups | EI | IE | N |
| --- | --- | --- | --- | --- | --- |
| Fit | 2,128 | 1,008 | 488 | 488 | 1,152 |
| Validation | 460 | 216 | 106 | 101 | 253 |
| Assessment | 416 | 216 | 85 | 83 | 248 |

No group appears in two roles. Every model uses this same split and the same symbol encoding. The row names and source identifiers are not input features. Related genes can still appear under different names, so this split does not show how a model works on a new gene family.

## How the models were trained

`splice_models.py` trains four models on the same split: a positional linear model (seed 29), a gated model (seeds 29 and 71) and an ungated model (seed 29). Each runs for 80 epochs with Adam, a learning rate of 0.003, batches of 128 and gradients clipped to norm 1. The epoch with the lowest validation loss is kept. The assessment rows played no part in that choice.

The linear model has 1,443 parameters and each sequence model has 6,771. The ungated model replaces q and k by 1, so some of its parameters have no effect.

The run used Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 (CPU), scikit-learn 1.9.1 and SciPy 1.18.1, with two CPU threads.

## Files you can use

- `splice-results.json`: the split, all validation losses, the chosen epochs and the errors. For the two gated models it also stores two checks on the assessment rows made after training: the same weights with the long filters cut to lags 0 to 4 (`lag_0_to_4`), and with q and k replaced by 1 (`gates_off`). These are diagnostics of the trained weights, not separately retrained models, and they played no part in choosing a model.
- `splice-fits.npz`: the weights and scores of the four models.
- `inspect_saved_models.py`: reloads the models, replaces two symbols in each validation window and checks that later symbols never change earlier outputs.

Windows edited in the lesson have no measured class. The class recorded for a row belongs only to the window as it was observed.
