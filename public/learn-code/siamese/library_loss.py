import torch
from torch import nn

torch.manual_seed(0)
a = nn.functional.normalize(torch.randn(6, 32), dim=1)              # six pairs of vectors of length 1
b = nn.functional.normalize(a + 0.15 * torch.randn(6, 32), dim=1)   # each fairly near its partner
label = torch.tensor([1., 1., 1., -1., -1., -1.])                   # 1: same newt, -1: strangers
d = (a - b).norm(dim=1)
same = nn.CosineEmbeddingLoss(reduction="none")(a, b, label)
print("same pairs   library", same[:3].numpy().round(3), " ours halved", (d[:3] ** 2 / 2).numpy().round(3))
for margin in (0.0, 0.5):                                           # push while the cosine is above the margin
    push = nn.CosineEmbeddingLoss(margin=margin, reduction="none")(a, b, label)[3:]
    print("strangers, cosine margin", margin, "->", push.numpy().round(3), " beyond distance %.2f no push" % (2 - 2 * margin) ** 0.5)
print("our push at margin 1        ->", ((1 - d[3:]).clamp_min(0) ** 2).numpy().round(3))
