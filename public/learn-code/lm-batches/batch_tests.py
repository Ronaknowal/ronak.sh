"""Test a two-document batch against a tiny causal language model.

The model is random (seeded) and untrained: the tests check the batch contract,
not language quality. Each test compares quantities that must be equal if the
masks, positions and labels are right, and shows the broken variant beside it.

Needs batch_builder.py in the same folder.  Run:  python batch_tests.py
"""
import torch
import torch.nn.functional as F
from batch_builder import DOCS, IGNORE, pad_batch, pack, allowed_keys

torch.manual_seed(0)
VOCAB, WIDTH, MAX_POS = 50257, 16, 16


class TinyCausalLM(torch.nn.Module):
    """Embedding + learned absolute positions, one attention layer, output head."""

    def __init__(self):
        super().__init__()
        self.tok = torch.nn.Embedding(VOCAB, WIDTH)
        self.pos = torch.nn.Embedding(MAX_POS, WIDTH)
        self.qkv = torch.nn.Linear(WIDTH, 3 * WIDTH)
        self.head = torch.nn.Linear(WIDTH, VOCAB)

    def forward(self, input_ids, position_ids, allowed, blocked_value):
        h = self.tok(input_ids) + self.pos(position_ids)
        q, k, v = self.qkv(h).chunk(3, dim=-1)
        scores = q @ k.transpose(-1, -2) / WIDTH ** 0.5
        # The mask is added BEFORE softmax: blocked keys get blocked_value.
        scores = scores.masked_fill(~allowed, blocked_value)
        h = h + torch.softmax(scores, dim=-1) @ v
        return self.head(h)


def token_losses(logits, labels):
    """Per-slot NLL after the shift; ignored slots get 0 and are not counted."""
    scores, targets = logits[:, :-1], labels[:, 1:]
    nll = F.cross_entropy(scores.transpose(1, 2), targets, ignore_index=IGNORE, reduction="none")
    return nll, targets != IGNORE


def mean_loss(logits, labels):
    nll, counted = token_losses(logits, labels)
    return nll.sum() / counted.sum()            # explicit denominator: eligible targets


def run(model, batch, doc_ids=None, positions="given", blocked=float("-inf")):
    ids = torch.tensor(batch["input_ids"])
    mask = batch.get("attention_mask")
    mask = torch.ones_like(ids) if mask is None else torch.tensor(mask)
    pos = torch.tensor(batch["position_ids"]) if positions == "given" else \
        torch.arange(ids.shape[1]).expand_as(ids)
    allowed = torch.tensor(allowed_keys(mask.numpy(), doc_ids))
    return model(ids, pos, allowed, blocked)


def doc_nll_alone(model, ids):
    single = pad_batch([ids], "right")
    nll, counted = token_losses(run(model, single), torch.tensor(single["labels"]))
    return nll[counted]


def report(name, difference, should_be_zero=True, tol=1e-5):
    ok = (difference <= tol) if should_be_zero else (difference > tol)
    print(f"{'PASS' if ok else 'FAIL'}  {name:55} max |diff| = {difference:.3g}")


model = TinyCausalLM().eval()
docs = [ids for ids, _ in DOCS.values()]
alone = [doc_nll_alone(model, ids) for ids in docs]
alone_mean = torch.cat(alone).sum() / sum(len(a) for a in alone)
print("per-document NLL sums alone:", [round(a.sum().item(), 6) for a in alone],
      "targets:", [len(a) for a in alone])

with torch.no_grad():
    # 1. A padded batch must reproduce each document scored alone.
    batch = pad_batch(docs, "right")
    labels = torch.tensor(batch["labels"])
    logits = run(model, batch)
    nll, counted = token_losses(logits, labels)
    in_batch = [nll[b][counted[b]] for b in range(2)]
    report("right padding: batch NLLs equal documents alone",
           max((x - y).abs().max().item() for x, y in zip(in_batch, alone)))
    report("batch mean equals sum over 9 targets / 9", abs(mean_loss(logits, labels) - alone_mean).item())

    # 2. A future token must not change earlier logits.
    changed = {k: v.copy() for k, v in batch.items()}
    changed["input_ids"][1, 5] = 4242                       # replace B's "!" (position 5)
    diff = (run(model, changed)[1, :5] - logits[1, :5]).abs().max().item()
    report("future token: logits at positions 0-4 unchanged", diff)
    diff = (run(model, changed)[1, 5:] - logits[1, 5:]).abs().max().item()
    report("future token: positions 5-6 do change (control)", diff, should_be_zero=False)

    # 3. Padding content and ignored labels must not change the loss.
    changed = {k: v.copy() for k, v in batch.items()}
    changed["input_ids"][0, 4:] = [11, 22, 33]              # different padding IDs
    report("padding IDs changed: real logits unchanged",
           (run(model, changed)[0, :4] - logits[0, :4]).abs().max().item())
    wrong = labels.clone()
    wrong[0, 4:] = torch.tensor(batch["input_ids"][0, 4:])  # padding counted as EOS targets
    report("ignored labels: counting padding changes the mean (bug)",
           abs(mean_loss(logits, wrong) - mean_loss(logits, labels)).item(), should_be_zero=False)

    # 4. Left padding needs position IDs that count real tokens.
    left = pad_batch(docs, "left")
    nll_l, cnt_l = token_losses(run(model, left), torch.tensor(left["labels"]))
    report("left padding with counted positions equals alone",
           (nll_l[0][cnt_l[0]] - alone[0]).abs().max().item())
    nll_bad, _ = token_losses(run(model, left, positions="arange"), torch.tensor(left["labels"]))
    report("left padding with 0..T-1 positions differs (bug)",
           (nll_bad[0][cnt_l[0]] - alone[0]).abs().max().item(), should_be_zero=False)

    # 5. Packing: only the separate-document policy reproduces the documents alone.
    for policy in ("separate", "stream"):
        ids, doc_ids, positions, pack_labels, _ = pack(docs, policy)
        packed = {"input_ids": ids, "position_ids": positions}
        rule = doc_ids if policy == "separate" else None
        nll_p, cnt_p = token_losses(run(model, packed, doc_ids=rule), torch.tensor(pack_labels))
        b_part = nll_p[0, 4:][cnt_p[0, 4:]]                 # slots inside document B
        print(f"      {policy:8} policy: {int(cnt_p.sum())} targets, B's NLL sum {b_part.sum().item():.6f}")
        verb = "equals" if policy == "separate" else "differs from"
        report(f"packed '{policy}': document B {verb} B alone",
               (b_part[-6:] - alone[1]).abs().max().item(), should_be_zero=(policy == "separate"))

# 6. Rows with no allowed key (the left-padding slots) and the blocked value.
for name, blocked in (("-inf", float("-inf")), ("finfo.min", torch.finfo(torch.float32).min)):
    model.zero_grad()
    left_labels = torch.tensor(left["labels"])
    logits = run(model, left, blocked=blocked)
    loss = mean_loss(logits, left_labels)
    loss.backward()
    nan_grad = any(torch.isnan(p.grad).any().item() for p in model.parameters())
    print(f"      blocked = {name:9}: NaN in padding rows = {torch.isnan(logits).any().item()}, "
          f"loss = {loss.item():.6f}, NaN in gradients = {nan_grad}")
