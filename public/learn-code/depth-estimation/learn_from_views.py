"""Learn depth without depth labels: guess depth, predict the picture from a second view, compare.

The camera's true motion and focal length are GIVEN. That makes this easier than learning from ordinary video,
where a second network must also guess the motion, and it is the only reason why the answers are in metres.

python learn_from_views.py --second right      second camera 0.5 m to the right (a stereo pair)
python learn_from_views.py --second forward    the camera moved 1 m forward (two frames of a parked street)
python learn_from_views.py --second none       the same network, trained with depth labels
python learn_from_views.py --rules             only the rules, no training
"""
import argparse, json, time
import numpy as np
import torch
import torch.nn.functional as F
from road_scenes import CU, CV, FAR, H, W, views
from train_depth import DATA, DepthNet, contact_row, masked_loss, parts, picture_means, score

FOCAL = 90.0
MOVED = dict(right=(0.5, 0.0), forward=(0.0, 1.0))        # metres (right, forward)


def load(name, count, seed):
    path = DATA / f'views-{name}.npz'
    if not path.exists():
        DATA.mkdir(exist_ok=True)
        (first, right, forward), depths = views(count, seed)
        np.savez(path, first=first, right=right, forward=forward, depths=depths)
    return np.load(path)


def rebuild(source, depth, moved):
    """Predict picture 1 by reading picture 2 where each pixel's point would appear."""
    v, u = torch.meshgrid(torch.arange(H, device=depth.device).float(), torch.arange(W, device=depth.device).float(), indexing='ij')
    X, Y = (u - CU) / FOCAL * depth, (v - CV) / FOCAL * depth          # lift
    X2, Z2 = X - moved[0], (depth - moved[1]).clamp(min=0.1)           # move
    u2, v2 = FOCAL * X2 / Z2 + CU, FOCAL * Y / Z2 + CV                 # project
    inside = (u2 >= 0) & (u2 <= W - 1) & (v2 >= 0) & (v2 <= H - 1)
    # grid_sample with align_corners=True puts -1 and 1 at the first and last pixel centre
    grid = torch.stack([2 * u2 / (W - 1) - 1, 2 * v2 / (H - 1) - 1], -1)
    return F.grid_sample(source, grid, align_corners=True, padding_mode='border'), inside


def picture_error(a, b):
    """0.85 x (1 - SSIM) / 2 + 0.15 x absolute difference, with 3 x 3 windows."""
    mean = lambda x: F.avg_pool2d(F.pad(x, (1, 1, 1, 1), mode='reflect'), 3, 1)
    ma, mb = mean(a), mean(b)
    va, vb, vab = mean(a * a) - ma * ma, mean(b * b) - mb * mb, mean(a * b) - ma * mb
    ssim = (2 * ma * mb + 1e-4) * (2 * vab + 9e-4) / ((ma * ma + mb * mb + 1e-4) * (va + vb + 9e-4))
    return (0.85 * ((1 - ssim) / 2).clamp(0, 1) + 0.15 * (a - b).abs()).mean(1)


def smoothness(inverse, picture):
    """Neighbours should agree, except where the picture itself changes."""
    q = inverse / inverse.mean((1, 2), keepdim=True)
    across = (q[:, :, 1:] - q[:, :, :-1]).abs() * torch.exp(-(picture[..., 1:] - picture[..., :-1]).abs().mean(1))
    down = (q[:, 1:] - q[:, :-1]).abs() * torch.exp(-(picture[:, :, 1:] - picture[:, :, :-1]).abs().mean(1))
    return across.mean() + down.mean()


if __name__ == '__main__':
    ask = argparse.ArgumentParser()
    ask.add_argument('--second', choices=['right', 'forward', 'none'], default='right')
    ask.add_argument('--seed', type=int, default=0)
    ask.add_argument('--steps', type=int, default=2000)
    ask.add_argument('--save'); ask.add_argument('--keep')
    ask.add_argument('--rules', action='store_true', help='score only the rules, train nothing')
    a = ask.parse_args()
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    if device == 'cuda':
        torch.cuda.set_per_process_memory_fraction(0.6)
    else:
        torch.set_num_threads(4)
    data, test = load('train', 1600, 111), load('test', 200, 311)
    colour = lambda x: torch.from_numpy(x).permute(0, 3, 1, 2).float().to(device) / 255
    first = colour(data['first'])
    second = colour(data[a.second]) if a.second != 'none' else None
    depths = torch.from_numpy(data['depths']).to(device) if a.second == 'none' else None      # labels are loaded only here

    torch.manual_seed(a.seed)
    net = DepthNet().to(device)
    inverse_depth = lambda x: 1 / FAR + (0.5 - 1 / FAR) * torch.sigmoid(net(x - 0.5) - 4.3)   # between 2 and 80 m
    optimiser = torch.optim.AdamW(net.parameters(), 2e-3)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, 2e-3, a.steps)
    order = torch.Generator().manual_seed(a.seed)
    start = time.time()
    for _ in range(0 if a.rules else a.steps):
        rows = torch.randint(len(first), (16,), generator=order).to(device)
        inverse = inverse_depth(first[rows])
        if a.second == 'none':
            loss = masked_loss(-torch.log(inverse), depths[rows])
        else:
            guess, inside = rebuild(second[rows], 1 / inverse, MOVED[a.second])
            loss = (picture_error(first[rows], guess) * inside).sum() / inside.sum() + 1e-3 * smoothness(inverse, first[rows])
        optimiser.zero_grad(); loss.backward(); optimiser.step(); schedule.step()
    print('rules only' if a.rules else f'second view: {a.second}, seed {a.seed}, {a.steps} steps on {device}: {time.time() - start:.0f} s')

    net.eval()
    with torch.no_grad():
        guess = torch.cat([1 / inverse_depth(part) for part in colour(test['first']).split(50)]).cpu().numpy()
    truth, focals = test['depths'], np.full(len(guess), FOCAL)
    road, box = parts(truth, focals)
    train_road, train_box = parts(data['depths'], np.full(len(data['depths']), FOCAL))
    result = dict(network=score(guess, truth, focals))
    for rule, mask in [('row rule', train_road | train_box), ('box-row rule', train_box)]:      # fitted to depth labels
        rows = [np.median(data['depths'][:, r][mask[:, r]]) if mask[:, r].any() else np.nan for r in range(H)]
        rows = np.where(np.isfinite(rows), rows, np.median(data['depths'][mask]))
        result[rule] = score(np.broadcast_to(rows[None, :, None], truth.shape), truth, focals)
    if a.rules:
        del result['network']
    result['contact row'] = score(contact_row(box, focals), truth, focals)                    # told box pixels, f and height
    print('in metres, no alignment')
    print(f"{'mean |error| / depth':34s} {'road':>8s} {'boxes':>8s}")
    for who, r in result.items():
        print(f"  {who:32s} {r['road']:8.3f} {r['box']:8.3f}")
    if a.second != 'none' and not a.rules:
        # Does the point of a pixel still fall inside the second picture? Where it does not, the loss says nothing.
        v, u = np.mgrid[:H, :W]
        Z = np.where(road | box, truth, 8.0)
        X, Y = (u - CU) / FOCAL * Z - MOVED[a.second][0], (v - CV) / FOCAL * Z
        Z2 = np.maximum(Z - MOVED[a.second][1], 0.1)
        u2, v2 = FOCAL * X / Z2 + CU, FOCAL * Y / Z2 + CV
        seen = (u2 >= 0) & (u2 <= W - 1) & (v2 >= 0) & (v2 <= H - 1)
        error = np.abs(guess / Z - 1)
        result['left_the_picture'] = dict(road_share=float((~seen)[road].mean()))
        for name, mask in [('still inside picture 2', seen), ('outside picture 2', ~seen)]:
            result['left_the_picture'][name] = [picture_means(error, road & mask), picture_means(error, box & mask)]
            print(f"  network, {name:23s} {picture_means(error, road & mask):8.3f} {picture_means(error, box & mask):8.3f}")
        print(f"  {100 * (~seen)[road].mean():.0f}% of the labelled road pixels fall outside picture 2")
    if a.save:
        with open(a.save, 'a') as out:
            out.write(json.dumps(dict(second=a.second, seed=a.seed, steps=a.steps, device=device, scores=result)) + '\n')
    if a.keep:
        np.savez(a.keep, guess=guess[:12].astype(np.float32))
