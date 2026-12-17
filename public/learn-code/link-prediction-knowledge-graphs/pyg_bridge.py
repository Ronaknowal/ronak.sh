"""The same three jobs with PyTorch Geometric (PyG): split the border graph,
train RotatE on the triples, and run one R-GCN layer.

Needs NumPy, PyTorch and torch_geometric. Keep kg_common.py and geography-kg.json
in the same folder.  python pyg_bridge.py

This file was written against the PyG documentation (RandomLinkSplit, nn.kge.RotatE,
nn.RGCNConv). PyG was not installed where the lesson's other programmes ran, so this
programme has no saved output. Compare its numbers with border_split.py,
kg_embeddings.py and rgcn_encoder.py when you run it.
"""
import json
from pathlib import Path

import torch
from torch_geometric.data import Data
from torch_geometric.nn import RGCNConv
from torch_geometric.nn.kge import RotatE
from torch_geometric.transforms import RandomLinkSplit

from kg_common import RELATIONS, evaluate, known_answers, load_graph, split_triples

# 1. Border graph: RandomLinkSplit keeps both directions of an undirected edge together
data = json.loads((Path(__file__).parent / "geography-kg.json").read_text(encoding="utf-8"))
names = [c["name"] for c in data["countries"]]
pairs = [(names.index(a), names.index(b)) for a, b in data["borders"]]
edge_index = torch.tensor(pairs + [(v, u) for u, v in pairs]).t()
graph = Data(edge_index=edge_index, num_nodes=len(names))
split = RandomLinkSplit(num_val=0.1, num_test=0.2, is_undirected=True,
                        add_negative_train_samples=True, neg_sampling_ratio=1.0)
train_data, val_data, test_data = split(graph)
# test_data.edge_index: the edges a model may pass messages over at test time
# test_data.edge_label_index / edge_label: the pairs to score and their 1/0 labels
print("message edges at test time:", test_data.edge_index.size(1))
print("test pairs to score:", test_data.edge_label_index.size(1),
      "of which true:", int(test_data.edge_label.sum()))

# 2. RotatE on the triples, evaluated twice: PyG's own test() and filtered ranking
entities, triples = load_graph()
train_t, val_t, test_t = split_triples(triples, len(entities))
tails, heads = known_answers(train_t, val_t, test_t)
h, r, t = (torch.as_tensor(train_t[:, i]) for i in range(3))
torch.manual_seed(1)
model = RotatE(num_nodes=len(entities), num_relations=len(RELATIONS), hidden_channels=8, margin=3.0)
loader = model.loader(head_index=h, rel_type=r, tail_index=t, batch_size=len(train_t), shuffle=True)
opt = torch.optim.Adam(model.parameters(), lr=0.02)
for epoch in range(400):
    for hb, rb, tb in loader:
        opt.zero_grad()
        loss = model.loss(hb, rb, tb)
        loss.backward()
        opt.step()
th, tr, tt = (torch.as_tensor(test_t[:, i]) for i in range(3))
mean_rank, mrr, hits = model.test(th, tr, tt, batch_size=len(entities), k=10)
print(f"PyG test(): raw, tail queries only: MRR {mrr:.3f}  Hits@10 {hits:.3f}")

every = torch.arange(len(entities))
with torch.no_grad():
    tail_scores = lambda hh, rr: model(torch.full_like(every, int(hh)), torch.full_like(every, int(rr)), every).numpy()
    head_scores = lambda rr, tt: model(every, torch.full_like(every, int(rr)), torch.full_like(every, int(tt))).numpy()
    report = evaluate(tail_scores, head_scores, test_t, tails, heads)["all"]
print(f"filtered, head and tail queries: MRR {report['mrr']:.3f}  Hits@10 {report['hits10']:.3f}")

# 3. One R-GCN layer. RGCNConv does not add inverse relations: add them as extra types
src = torch.as_tensor(train_t[:, 0])
dst = torch.as_tensor(train_t[:, 2])
rel = torch.as_tensor(train_t[:, 1])
edge_index = torch.cat([torch.stack([src, dst]), torch.stack([dst, src])], dim=1)
edge_type = torch.cat([rel, rel + len(RELATIONS)])
conv = RGCNConv(len(entities), 16, num_relations=2 * len(RELATIONS), num_bases=4)  # mean over each type
out = conv(torch.arange(len(entities)), edge_index, edge_type)                       # node indices: learned inputs
print("R-GCN layer output:", tuple(out.shape))
