"""A small picture classifier, the changes made to its training pictures, and its training loop."""
import torch
import torch.nn as nn
import torch.nn.functional as F

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(.6)
torch.set_num_threads(4)

POLICIES = {                      # from simplest to most elaborate
    "no change": [],
    "mirror, mild crop": ["mirror", "mild crop"],
    "mirror, mild crop, colour": ["mirror", "mild crop", "colour"],
    "mirror, upside down, mild crop, colour": ["mirror", "upside down", "mild crop", "colour"],
    "mirror, severe crop, colour": ["mirror", "severe crop", "colour"],
}


def small_network(classes=5):
    layers, before = [], 3
    for width in (16, 32, 64, 64):                          # each block halves height and width
        layers += [nn.Conv2d(before, width, 3, padding=1, bias=False), nn.BatchNorm2d(width), nn.ReLU(), nn.MaxPool2d(2)]
        before = width
    return nn.Sequential(*layers, nn.Flatten(), nn.Dropout(.3), nn.Linear(64 * 4 * 4, classes))


def tensor(pictures):
    """[N, H, W, C] codes 0-255 to [N, C, H, W] numbers around 0."""
    return ((torch.from_numpy(pictures).permute(0, 3, 1, 2).float() / 255 - .5) / .25).to(DEVICE)


def random_crop(x, g, smallest):
    """Keep a square with `smallest` to all of the area, enlarged back to the full size."""
    u = lambda: torch.rand(len(x), device=x.device, generator=g)
    side = (smallest + (1 - smallest) * u()).sqrt()
    dx, dy, zero = (2 * u() - 1) * (1 - side), (2 * u() - 1) * (1 - side), torch.zeros_like(side)
    M = torch.stack([torch.stack([side, zero, dx], 1), torch.stack([zero, side, dy], 1)], 1)
    return F.grid_sample(x, F.affine_grid(M, x.shape, align_corners=False), align_corners=False, padding_mode="reflection")


def change(x, steps, g):
    """A random change for every picture of a batch."""
    pick = lambda: torch.rand(len(x), 1, 1, 1, device=x.device, generator=g)
    for step in steps:
        if step == "mirror":
            x = torch.where(pick() < .5, x.flip(3), x)
        elif step == "upside down":
            x = torch.where(pick() < .5, x.flip(2), x)
        elif step == "mild crop":
            x = random_crop(x, g, .7)
        elif step == "severe crop":
            x = random_crop(x, g, .08)
        elif step == "colour":                              # reorder red, green and blue; change brightness
            order = torch.rand(len(x), 3, device=x.device, generator=g).argsort(1)[:, :, None, None]
            x = torch.gather(x, 1, order.expand_as(x)) * (.8 + .4 * pick()) + (.4 * pick() - .2)
    return x


def train(pictures, labels, seed, steps=(), epochs=30, classes=5):
    torch.manual_seed(seed)
    net, g = small_network(classes).to(DEVICE), torch.Generator(DEVICE).manual_seed(seed)
    x, y, batch = tensor(pictures), torch.from_numpy(labels).long().to(DEVICE), 64
    updates = epochs * (len(x) // batch)
    optimiser = torch.optim.AdamW(net.parameters(), weight_decay=.01)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, .003, total_steps=updates, pct_start=.2)
    net.train()
    for _ in range(epochs):
        order = torch.randperm(len(x), device=DEVICE, generator=g)
        for i in range(len(x) // batch):
            rows = order[i * batch:(i + 1) * batch]
            loss = F.cross_entropy(net(change(x[rows], steps, g)), y[rows])
            optimiser.zero_grad(); loss.backward(); optimiser.step(); schedule.step()
    return net.eval()


@torch.inference_mode()
def scores(net, pictures):
    """The K numbers before softmax for every picture."""
    return torch.cat([net(tensor(pictures[i:i + 256])) for i in range(0, len(pictures), 256)]).cpu().numpy()


if __name__ == "__main__":
    net, x = small_network().eval(), torch.zeros(1, 3, 64, 64)
    print("picture                 ", tuple(x.shape[1:]))
    for i, layer in enumerate(net):
        x = layer(x)
        if isinstance(layer, (nn.MaxPool2d, nn.Linear)):
            print("scores                  " if i > 16 else f"after block {i // 4 + 1}           ", tuple(x.shape[1:]))
    print("numbers to learn        ", f"{sum(p.numel() for p in net.parameters()):,}")
