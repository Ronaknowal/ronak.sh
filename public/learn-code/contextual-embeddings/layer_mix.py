"""ELMo's learned mix of layers: one weight per layer and one scale.

python layer_mix.py             needs torch only
"""
import torch


class LayerMix(torch.nn.Module):
    def __init__(self, layers):
        super().__init__()
        self.raw = torch.nn.Parameter(torch.zeros(layers))
        self.scale = torch.nn.Parameter(torch.ones(()))

    def forward(self, states):                 # [layers, places, numbers]
        return self.scale * torch.einsum("k,kpn->pn", self.raw.softmax(0), states)


mix = LayerMix(3)
states = torch.tensor([[[1.0, 0.0]], [[0.0, 2.0]], [[3.0, 1.0]]])
with torch.no_grad():
    mix.raw.copy_(torch.tensor([0.2, 1.1, -0.1]))
    print("shares", [round(v, 3) for v in mix.raw.softmax(0).tolist()], " mix", [round(v, 3) for v in mix(states)[0].tolist()])

# A made-up task: 400 places, 3 layers, 8 numbers. The answer can be read from layer 1 only.
torch.manual_seed(0)
states = torch.randn(3, 400, 8)
answer = (states[1, :, 0] > 0).float()
mix, reader = LayerMix(3), torch.nn.Linear(8, 1)
optimiser = torch.optim.Adam([*mix.parameters(), *reader.parameters()], lr=0.05)
for step in range(301):
    loss = torch.nn.functional.binary_cross_entropy_with_logits(reader(mix(states))[:, 0], answer)
    if step in (0, 30, 300):
        print(f"step {step:<3} loss {loss.item():.3f}  shares", [round(v, 3) for v in mix.raw.softmax(0).tolist()])
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
