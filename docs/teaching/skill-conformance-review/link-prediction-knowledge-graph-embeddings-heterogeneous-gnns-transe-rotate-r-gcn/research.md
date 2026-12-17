# Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs: research record and claim ledger

Author record for revision 1 (new lesson, full mode), 17 December 2026. Sources were read on
that date. "Run" means checked by executing code here: Python 3.12.8, NumPy 2.4.4, PyTorch
2.6.0 (CPU), Windows. PyTorch Geometric is not installed on this machine; nothing was
installed or downloaded. Paper PDFs fetched for reading were parsed to text in the session
scratch folder only; no data or weights were downloaded.

## Scope and ownership

Blueprint: `generativeGraphBlueprints` in `src/learn/data/curriculum/generative-graph-expansion.js`
(summary, three outcomes, six-step sequence, visual, practice, misconceptions, sources,
specialist depth, review focus). Every blueprint item is covered; departures are listed at
the end.

This lesson owns: link prediction as a task (single relation and multi-relational), leakage-free
edge splits (undirected edges kept together, features computed after the split, message edges
versus supervision edges), negative sampling and false negatives, ranking evaluation (raw versus
filtered, MRR, Hits@K, head and tail queries, tie handling), TransE, RotatE, DistMult as the
R-GCN decoder, relation patterns (symmetric, inverse, composition, many-to-one) checked with
concrete vectors, training with corrupted triples and the logistic margin loss, self-adversarial
weights (deeper), R-GCN (relation-specific weights, inverse types, self-loop, normalisation,
basis decomposition, encoder/decoder), transductive versus inductive settings, benchmark
leakage (FB15k inverse pairs), and the PyG library route.

Linked, not duplicated:

- `message-passing-graph-convolutions-gcn-gat-graphsage` (published prerequisite): GCN layer,
  neighbour averaging, the split section `#5-the-data-split-is-part-of-the-graph-model`.
- `hybrid-search-dense-sparse-reranking` (published): MRR/recall@k on documents, section 5.
  The blueprint prerequisite `retrieval-metrics-recall-k-mrr-ndcg` is still planned, so MRR and
  Hits@K are defined locally in section 3 and the published hybrid-search section is linked.
- `information-extraction-knowledge-graphs` (planned prerequisite): building a knowledge graph
  from text. Not needed here; triples, entities and relations are taught from zero in section 1.
- `recommender-systems-collaborative-filtering-matrix-factorization` (published, classical-ml):
  dot-product scoring of user–item links, linked in section 8.
- `temporal-dynamic-graph-networks-tgn-tgat` (next in module, planned): time-respecting splits.

Canonical treatments consulted for coverage:

1. W. L. Hamilton, *Graph Representation Learning*, chapter 4 "Multi-Relational Data and
   Knowledge Graphs" (free draft, updated September 2020), read as text: sections 4.1–4.3, the
   cross-entropy with negative sampling loss (4.7), "A note on negative sampling" (uniform
   sampling creates false negatives; type-constrained and adversarial negatives; sample both head
   and tail), max-margin loss (4.8), Table 4.1 decoders, section 4.3.1 relation patterns
   (symmetry, anti-symmetry, inversion, compositionality, Table 4.2). Ideas adopted: false
   negatives, type-aware negatives, corrupt both head and tail, pattern framing.
2. Stanford CS224W (schedule viewed for Fall 2026): lectures "Heterogenous graphs" (RGCN reading)
   and "Knowledge graphs" (TransE, ComplEx, RotatE readings); a later lecture lists inductive
   link prediction. Used for coverage comparison only (lecture slides not read).
3. The original papers below.

Headline facts of the canonical treatments and their disposition: filtered vs raw ranking (core,
section 3); relation patterns and which decoder expresses which (core, sections 4–5); DistMult
symmetric-only (core, section 5); negative sampling and false negatives (core, section 2 and 6);
ComplEx (omitted: one more decoder adds little beyond RotatE for the patterns taught; mentioned
nowhere; CS224W and Hamilton cover it); RESCAL (omitted, same reason); hinge vs logistic loss
(core, section 6); 1-N scoring and ConvE (omitted, specialist engineering).

## Concept notes (seven questions, condensed)

- **Edge split / leakage.** Problem: a predictor evaluated on edges it can read. Mechanism:
  hide edges, compute every input from training edges. Why: test edges are the targets. Failure:
  features from the full graph (degree), message passing over test edges (walk term), directions
  split apart. Alternatives: disjoint message/supervision edges (PyG `disjoint_train_ratio`), SEAL
  removes the target link. Practice: PyG RandomLinkSplit keeps reverse edges together with
  `is_undirected=True`. Checked by running `border_split.py`.
- **Filtered ranking.** Problem: other true answers ranked above the target are counted as errors.
  Mechanism: remove them before counting. From TransE paper section 4.2. Failure: comparing raw
  with filtered numbers; ties placed optimistically (Sun et al. 2020). Implementation difference:
  PyG `KGEModel.test()` is raw and tail-only.
- **TransE.** h + r ≈ t, distance score, margin loss, unit-norm entities (paper section 2). Works
  for hierarchies and 1-to-1; fails for symmetric (forces r = 0) and many-to-one exactly.
- **RotatE.** t ≈ h ∘ r with |r_i| = 1; symmetric (r_i = ±1), inverse (conjugate), composition
  (product); self-adversarial negative sampling; logistic margin loss (paper section 3).
- **DistMult.** Trilinear product; symmetric only.
- **R-GCN.** Relation-specific weights, inverse types, self-loop, c_{i,r} normalisation, basis and
  block decompositions; DistMult decoder; edge dropout in the paper; FB15k-237 gain over DistMult.
- **Inductive.** SEAL subgraphs and DRNL labels; GraIL for knowledge graphs; transductive methods
  need all entities at training time.

Learner misconceptions met in the lesson: message passing over held-out edges is leakage (section
2, section 7, practice 6); raw and filtered metrics are not interchangeable (section 3, practice 2);
TransE cannot represent symmetric relations without collapsing (sections 4–6, RankLab shows
Germany ranked first among its own neighbours); a lower training loss is not a better link
predictor (section 7: shared R-GCN); a model difference smaller than the seed spread is not a
ranking (section 6).

## Claim ledger

| Claim | Source and locator | Checked | Status |
| --- | --- | --- | --- |
| TransE: energy d(h + ℓ, t), L1 or L2; margin ranking loss (1); corrupted set replaces head or tail, not both (2); entity L2 norm 1 | Bordes et al. 2013, NeurIPS PDF, section 2, Algorithm 1 | read (PDF parsed to text) | used, sections 4, 6 |
| Filtered setting removes corrupted triples in train/valid/test except the target; raw "possibly flawed" | Bordes et al. 2013, section 4.2 "Evaluation protocol" | read | used, section 3 |
| RotatE: d = ‖h∘r − t‖, |r_i| = 1 | Sun et al. 2019, arXiv 1902.10197 (ar5iv HTML and PDF text), section 3.2 eq. 2–3 | read | used, section 5 |
| Table 2: TransE models inversion, composition, antisymmetry, not symmetry; DistMult symmetry only; RotatE all four | RotatE Table 2 | read | used, sections 4–5 |
| Lemmas: symmetric r_i = ±1; inverse r2 = conj(r1); composition r1 = r2∘r3 | RotatE section 3.2 lemmas 1–3 | read | used, section 5 |
| Negative-sampling loss eq. 4; self-adversarial weights eq. 5 with temperature α, used as constant weights eq. 6 | RotatE section 3.3 | read | used, section 6, practice 7 |
| FB15k: about 81% of test triplets inferable from a directly linked triplet (Toutanova & Chen 2015), FB15k-237 and WN18RR delete inverse relations | RotatE section 4.1 | read (secondary report of Toutanova & Chen) | used, section 8, attributed via RotatE |
| FB15k-237 filtered MRR: TransE 0.294 (from Nguyen et al. 2017), RotatE 0.338 | RotatE Table 5 | read | used, section 8 |
| R-GCN propagation eq. 2 with 1/c_{i,r} and W_0; inverse relations included; self-connection | Schlichtkrull et al. 2018, arXiv 1703.06103 (ar5iv), section 2, footnote 1 | read | used, section 7 |
| Basis decomposition eq. 3, block-diagonal eq. 4 | R-GCN section 2.2 | read | basis used; block-diagonal not taught (recorded omission) |
| DistMult decoder eq. 6; negatives by corrupting subject or object; filtered and raw MRR reported | R-GCN section 4 | read | used, section 7 |
| FB15k-237: R-GCN filtered MRR 0.248, DistMult 0.191 | R-GCN Table 5 | read | used, section 7 |
| Edge dropout 0.2 self-loops / 0.4 other edges | R-GCN section 5 | read | not stated in the lesson (the lesson uses a disjoint message/target split instead, described as its own design) |
| SEAL: enclosing subgraph, DRNL, removes the target link from positive training subgraphs; heuristics computable from subgraphs (γ-decaying theory) | Zhang & Chen 2018, arXiv 1802.09691 (ar5iv) | read | used, sections 7–8 |
| GraIL: transductive embeddings need all entities at training; inductive prediction for unseen entities | Teru, Denis & Hamilton, arXiv 1911.06962 abstract | read (abstract) | used, section 8 |
| Ties: Top/Bottom/Random protocols; Top inflates models giving equal scores (ConvKB .243→.407); Random recommended | Sun et al. 2020, arXiv 1911.03903, section 4, Table 2 | read | used, section 3 |
| PyG RandomLinkSplit: num_val, num_test, is_undirected, add_negative_train_samples, neg_sampling_ratio, disjoint_train_ratio, edge_label | PyG docs (latest) | read | used, section 8, `pyg_bridge.py` |
| PyG KGEModel.test(head_index, rel_type, tail_index, batch_size, k): ranks all tails, no filtering, returns mean rank, MRR, Hits@k | PyG docs and `_modules/torch_geometric/nn/kge/base.html` (source) | read | used, section 8 |
| PyG RotatE(num_nodes, num_relations, hidden_channels, margin=1.0, sparse=False) | PyG docs | read | used, `pyg_bridge.py` |
| PyG RGCNConv(in_channels, out_channels, num_relations, num_bases, num_blocks, aggr='mean', root_weight=True, ...); forward(x, edge_index, edge_type); featureless x as node indices | PyG docs | read | used, section 8, `pyg_bridge.py`; "does not add inverse relations" is from the formula and signature (no automatic reverse types are documented) |
| Hamilton ch. 4: uniform negatives give false negatives; type constraints; sample head and tail | GRL book chapter 4, "A note on negative sampling" | read | used, section 2 |
| Every number in sections 2, 3, 6 and 7 and in the outputs | the lesson's programmes, run here | run | verbatim outputs; lab numbers recomputed with `tools/border-states.mjs` and `tools/rank-states.mjs` (session scratch) |
| TransE/RotatE pattern claims with concrete vectors | `relation_patterns.py` | run | used, sections 4–5 |

Uncertain or not verified: the PyG bridge (`pyg_bridge.py`) could not be run (library absent);
the lesson says so and shows no output.

## Data

The geography graph is constructed for the lesson from general knowledge (capitals, land
borders among the 18 listed countries), not taken from a dataset; `data-provenance.md` says so
and notes the Bolivia, Netherlands and Switzerland capital conventions. A small real benchmark
(FB15k-237, WN18RR) would need a download, which this task forbids; the lesson reports published
benchmark numbers with their sources instead.

## Departures from the blueprint

- Visual: the blueprint names one "embedding plane with relation vectors and ranked candidate
  lists". It is split into separate labs (TransLab and RotateLab for the plane, RankLab for the
  ranked candidates with real saved scores) so each control acts on what its section has taught.
- "Practice: evaluate two link predictors on a supplied knowledge graph": practice 8 (open, with
  criteria) uses the supplied geography graph with a changed split; practices 1–7 give exact
  values to reproduce.
- R-GCN does not beat DistMult on this tiny graph; the lesson reports this as measured and cites
  the paper's benchmark gain separately.
- Block-diagonal decomposition, ComplEx, RESCAL, ConvE and 1-N scoring are omitted (recorded
  above).
