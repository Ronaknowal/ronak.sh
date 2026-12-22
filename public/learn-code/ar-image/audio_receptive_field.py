"""Practice 4: a causal network for sound, and a test that finds what each output reads."""
import torch
from torch import nn
from torch.nn import functional as F


class Causal(nn.Module):
    """Dilated convolutions with two taps; `shift` moves the first layer one step into the past."""

    def __init__(self, dilations, shift):
        super().__init__()
        self.shift = shift
        self.convs = nn.ModuleList(nn.Conv1d(1 if i == 0 else 4, 4, 2, dilation=d) for i, d in enumerate(dilations))
        self.out = nn.Conv1d(4, 1, 1)
        self.dilations = dilations

    def forward(self, x):
        length = x.shape[-1]
        x = F.pad(x, (self.shift, 0))[..., :length]
        for d, conv in zip(self.dilations, self.convs):
            x = torch.tanh(conv(F.pad(x, (d, 0))))
        return self.out(x)


torch.manual_seed(0)
for dilations, shift in (((1, 2, 4), 0), ((1, 2, 4), 1), ((1, 2, 4, 8, 16, 32), 1)):
    model, n = Causal(dilations, shift).double(), 100
    sound = torch.randn(1, 1, n, dtype=torch.float64, requires_grad=True)
    model(sound)[0, 0, n - 1].backward()
    read = [n - 1 - i for i in sound.grad[0, 0].nonzero()[:, 0].tolist()][::-1]
    print(f"dilations {dilations}, shift {shift}: output t reads t-{read[-1]} to t-{read[0]}, {len(read)} values; reads itself: {0 in read}")
