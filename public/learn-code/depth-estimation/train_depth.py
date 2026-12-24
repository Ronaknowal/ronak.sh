"""Train a small network to read depth from one picture, and score it beside rules that never look at the picture.

python train_depth.py                                  one training run, scored on validation pictures
python train_depth.py --cameras mixed --labels canonical --seed 1 --test
python train_depth.py --steps 60                       a short trial, for a computer without a graphics card
python train_depth.py --cameras mixed --test --rules   only the rules, no training
"""
import argparse, json, time
from pathlib import Path
import numpy as np
import torch
from torch import nn
import torch.nn.functional as F
from road_scenes import CV, FAR, H, HEIGHT, W, dataset, road_depth

F0 = 90.0                                    # the canonical focal length, px
DATA = Path('depth-data')
TRAIN = dict(one=dict(count=1600, seed=102, f=90.0), mixed=dict(count=1600, seed=101), turning=dict(count=1600, seed=103, f=90.0, pitch=3.0))
CHECK = dict(mixed=dict(count=200, seed=201), one=dict(count=200, seed=202, f=90.0), turning=dict(count=200, seed=203, f=90.0, pitch=3.0))
# The same 200 scenes in every test set, seen through different cameras or at different tilts.
TEST = {**{f'f{f}': dict(count=200, seed=301, f=float(f)) for f in (60, 90, 120, 180)},
        'down3': dict(count=200, seed=301, f=90.0, turned=3.0), 'up3': dict(count=200, seed=301, f=90.0, turned=-3.0)}


def load(group, name):
    """Make a data set once, then read it from disk."""
    path = DATA / f'{group}-{name}.npz'
    if not path.exists():
        DATA.mkdir(exist_ok=True)
        images, depths, focals, tilts = dataset(**{'train': TRAIN, 'check': CHECK, 'test': TEST}[group][name])
        np.savez(path, images=images, depths=depths, focals=focals, tilts=tilts)
    with np.load(path) as saved:
        return saved['images'], saved['depths'], saved['focals'], saved['tilts']


def block(inside, outside, stride=1):
    return nn.Sequential(nn.Conv2d(inside, outside, 3, stride, 1), nn.GroupNorm(4, outside), nn.ReLU())


class DepthNet(nn.Module):
    """Encoder, decoder and skips. One number per pixel comes out, near log(10 m) before training."""
    def __init__(self):
        super().__init__()
        self.first = block(3, 16)
        self.down = nn.ModuleList(nn.Sequential(block(a, b, 2), block(b, b)) for a, b in [(16, 32), (32, 64), (64, 96), (96, 96)])
        self.place = nn.Parameter(torch.zeros(1, 96, 4, 6))          # lets the network know where it looks
        self.up = nn.ModuleList(block(a + b, c) for a, b, c in [(96, 96, 64), (64, 64, 48), (48, 32, 32), (32, 16, 16)])
        self.last = nn.Conv2d(16, 1, 1)

    def forward(self, picture):
        kept = [self.first(picture)]
        for step in self.down:
            kept.append(step(kept[-1]))
        x = kept.pop() + self.place
        for step in self.up:
            x = F.interpolate(x, scale_factor=2, mode='bilinear', align_corners=False)
            x = step(torch.cat([x, kept.pop()], 1))
        return self.last(x)[:, 0] + 2.3


def masked_loss(log_prediction, depth, lam=0.5):
    """Scale-invariant loss. Pixels without a label (sky, too far) add nothing."""
    known = depth < FAR
    g = torch.where(known, log_prediction - torch.log(torch.where(known, depth, 1.0)), 0.0)
    count = known.sum((1, 2))
    return ((g ** 2).sum((1, 2)) / count - lam * (g.sum((1, 2)) / count) ** 2).mean()


def as_input(images, device):
    return torch.from_numpy(images).permute(0, 3, 1, 2).float().to(device) / 255 - 0.5


def train(cameras, labels, seed, steps, device):
    images, depths, focals, _ = load('train', cameras)
    images, depths, focals = as_input(images, device), torch.from_numpy(depths).to(device), torch.from_numpy(focals).to(device)
    torch.manual_seed(seed)
    net = DepthNet().to(device)
    optimiser = torch.optim.AdamW(net.parameters(), 2e-3)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, 4e-3, steps)
    order = torch.Generator().manual_seed(seed)
    for _ in range(steps):
        rows = torch.randint(len(images), (16,), generator=order).to(device)
        depth = depths[rows]
        if labels == 'canonical':
            depth = torch.where(depth < FAR, depth * (F0 / focals[rows])[:, None, None], torch.inf)
        loss = masked_loss(net(images[rows]), depth)
        optimiser.zero_grad(); loss.backward(); optimiser.step(); schedule.step()
    return net.eval()


@torch.no_grad()
def predict(net, images, focals, labels, device):
    out = torch.cat([net(part).exp() for part in as_input(images, device).split(50)]).cpu().numpy()
    return out * (focals / F0)[:, None, None] if labels == 'canonical' else out


def parts(depths, focals, tilts=0.0):
    """Masks of labelled road pixels and labelled box pixels."""
    road = np.stack([np.repeat(road_depth(f, tilt)[:, None], W, 1) for f, tilt in zip(focals, np.broadcast_to(tilts, len(focals)))])
    known = depths < FAR
    on_road = known & (np.abs(np.where(known, depths, 0) / road - 1) < 0.005)
    return on_road, known & ~on_road


def picture_means(values, mask):
    """Mean inside the mask for each picture, then the mean over pictures that have such pixels."""
    count = mask.sum((1, 2)); some = count > 0
    return float((np.where(mask, values, 0).sum((1, 2))[some] / count[some]).mean())


def score(prediction, depths, focals, tilts=0.0):
    road, box = parts(depths, focals, tilts)
    safe = np.where(road | box, depths, 1.0)
    relative, ratio = np.abs(prediction / safe - 1), prediction / safe
    return dict(road=picture_means(relative, road), box=picture_means(relative, box), all=picture_means(relative, road | box),
                ratio_road=float(np.median(ratio[road])), ratio_box=float(np.median(ratio[box])))


def rules(cameras, labels):
    """Two rules fitted to training labels: the median depth of each row, and the same using box pixels only."""
    _, depths, focals, tilts = load('train', cameras)
    road, box = parts(depths, focals, tilts)
    scaled = np.where(road | box, depths, 1.0) * ((F0 / focals)[:, None, None] if labels == 'canonical' else 1)
    out = {}
    for name, mask in [('row rule', road | box), ('box-row rule', box)]:
        rows = [np.median(scaled[:, r][mask[:, r]]) if mask[:, r].any() else np.nan for r in range(H)]
        out[name] = np.where(np.isfinite(rows), rows, np.median(scaled[mask]))
    return out


def contact_row(box, focals):
    """Depth from the row where a box meets the road. Must be told the box pixels, f and the camera's height.

    In each column the lower edge of the lowest box pixel is taken as the contact. Road pixels use their own row.
    """
    v = np.arange(H, dtype=float)[None, :, None]
    low = np.where(box, np.where(box, v, -1).max(1, keepdims=True) + 0.5, v)
    return np.where(low > CV, np.asarray(focals)[:, None, None] * HEIGHT / np.maximum(low - CV, 1e-6), FAR).clip(max=FAR)


def trained_range(cameras):
    """Smallest and largest canonical depth of a labelled box pixel in the training pictures."""
    _, depths, focals, tilts = load('train', cameras)
    _, box = parts(depths, focals, tilts)
    canonical = (depths * (F0 / focals)[:, None, None])[box]
    return float(canonical.min()), float(canonical.max())


def range_report(prediction, depths, focals, limits):
    """Box scores where the canonical depth lies inside the range seen in training, and where it is nearer."""
    _, box = parts(depths, focals)
    safe = np.where(box, depths, 1.0)
    canonical, relative, ratio = safe * (F0 / focals)[:, None, None], np.abs(prediction / safe - 1), prediction / safe
    out = {}
    for name, mask in [('inside', box & (canonical >= limits[0]) & (canonical <= limits[1])), ('nearer', box & (canonical < limits[0]))]:
        out[name] = dict(error=picture_means(relative, mask), ratio=float(np.median(ratio[mask])), share=float(mask.sum() / box.sum()),
                         pictures=int(mask.any((1, 2)).sum()), each=[float(relative[i][m].mean()) if m.any() else None for i, m in enumerate(mask)])
    return out


def turned_reading(depths, pitch):
    """What a level camera's road rule would read at the row where an object at this depth touches the road."""
    down = (HEIGHT / depths - np.sin(pitch)) / np.cos(pitch)
    return np.where(down > 0, HEIGHT / np.where(down > 0, down, 1), np.inf)


def tilt_report(prediction, depths, focals, pitch):
    """Median reading / truth for pixels 5 to 12 m away, beside what the row alone predicts."""
    out = {}
    for name, mask in zip(('road', 'box'), parts(depths, focals, pitch)):
        mask = mask & (depths > 5) & (depths < 12)
        out[name] = float(np.median((prediction / np.where(mask, depths, 1))[mask]))
        out[name + '_row_predicts'] = float(np.median((turned_reading(np.where(mask, depths, 8), pitch) / np.where(mask, depths, 1))[mask]))
    return out


if __name__ == '__main__':
    ask = argparse.ArgumentParser()
    ask.add_argument('--cameras', choices=list(TRAIN), default='one')
    ask.add_argument('--labels', choices=['metric', 'canonical'], default='metric')
    ask.add_argument('--seed', type=int, default=0)
    ask.add_argument('--steps', type=int, default=2800)
    ask.add_argument('--test', action='store_true', help='score on the test sets instead of the validation pictures')
    ask.add_argument('--save', help='append the scores to this file, one JSON record a line')
    ask.add_argument('--keep', help='store the predictions of every set in this .npz file')
    ask.add_argument('--weights', help='store the trained weights in this file')
    ask.add_argument('--rules', action='store_true', help='score only the rules, train nothing')
    a = ask.parse_args()
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    if device == 'cuda':
        torch.cuda.set_per_process_memory_fraction(0.6)
    else:
        torch.set_num_threads(4)
    load('train', a.cameras)
    start = time.time()
    if a.rules:
        print(f'cameras {a.cameras}, labels {a.labels}: rules only')
    else:
        net = train(a.cameras, a.labels, a.seed, a.steps, device)
        print(f'cameras {a.cameras}, labels {a.labels}, seed {a.seed}, {a.steps} steps on {device}: {time.time() - start:.0f} s')
        if a.weights:
            torch.save(net.state_dict(), a.weights)
    print('in metres, no alignment        mean |error| / depth       median reading / truth')
    print('  test     method                  road    boxes            road    boxes')
    record, kept = dict(cameras=a.cameras, labels=a.labels, seed=a.seed, steps=a.steps, device=device, sets={}), {}
    fitted, limits = rules(a.cameras, a.labels), trained_range(a.cameras)
    for name in (TEST if a.test else CHECK):
        if not a.test and name != a.cameras:
            continue
        images, depths, focals, tilts = load('test' if a.test else 'check', name)
        pitch = np.radians(TEST[name].get('turned', 0.0)) if a.test else 0.0
        by_camera = (focals / F0)[:, None, None] if a.labels == 'canonical' else np.ones((len(focals), 1, 1))
        guesses = {} if a.rules else {'network': predict(net, images, focals, a.labels, device)}
        _, box = parts(depths, focals, tilts)
        guesses = {**guesses,
                   **{rule: np.broadcast_to(rows[None, :, None], depths.shape) * by_camera for rule, rows in fitted.items()},
                   'contact row': contact_row(box, focals), 'contact, f = 90': contact_row(box, np.full(len(focals), F0))}
        record['sets'][name] = {}
        for who, guess in guesses.items():
            s = record['sets'][name][who] = score(guess, depths, focals, tilts)
            if pitch:
                s['tilt'] = tilt_report(guess, depths, focals, pitch)
            print(f"  {name:8s} {who:17s} {s['road']:10.3f} {s['box']:8.3f} {s['ratio_road']:15.2f} {s['ratio_box']:8.2f}")
        if a.rules:
            continue
        if name == 'f180':
            split = record['sets'][name]['range'] = range_report(guesses['network'], depths, focals, limits)
            print(f'  {name:8s} network on boxes, by canonical depth; training boxes had {limits[0]:.2f} to {limits[1]:.2f} m')
            for part, r in split.items():
                print(f"  {name:8s}   {part} {'the range' if part == 'inside' else 'than that'}: error {r['error']:.3f}, reading / truth {r['ratio']:.2f}, {100 * r['share']:.0f}% of box pixels, {r['pictures']} pictures")
        if pitch:
            t = record['sets'][name]['network']['tilt']
            print(f"  {name:8s} network, boxes 5 to 12 m away: median reading / truth {t['box']:.2f}; the row alone predicts {t['box_row_predicts']:.2f}")
        kept[name] = guesses['network'].astype(np.float32)
    if a.save:
        with open(a.save, 'a') as out:
            out.write(json.dumps(record) + '\n')
    if a.keep:
        np.savez(a.keep, **kept)
