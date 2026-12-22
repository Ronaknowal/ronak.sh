"""The transformers library's ImageGPT with random weights: which pixels does it read, and how big is it?

Nothing is downloaded. Untrained weights are enough to test what may depend on what.
"""
import math

import torch
import torch.nn.functional as F
from transformers import ImageGPTConfig, ImageGPTForCausalImageModeling

from ar_common import load_digit_splits

torch.manual_seed(0)
_, _, (test, _) = load_digit_splits()
config = ImageGPTConfig(vocab_size=17 + 1, n_positions=64, n_embd=48, n_layer=3, n_head=4)
model = ImageGPTForCausalImageModeling(config).eval().double()
START = 17                                                      # the extra token that comes before the first pixel


def inputs(pixels):
    """Shift by one: position t holds pixel t - 1, and must predict pixel t."""
    return torch.cat([torch.full((len(pixels), 1), START), pixels[:, :-1]], 1)


with torch.no_grad():
    logits = model(input_ids=inputs(test[:1])).logits
    print("scores:", tuple(logits.shape), "= (images, pixels, levels)")
    reads = torch.zeros(64, 64, dtype=torch.bool)
    for j in range(64):
        changed = test[:1].clone()
        changed[0, j] = (changed[0, j] + 5) % 17
        reads[:, j] = (model(input_ids=inputs(changed)).logits - logits).abs().amax(-1)[0] > 1e-12
    print("every pixel reads exactly the earlier ones:", bool((reads == torch.ones(64, 64, dtype=torch.bool).tril(-1)).all()))
    cost = F.cross_entropy(logits.transpose(1, 2), test[:1]) / math.log(2)
    print(f"cost of one digit before training: {cost:.2f} bits per pixel (an even guess: {math.log2(17):.2f})")

print("\nmillions of weights of the published sizes, 32 x 32 pixels and 512 colours")
for name, width, layers, heads in (("iGPT-S", 512, 24, 8), ("iGPT-M", 1024, 36, 8), ("iGPT-L", 1536, 48, 16)):
    with torch.device("meta"):                                  # shapes only, no memory
        big = ImageGPTForCausalImageModeling(ImageGPTConfig(n_embd=width, n_layer=layers, n_head=heads))
    print(f"  {name}: {sum(p.numel() for p in big.parameters()) / 1e6:.0f}")
