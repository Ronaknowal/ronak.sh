"""The same loss with Hugging Face transformers: BertForMaskedLM as a masked-diffusion network.

The model is built from a configuration with random weights; nothing is downloaded.
"""
import math

import torch
import transformers
from transformers import BertConfig, BertForMaskedLM

import toy_language as toy
from d3_core import hide, masked_bound_bits, masked_loss, unmask

torch.set_num_threads(2)
transformers.set_seed(0)
config = BertConfig(vocab_size=toy.K + 1, hidden_size=64, num_hidden_layers=2, num_attention_heads=4,
                    intermediate_size=256, max_position_embeddings=toy.L, type_vocab_size=1,
                    hidden_dropout_prob=0.0, attention_probs_dropout_prob=0.0)
bert = BertForMaskedLM(config)
print(f"transformers {transformers.__version__}, {sum(p.numel() for p in bert.parameters()):,} parameters")


class Wrapped(torch.nn.Module):
    """ids -> scores of the real tokens only: MASK (the last id) can never be predicted."""

    def __init__(self, model):
        super().__init__()
        self.model, self.K = model, toy.K

    def forward(self, ids):
        return self.model(input_ids=ids).logits[..., :toy.K]


# ---- one sentence: the library's loss and ours
x = torch.tensor(toy.SENTENCES[:1])
rate = torch.tensor([0.6])
noisy, hidden = hide(x, rate, toy.MASK, torch.Generator().manual_seed(3))
labels = torch.where(hidden, x, -100)                          # -100: not scored
out = bert(input_ids=noisy, labels=labels)
print("\ninput: ", toy.text(noisy[0].tolist()))
print("labels:", labels[0].tolist())
print(f"library loss, mean over the {int(hidden.sum())} hidden words, all {toy.K + 1} scores: {out.loss.item():.6f}")
mean_ce = torch.nn.functional.cross_entropy(out.logits[..., :toy.K][hidden], x[hidden])
print(f"the same without the MASK score:                         {mean_ce.item():.6f}")
ours = masked_loss(Wrapped(bert), x, torch.Generator().manual_seed(3), rates=rate)
print(f"masked_loss of the lesson:                               {ours.item():.6f}")
print(f"mean x hidden / (rate x length):                         {(mean_ce * hidden.sum() / (rate[0] * toy.L)).item():.6f}")

# ---- train it with that loss and sample from it
net, P = Wrapped(bert), torch.tensor(toy.P)
sentences = torch.tensor(toy.SENTENCES)
opt = torch.optim.AdamW(net.parameters(), lr=1e-3, weight_decay=0.01)
data, noise = torch.Generator().manual_seed(1), torch.Generator().manual_seed(2)
plan = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: 0.5 * (1 + math.cos(math.pi * s / 1500)))
for step in range(1500):
    batch = sentences[torch.multinomial(P, 128, replacement=True, generator=data)]
    loss = masked_loss(net, batch, noise)
    opt.zero_grad()
    loss.backward()
    opt.step()
    plan.step()
net.eval()
held = sentences[torch.multinomial(P, 2000, replacement=True, generator=torch.Generator().manual_seed(5))]
bound = masked_bound_bits(net, held, 4, torch.Generator().manual_seed(6)).sum(1)
print(f"\nafter 1,500 steps: bound {bound.mean():.2f} ± {bound.std() / math.sqrt(len(bound)):.2f} bits per sentence (entropy {toy.ENTROPY:.2f})")
s = unmask(net, torch.full((5000, toy.L), toy.MASK), toy.MASK, toy.L, "random", torch.Generator().manual_seed(7))
print(f"5,000 samples, one word per call: rules kept in {sum(not toy.rules_broken(r) for r in s.tolist()) / 5000:.3f}")
print("first sample:", toy.text(s[0].tolist()))
