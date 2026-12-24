"""A box, and up to two correction clicks, on the test tables. The wish is known here, so there is one truth.

    python more_prompts.py one-1.pt three-1.pt one-2.pt three-2.pt one-3.pt three-3.pt
"""
import json
import sys

import numpy as np
import torch

import cups
import promptable as net
import simple

NAMES = {"china": ("cup",), "coffee": ("coffee", "cup"), "foam": ("foam", "coffee", "cup"), "plate": ("plate",), "spoon": ("spoon",)}


def sessions(clicks):
    """One session for every click and every mask it could mean."""
    return [(c, NAMES[c["place"]][k], v) for c in clicks for k, v in enumerate(c["valid"])]


@torch.no_grad()
def network(path, tables, todo, rounds=2):
    """IoU after the first click, after one and two corrections, and with a box instead."""
    model, arm = net.load(path), "one" if "one" in path.split("/")[-1] else "three"
    pictures = torch.from_numpy(np.stack([t[0] for t in tables])).permute(0, 3, 1, 2)
    features = [torch.cat(f) for f in zip(*(model.encoder(net.normal(p.to(net.device))) for p in pictures.split(50)))]
    spots, results = torch.Generator(net.device).manual_seed(0), []
    for start in range(0, len(todo), 200):
        some = todo[start:start + 200]
        rows = torch.tensor([c["table"] for c, _, _ in some], device=net.device)
        f = tuple(a[rows] for a in features)
        truth = torch.from_numpy(np.stack([v for _, _, v in some])).to(net.device)
        xy = torch.tensor([[[c["column"] + .5, c["row"] + .5]] for c, _, _ in some], device=net.device)
        kinds = torch.full((len(some), 1), net.WANTED, device=net.device)
        small, big, own = model.answer(f, xy, kinds)
        use = torch.tensor(net.outputs_in_use(arm, True), device=net.device)
        chosen, line = use[own[:, use].argmax(1)], torch.arange(len(some), device=net.device)
        earlier, marked = small[line, chosen], big[line, chosen] > 0
        found = [net.mask_iou(marked[:, None], truth)[:, 0]]
        for _ in range(rounds):
            new, kind = net.correction(marked, truth, spots)
            xy, kinds = torch.cat([xy, new[:, None]], 1), torch.cat([kinds, kind[:, None]], 1)
            small, big, _ = model.answer(f, xy, kinds, earlier[:, None])
            earlier, marked = small[:, 0], big[:, 0] > 0
            found.append(net.mask_iou(marked[:, None], truth)[:, 0])
        corners = torch.tensor([[net.CORNER_1, net.CORNER_2]], device=net.device).expand(len(some), -1)
        _, big, _ = model.answer(f, net.box_of(truth), corners)
        found.append(net.mask_iou(big[:, :1] > 0, truth)[:, 0])
        results.append(torch.stack(found, 1).cpu())
    return torch.cat(results).numpy()


def old_tools(tables, todo, settings):
    how, cut = settings["grow wanted"], settings["grabcut"]
    ready = [simple.prepare(t[0], how["smooth"], how["space"]) for t in tables]
    r, clicks, boxes = np.random.default_rng(0), [], []
    for c, _, truth in todo:
        mask, line = simple.grow(ready[c["table"]], c["row"], c["column"], how["value"]), []
        line.append(cups.iou(mask, truth))
        for _ in range(2):
            missing, extra = truth & ~mask, mask & ~truth
            wrong = missing if missing.sum() >= extra.sum() else extra
            if wrong.any():
                row, column = r.choice(np.argwhere(wrong))
                region = simple.grow(ready[c["table"]], row, column, how["value"])
                mask = mask | region if wrong is missing else mask & ~region
            line.append(cups.iou(mask, truth))
        clicks.append(line)
        box, picture = simple.box_of(truth), tables[c["table"]][0]
        boxes.append([cups.iou(m, truth) for m in (simple.fill_box(picture, box), simple.fill_ellipse(picture, box),
                                                   simple.grabcut(picture, box, cut["rounds"], cut["margin"]))])
    return np.array(clicks), np.array(boxes)


if __name__ == "__main__":
    tables = [cups.table(41, i) for i in range(400)]
    todo = sessions(cups.one_click_per_part(tables, 41))
    grown, boxes = old_tools(tables, todo, json.load(open("simple-settings.json")))
    lines = {"grown region": np.c_[grown, np.full((len(todo), 1), np.nan)]}
    for path in sys.argv[1:]:
        lines[path.split("/")[-1].removesuffix(".pt")] = network(path, tables, todo)
    for k, name in enumerate(("fill the box", "ellipse in the box", "GrabCut")):
        lines[name] = np.c_[np.full((len(todo), 3), np.nan), boxes[:, k]]
    wanted, pattern = np.array([n for _, n, _ in todo]), np.array([c["patterned"] for c, _, _ in todo])
    groups = [(n, p) for n in ("foam", "coffee", "cup", "plate", "spoon") for p in (False, True)]
    for column, title in enumerate(("first click", "after one correction", "after two corrections", "a box instead")):
        print(f"\nIoU with the wanted mask: {title}\n{'':22}" + "".join(f"{n + (' striped' if p else ' plain'):>15}" for n, p in groups))
        if not column:
            print(f"{'sessions':22}" + "".join(f"{((wanted == n) & (pattern == p)).sum():15}" for n, p in groups))
        for name, v in lines.items():
            if not np.isnan(v[0, column]):
                print(f"{name:22}" + "".join(f"{v[(wanted == n) & (pattern == p), column].mean():15.3f}" for n, p in groups))
