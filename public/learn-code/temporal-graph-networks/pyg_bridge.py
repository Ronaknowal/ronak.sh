"""The same model with PyTorch Geometric's TGN parts, ranked the same way as tgn_lite.py.
Needs NumPy, PyTorch and PyTorch Geometric. Follows PyG's examples/tgn.py.

Mapping to tgn_lite.py:
  TemporalData(src, dst, t, msg)        the edit log, pages shifted to node ids 30-49
  train_val_test_split                  the chronological split (cut at time quantiles)
  TemporalDataLoader(batch_size=50)     batches in time order, never shuffled
  TGNMemory + IdentityMessage           message = [own memory, partner memory, edit text, time code]
  LastAggregator                        keep each node's last message of a batch
  LastNeighborLoader(size=10)           the 10 most recent neighbours, inserted after prediction
  TransformerConv with edge_attr        temporal attention over those neighbours
"""
import numpy as np
import torch
from torch.nn import Linear
from torch_geometric.data import TemporalData
from torch_geometric.loader import TemporalDataLoader
from torch_geometric.nn import TGNMemory, TransformerConv
from torch_geometric.nn.models.tgn import IdentityMessage, LastAggregator, LastNeighborLoader

from temporal_common import EDITORS, NUM_NODES, PAGES, load_stream, mrr, negatives, rank

DIM, TIME_DIM = 16, 8
torch.manual_seed(1)

src, page, t, text = load_stream()
data = TemporalData(src=torch.tensor(src), dst=torch.tensor(page + EDITORS),
                    t=torch.tensor(t, dtype=torch.float32), msg=torch.tensor(text, dtype=torch.float32))
train_data, val_data, test_data = data.train_val_test_split(val_ratio=0.15, test_ratio=0.15)
n_train, n_val = train_data.num_events, val_data.num_events
train_pairs = {(int(a), int(b) - EDITORS) for a, b in zip(train_data.src, train_data.dst)}

memory = TGNMemory(NUM_NODES, 4, DIM, TIME_DIM,
                   message_module=IdentityMessage(4, DIM, TIME_DIM), aggregator_module=LastAggregator())
neighbours = LastNeighborLoader(NUM_NODES, size=10)


class Embedding(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.conv = TransformerConv(DIM, DIM, heads=1, edge_dim=4 + TIME_DIM)

    def forward(self, x, last_update, edge_index, t, msg):
        rel_t = last_update[edge_index[0]] - t            # PyG's example encodes this difference
        return self.conv(x, edge_index, torch.cat([memory.time_enc(rel_t), msg], dim=-1))


class Decoder(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.src, self.dst, self.out = Linear(DIM, DIM), Linear(DIM, DIM), Linear(DIM, 1)

    def forward(self, z_src, z_dst):
        return self.out((self.src(z_src) + self.dst(z_dst)).relu()).squeeze(-1)


gnn, decoder = Embedding(), Decoder()
params = set(memory.parameters()) | set(gnn.parameters()) | set(decoder.parameters())
optimizer = torch.optim.Adam(params, lr=0.003)
assoc = torch.empty(NUM_NODES, dtype=torch.long)


def embed(nodes):
    n_id, edge_index, e_id = neighbours(nodes)
    assoc[n_id] = torch.arange(n_id.size(0))
    z, last_update = memory(n_id)
    return gnn(z, last_update, edge_index, data.t[e_id], data.msg[e_id])


def train_epoch():
    memory.train()
    memory.reset_state()
    neighbours.reset_state()
    for batch in TemporalDataLoader(train_data, batch_size=50, neg_sampling_ratio=1.0):
        optimizer.zero_grad()
        z = embed(batch.n_id)
        pos = decoder(z[assoc[batch.src]], z[assoc[batch.dst]])
        neg = decoder(z[assoc[batch.src]], z[assoc[batch.neg_dst]])
        loss = torch.nn.functional.binary_cross_entropy_with_logits(
            torch.cat([pos, neg]), torch.cat([torch.ones_like(pos), torch.zeros_like(neg)]))
        memory.update_state(batch.src, batch.dst, batch.t, batch.msg)   # after the prediction
        neighbours.insert(batch.src, batch.dst)
        loss.backward()
        optimizer.step()
        memory.detach()


@torch.no_grad()
def evaluate(loader, offset):
    """Score every page for every event; memory absorbs each batch after predicting it."""
    memory.eval()
    ranks = {"all": [], "random": [], "historical": []}
    for batch in loader:
        pages = torch.arange(PAGES) + EDITORS
        z = embed(torch.cat([batch.src, pages]).unique())
        for k in range(batch.num_events):
            s = decoder(z[assoc[batch.src[k]]].expand(PAGES, -1), z[assoc[pages]]).numpy()
            i, p, e = offset + k, int(batch.dst[k]) - EDITORS, int(batch.src[k])
            rand_neg, hist_neg, _ = negatives(e, p, train_pairs, i)
            ranks["all"].append(rank(s[p], np.delete(s, p)))
            ranks["random"].append(rank(s[p], s[rand_neg]))
            ranks["historical"].append(rank(s[p], s[hist_neg]))
        offset += batch.num_events
        memory.update_state(batch.src, batch.dst, batch.t, batch.msg)
        neighbours.insert(batch.src, batch.dst)
    return {k: round(mrr(v), 3) for k, v in ranks.items()}


for epoch in range(15):
    train_epoch()
print("validation MRR", evaluate(TemporalDataLoader(val_data, batch_size=50), n_train))
print("test MRR", evaluate(TemporalDataLoader(test_data, batch_size=50), n_train + n_val))
