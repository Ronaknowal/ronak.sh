# Temporal & Dynamic Graph Networks (TGN, TGAT): research record and claim ledger

Author record for revision 1 (new lesson, full mode), 17 December 2026. Sources were read on
that date. "Run" means checked by executing code here: Python 3.12.8, NumPy 2.4.4, PyTorch
2.6.0 (CPU), Windows. PyTorch Geometric is not installed on this machine; nothing was
installed or downloaded. Paper PDFs fetched for reading were parsed to text in the session
scratch folder only (`scratchpad/temporal/papers/`); no data or weights were downloaded.

## Scope and ownership

Blueprint: `generativeGraphBlueprints` in `src/learn/data/curriculum/generative-graph-expansion.js`
(summary, three outcomes, six-step sequence, visual, practice, two misconceptions, three sources,
specialist depth, review focus). Every blueprint item is covered:

| Blueprint item | Where |
| --- | --- |
| Represent a graph as a timestamped event stream; chronological splits | §1 (StreamFigure, event tuple), §2 (SplitLab, split_leak.py) |
| Trace per-node memory updates and time-encoded attention over past neighbours | §3 (MemoryUpdateFigure, MemoryLab), §4 (TimeCodeFigure), §5 (AttentionLab) |
| Diagnose temporal leakage; time-respecting negatives | §2, §6 (leak experiment), §7 (negatives, EdgeBank, NegativesLab, ResultsFigure) |
| Sequence: events → static snapshot leaks → memory → time encoding + attention → batching → historical/random negatives | §1–§7 in that order |
| Visual: event timeline linked to node-memory table; step, batch size, neighbour window | MemoryLab (timeline + memory table, step), BatchLab (batch size), AttentionLab (window). Split into three labs so that each control sits under the drawing it changes and answers one question (skill: few controls per lab). |
| Practice: time-respecting split and memory update for a small log; negatives and effect on metrics | Practice 1, 2, 3, 5, 7 (code), 8 (run with changed negatives) |
| Misconception: shuffling before splitting is invalid | §2 SplitLab, split_leak.py (pair count 0.187 → 0.401), practice 1, 6 |
| Misconception: larger batches hide intra-batch dependencies | §6 BatchLab, memory_trace.py, BatchSizeFigure, practice 3 |
| Review focus: batch-level information boundary explicit; negatives protocol matched to cited benchmark | §6 (raw-message store, PipelineFigure, PyG vs paper within-batch neighbours); §8 (TGN paper AP with one random negative vs TGB MRR with half historical negatives, surprise index) |

Linked, not duplicated:

- `link-prediction-knowledge-graph-embeddings-heterogeneous-gnns-transe-rotate-r-gcn` (neighbour,
  written just before): link prediction as a task, ranking, MRR, tie rule (linked at
  `#3-rank-every-candidate-then-filter-the-known-answers`). The drawing primitives
  (`TgShared.jsx`, `tg-reader.css`) are a copy of that lesson's `LpShared.jsx`/`lp-reader.css`, with the
  same split colours (training grey, validation cyan dashed, test pink) and mark shapes.
- `message-passing-graph-convolutions-gcn-gat-graphsage` (prerequisite): GAT, linked at
  `#4-graphsage-and-gat-change-the-aggregation-decision`.
- `rnns-lstms-grus` (prerequisite): GRU, linked at `#4-gru-blend-old-state-with-a-new-proposal`.
- `positional-encodings-sinusoidal-learned-rope-alibi`: sinusoidal codes, linked at section 2.
- `recommender-systems-collaborative-filtering-matrix-factorization`: static recommendation.
- Next in module: `graph-generative-models-graphrnn-digress-molecule-diffusion` (planned).
- Working prerequisite not in the catalogue's prerequisite list: ranking with MRR (and Hits@K), taught in
  the link-prediction lesson section 3 and named in the lesson's opening prerequisites. Recorded here only;
  catalogue prerequisites and navigation are unchanged.

## Canonical treatments consulted

1. Kazemi et al., *Representation Learning for Dynamic Graphs: A Survey*, JMLR 21(70), 2020
   (PDF read as text): §2.2 CTDG/DTDG definitions and "a model developed for CTDGs may be used
   for DTDGs, but the reverse is not necessarily true"; §4 encoder taxonomy (§4.6 RNN-based,
   §4.6.1 for DTDGs, §4.6.3 for CTDGs); §4.9 staleness and Jodie's time projection (eq. 51–52).
2. Rossi et al., *Temporal Graph Networks for Deep Learning on Dynamic Graphs*, arXiv:2006.10637v3
   (PDF read as text, all sections and appendix).
3. Xu et al., *Inductive Representation Learning on Temporal Graphs* (TGAT), ICLR 2020,
   arXiv:2002.07962 (PDF read as text: §2, §3.1–3.4, §4.1, §4.4).
4. Huang et al., *Temporal Graph Benchmark for Machine Learning on Temporal Graphs*,
   arXiv:2307.01026v2 (PDF read as text: §1, §3, §3.1, §4, Table 2).
5. Poursafaei et al., *Towards Better Evaluation for Dynamic Link Prediction*, arXiv:2207.10128
   (PDF read as text: §4 EdgeBank, §5 negative sampling).
6. PyTorch Geometric: `examples/tgn.py` (master, read in full), `torch_geometric/nn/models/tgn.py`
   (TGNMemory, TimeEncoder, IdentityMessage, LastAggregator, LastNeighborLoader read),
   `torch_geometric/loader/temporal_dataloader.py`, `torch_geometric/data/temporal.py`
   (`train_val_test_split`), docs pages for TGNMemory and TemporalData.
7. Tjandra, Barbero, Bronstein, arXiv:2411.03596 (abstract page only).

Headline ideas of these treatments and their disposition: CTDG vs DTDG (core §1); memory,
message, aggregator, updater, embedding (core §3, §5, §6); staleness (core §3, §5); raw message
store and batch staleness (core §6); time encoding and Bochner (core §4 + deeper box); TGAT layer
(core §5); special cases TGAT/Jodie (core §5); most-recent neighbour sampling (core §5, one
sentence); chronological 70/15/15 split (core §2); streaming setting (core §2, §7); random vs
historical negatives, EdgeBank, MRR, surprise index (core §7, §8); inductive negatives (omitted:
a third protocol adds little at this level; referenced through the Poursafaei reference
annotation); collision checks (mentioned in the references annotation; our negatives never
include the true page by construction); node-wise events and deletions (deeper §8, one
sentence); DTDG models such as snapshot GNN + RNN (deeper §8, survey §4.6, no named model
taught); DyRep (omitted, named only as a special case in TGN Table 1 reference annotation);
CAWN, GraphMixer, NAT, DyGLib (omitted: beyond scope; TGB results mention none by name except
TGN and EdgeBank); TGNv2 (deeper §8, from abstract only, stated as the authors' claim);
t-batches of Jodie (omitted).

## Concept notes (seven questions, condensed)

- **Event stream.** Problem: static graphs drop order. Mechanism: (u, v, t, x) list. Why: a
  prediction at t must condition on G(t⁻). Fails: deletions and node events need extra event
  types. Alternatives: snapshots (DTDG). Implementations: PyG `TemporalData`, TGB loaders.
  Trend: TGB, TGB 2.0 add temporal knowledge graphs (website, not taught).
- **Chronological split / streaming.** Problem: shuffling reads the future. Mechanism: quantile
  cut; test events readable after prediction, weights frozen (TGB §3). Fails: features from the
  full log. Measured here: pair count 0.187 → 0.401 under shuffle.
- **Memory.** Problem: summarise history cheaply. Mechanism: GRU over messages (TGN eq. 1, 4).
  Why: recurrent state; information relays through partners (MemoryLab "events it carries").
  Fails: staleness for idle nodes; cannot represent moving averages (TGNv2). Alternatives:
  no memory (TGAT), time projection (Jodie). Implementations: PyG TGNMemory delays updates in
  training mode.
- **Time encoding.** Problem: absolute times do not transfer; one scalar is hard to use.
  Mechanism: cos(ωΔt+b). Why: Bochner's theorem for translation-invariant kernels (TGAT §3.1).
  Fails: a single high frequency aliases (practice 4). PyG: `cos(Linear(1, d)(t))`.
- **Temporal attention.** Problem: stale memories; selecting informative neighbours. Mechanism:
  TGAT layer (TGAT eq. 6–7, TGN eq. 5–9), only t_j < t. Fails: neighbourhood including future
  events. Most recent k neighbours beat uniform sampling (TGN A.4.1).
- **Batching.** Problem: memory modules get no gradient; large batches stale. Mechanism: raw
  message store (TGN §3.2, Alg. 1). Measured here: batch 200/1000 lower MRR for all seeds;
  smaller-than-training batches mixed.
- **Negatives.** Problem: random negatives are easy; memorisation looks strong. Mechanism:
  historical negatives (Poursafaei §5; TGB §3.1, half historical, half random). Measured here:
  EdgeBank 0.508 random → 0.286 historical; TGN 0.734–0.746 → 0.641–0.677.

Misconceptions collected (and where met): shuffling before splitting (§2, P1, P6); features
from the full log (§2 popularity row, FlowCheck, P1); updating memory before predicting the
same event (§6 pipeline, §7 leak experiment, P6); larger batches only faster (§6, P3); random
negatives and AP with one negative tell the whole story (§7, FlowCheck, §8, P5, P6); clock time
as input (§4, P4); a memory is a full record (§3); every component always helps (§7 overlap of
variants).

## Data decision

The blueprint and the launch brief ask for a small event stream created for the lesson,
CPU-sized, with nothing downloaded. Real temporal graph datasets (JODIE Wikipedia/Reddit, TGB)
require downloads, so the lesson uses (a) a hand-made twelve-edit log for tracing and (b) a
generated log of 2,856 edits (`make_edit_stream.py`, seed 11) for measurements, described as made
up on the page and in `data-provenance.md`. Departure from the skill's real-data preference,
recorded here: no openly licensed temporal graph is available offline on this machine.

## Claim ledger

| Claim in the lesson | Source and locator | Checked |
| --- | --- | --- |
| CTDG = timed event list; DTDG = snapshots; snapshots may lose information; CTDG model can run on DTDG, not necessarily the reverse | Kazemi et al. §2.2 | read |
| Staleness term; Jodie time projection (1 + Δt w) ∘ s | TGN §3.1 (citing Kazemi 2020); Kazemi §4.9 eq. 51–52; TGN Table 1 | read |
| Memory per node, zero-initialised, updated after each event; message = concatenation (identity) in experiments; eq. 1 and 4; GRU/LSTM updater | TGN §3.1 | read |
| Aggregators: most recent and mean; mean slightly better, >3× slower | TGN §3.1, §5.2 | read |
| Embedding module options; temporal graph attention eq. 5–9; query uses φ(0) | TGN §3.1 | read |
| TGAT is TGN without memory with attention embedding; TGN-attn defaults (GRU, 1 layer, 10 neighbours, last) | TGN §4 Table 1 | read |
| With memory one attention layer suffices; TGAT needs 2 (over 10% AP difference) | TGN §5.2 | read |
| Most recent neighbours outperform uniform sampling | TGN A.4, A.4.1 | read |
| Raw message store; updating with an event before predicting it leaks; all predictions in a batch see the same memory; batch as large as dataset → zero memory; batch size 200 chosen | TGN §3.2, A.2 Algorithm 1 | read |
| Datasets 157,474 / 672,447 / 119,872 edges, 70/15/15 chronological | TGN A.3 Table 4, §5 | read |
| TGN 98.46% vs TGAT 95.34% AP, Wikipedia transductive | TGN Table 2 | read |
| Memory ~4% higher precision than no memory | TGN §5.2 ("nearly 4% higher precision") | read |
| One random negative per positive, AP metric in TGN experiments | TGN A.4 ("We sample an equal amount of negatives"), Table 2 caption | read |
| Functional time encoding from Bochner's theorem; φ with cos and sin; free frequencies; gaps t − t_j fed directly | TGAT §3.1 eq. 3–5, §3.2 | read |
| TGAT layer eq. 6–7, FFN combination, multi-head | TGAT §3.2–3.3 | read |
| TGB streaming setting: test edges readable, no back-propagation with test information | TGB §3 | read |
| TGB negatives: multiple per positive, half historical/half random, fixed set; filtered MRR; collision checks | TGB §3.1 | read |
| tgbl-wiki (Table 2a, ranked against all possible destinations): TGN 0.396, EdgeBank_tw 0.571, EdgeBank_∞ 0.495 test MRR, surprise 0.108; tgbl-review (Table 2b, 100 sampled negatives per positive, half historical / half random): TGN 0.349, EdgeBank_tw 0.025 (0.0253), EdgeBank_∞ 0.023 (0.0229), surprise 0.987 | TGB Table 2a and 2b captions and rows, §4 discussion, arXiv v2 | read (corrected in closure round 1: the earlier wording implied the half-historical protocol for both datasets and did not name the EdgeBank variant) |
| Surprise index = share of test edges not seen in training | TGB §4 (|E_test \ E_train| / |E_test|) | read |
| EdgeBank: memorisation baseline; historical negatives = edges seen before but absent now | Poursafaei §4, §5 | read |
| PyG TimeEncoder = cos(Linear(1, d)(t)); TGNMemory delays updates in training, immediate in eval; LastAggregator by largest t; LastNeighborLoader keeps most recent | PyG `nn/models/tgn.py` (master, read 2026-12-17) | read (not run) |
| TemporalDataLoader: no shuffle, contiguous slices, negatives uniform over [min dst, max dst], no collision check | PyG `loader/temporal_dataloader.py` | read (not run) |
| train_val_test_split cuts at time quantiles | PyG `data/temporal.py` | read (not run) |
| PyG example comment: predictions in a batch have no access to earlier batch events; paper code's neighbour sampling did; both valid | PyG `examples/tgn.py` header comment | read |
| TGNv2: no TGN can represent persistent forecasting or moving averages over messages; source-target identification; outperforms on TGB node affinity | arXiv:2411.03596 abstract | abstract only |
| All twelve-edit numbers (memories, gates, weights, batch counts, end memories) | `memory_trace.py` output; JS model cross-checked (`scratchpad/temporal/tools/check-model.mjs`, `check-batch.mjs`) | run |
| Split leak numbers (0.172 … 0.453; 386 of 428; surprise 0.390/0.014) | `split_leak.py` output | run |
| TGN-lite results, batch experiment, leak experiment | `tgn_lite.py` output, run twice, identical apart from elapsed time | run |
| Negatives lab MRR agree with programme for TGN and EdgeBank; attention-only differs by 0.001 from rounding | `scratchpad/temporal/tools/check-neg.mjs` | run |
| Practice answers 1–5, 7 | `scratchpad/temporal/tools` and inline Python checks (P2 0.542; P4 2.911/1.339/1.102; P7 split 6/2/2, quantiles 8.4/11.2) | run |

## Departures from the blueprint, with reasons

- The blueprint's single "event timeline linked to node-memory table" lab with step, batch size
  and neighbour window became three labs (MemoryLab, BatchLab, AttentionLab), placed where each
  question arises, so that each lab has one question and two controls.
- Memory and attention variants do not separate beyond seed spread on the generated log; the
  lesson says so instead of tuning the data to reproduce the paper's ablation.
- PyG bridge not run (library absent); labelled on the page.
