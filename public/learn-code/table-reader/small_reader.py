"""A complete small table reader: trained on made-up carts of ringing and dull melons, never told a rule."""
import torch
from torch import nn

torch.set_num_threads(1)
torch.manual_seed(1)
SHARE, RINGING_SWEET = torch.tensor([.50, .25, .25]), torch.tensor([.9, .1, .5])


def made_up_carts(carts, melons):
    ringing = torch.randint(0, 2, (carts, melons)).float()
    p = RINGING_SWEET[torch.multinomial(SHARE, carts, replacement=True)][:, None]
    return ringing, (torch.rand(carts, melons) < torch.where(ringing == 1, p, 1 - p)).float()


class Layer(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.ask, self.key, self.value = (nn.Linear(d, d) for _ in range(3))
        self.think = nn.Sequential(nn.LayerNorm(d), nn.Linear(d, 2 * d), nn.GELU(), nn.Linear(2 * d, d))
        self.norm = nn.LayerNorm(d)

    def forward(self, h, seen):                          # the first `seen` rows may be looked at: blank row, known rows
        v = self.norm(h)
        fit = self.ask(v) @ self.key(v[:, :seen]).transpose(1, 2) / h.shape[-1] ** .5
        h = h + fit.softmax(-1) @ self.value(v[:, :seen])
        return h + self.think(h)


class TableReader(nn.Module):
    def __init__(self, d=32):
        super().__init__()
        self.start, self.layers, self.answer = nn.Linear(4, d), nn.ModuleList([Layer(d), Layer(d)]), nn.Linear(d, 1)

    def forward(self, sound, sweet, asked):
        known = torch.stack([2 * sound - 1, 2 * sweet - 1, torch.ones_like(sound), torch.zeros_like(sound)], -1)
        open_ = torch.stack([2 * asked - 1] + [torch.zeros_like(asked)] * 3, -1)
        blank = torch.tensor([0., 0, 0, 1]).expand(len(sound), 1, 4)
        h = self.start(torch.cat([blank, known, open_], 1))
        for layer in self.layers:
            h = layer(h, 1 + sound.shape[1])
        return self.answer(h)[:, 1 + sound.shape[1]:, 0]


reader = TableReader()
steps = 2500
make = torch.optim.Adam(reader.parameters(), lr=.002)
pace = torch.optim.lr_scheduler.CosineAnnealingLR(make, steps)
for step in range(steps):
    n = int(torch.randint(0, 9, ()))                     # known rows; the other eight are hidden and asked
    sound, sweet = made_up_carts(128, n + 8)
    loss = nn.functional.binary_cross_entropy_with_logits(reader(sound[:, :n], sweet[:, :n], sound[:, n:]), sweet[:, n:])
    make.zero_grad()
    loss.backward()
    make.step()
    pace.step()

with torch.no_grad():
    one = torch.ones(1, 1)
    print("sweet ringing melons cut     exact   table reader")
    for n, exact in ((0, .6000), (1, .7833), (2, .8426), (6, .8942)):
        print(f"{n:24d} {exact:9.3f} {torch.sigmoid(reader(one.repeat(1, n), one.repeat(1, n), one)).item():14.3f}")
    sound, sweet = made_up_carts(1, 8)
    before, order = reader(sound, sweet, one), torch.randperm(8)
    print("change after shuffling eight rows:", f"{(reader(sound[:, order], sweet[:, order], one) - before).abs().item():.0e}")
