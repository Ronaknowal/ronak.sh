# The geography graph: where the data come from

## Source

`geography-kg.json` was written by hand for this lesson. It is not a published dataset. It lists 18 countries, 10 in Europe and 8 in South America, with one capital and one more large city each, and the land borders between these 18 countries. Borders with countries outside the list (for example Germany and Denmark, or Brazil and Venezuela) are left out, so the graph is a small part of the real map.

Two capitals need a note. Bolivia's constitutional capital is Sucre, while La Paz is the seat of government; the file uses Sucre. The Netherlands' capital is Amsterdam, while the government sits in The Hague; the file uses Amsterdam. Switzerland's federal city Bern is listed as its capital.

## From the file to triples

`kg_common.py` turns the file into 56 entities (2 continents, 18 countries, 36 cities) and 186 triples over six relations:

| Relation | Triples | Rule |
| --- | --- | --- |
| capital_of (city → country) | 18 | one capital per country |
| has_capital (country → city) | 18 | the reverse of capital_of |
| city_in (city → country) | 36 | both cities of each country |
| part_of (country → continent) | 18 | |
| on_continent (city → continent) | 36 | city_in followed by part_of |
| borders (country → country) | 60 | each of the 30 borders in both directions |

## The splits

- **Borders only** (`border_split.py`): the 30 undirected borders are shuffled with NumPy's `default_rng(7)` and cut into 21 training, 3 validation and 6 test borders. Both directions of a border always stay together. The split is saved in `border-split.json`.
- **All triples** (`kg_common.split_triples`): the 186 triples are shuffled with `default_rng(3)`. A triple is held out only if both of its entities keep at least one training triple. The first 18 held-out triples are for validation and the next 28 for the test; 140 remain for training. Every entity therefore appears in training. The two directions of a border are separate facts here and may land in different splits; learning that borders is symmetric is part of the task.

## The runs

`kg_embeddings.py` trains TransE, RotatE and DistMult with the seeds 1, 2 and 3: 400 full-batch steps of Adam, learning rate 0.02, 16 numbers per entity (8 complex numbers for RotatE), 16 corrupted triples per true triple, margin 3 for TransE and RotatE and 0 for DistMult, and a small weight penalty for DistMult. These settings were fixed before the runs and not tuned.

`rgcn_encoder.py` trains DistMult the same way and an R-GCN encoder with a DistMult decoder: two layers, 16 numbers per row, 4 bases, 800 steps of Adam at learning rate 0.01. Its number of steps and the share of triples scored in each step (one half) were chosen among eight combinations (learning rate 0.01 or 0.03, 400 or 800 steps, a share of 0.3 or 0.5) by the mean validation MRR over the three seeds. The test triples were not used for this choice.

All results come from one run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU; repeating the run gave identical numbers. No run was repeated or left out to improve a result.

## Saved files

- `border-split.json`: the country names and the training, validation and test borders, as index pairs.
- `kg-embedding-results.json`: for each model and seed, the final loss, the validation MRR and the test results per relation (filtered MRR, raw MRR, Hits@1, Hits@3, Hits@10 and the number of queries).
- `test-query-scores.json`: the entity and relation names, the three splits as index triples, and, for the seed-1 model of each kind, the score of every entity for every test query (tail query first, then head query), rounded to six decimals.

The test set holds 28 triples, so 56 queries. Per-relation results rest on 4 to 14 queries and change noticeably with the seed.
