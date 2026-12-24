"""Pictures and networks for the drawings and labs of the lesson. Run in the programme folder, after the runs:
python -B export-page-data.py <programme folder> <target folder> <check file> <list of crop pictures>"""
import base64, json, sys
from pathlib import Path
import numpy as np, torch
from PIL import Image
code, out = Path(sys.argv[1]), Path(sys.argv[2]); sys.path.insert(0, str(code)); out.mkdir(exist_ok=True)
import os; os.chdir(code)
from shelf import KINDS, WORK, load, make_set, new_object, new_session, draw
from network import small_network
from choices import POLICY
from network import POLICIES


def sheet(pictures, name, columns, **save):
    pictures = list(pictures); rows = -(-len(pictures) // columns)
    big = np.zeros((rows * 64, columns * 64, 3), "uint8")
    for i, p in enumerate(pictures): big[i // columns * 64:i // columns * 64 + 64, i % columns * 64:i % columns * 64 + 64] = p
    Image.fromarray(big).save(out / name, **save); print(name, len(pictures), (out / name).stat().st_size)


def weights(state, name, classes):
    net = small_network(classes); net.load_state_dict(torch.load(state, map_location="cpu")); net.eval(); parts = []
    for i in range(4):
        conv, bn = net[4 * i], net[4 * i + 1]; g = bn.weight / (bn.running_var + bn.eps).sqrt()
        parts += [conv.weight * g[:, None, None, None], bn.bias - bn.running_mean * g]
    parts += [net[-1].weight, net[-1].bias]
    a = np.concatenate([p.detach().numpy().ravel() for p in parts]).astype("<f2")
    (out / name).write_text(json.dumps(dict(float16=base64.b64encode(a.tobytes()).decode())))        # text, because download managers catch .bin files
    print(name, a.size, (out / name).stat().st_size)
    return net


T = lambda x: (torch.from_numpy(np.asarray(x)).permute(0, 3, 1, 2).float() / 255 - .5) / .25
check = {}
a, v = load("train-A"), load("validation")
pick = [i for k in range(5) for j in range(8) for i in np.flatnonzero(a["object"] == 1000 * k + j)[:5]]
sheet(a["x"][pick], "split.webp", 20, quality=88, method=6)

# crop lab: validation pictures, with the pixels that change when the handle is taken away
def redraw(row):
    """Draw the picture again: without its handle (a mug as a tumbler) and without the object. Same random numbers, so nothing else moves."""
    code = int(v["object"][row]); k, j, photo = code // 1000, code % 1000, int(np.flatnonzero(v["object"] == code).tolist().index(row))
    g = np.random.default_rng([201, k, j]); o, s = new_object(KINDS[k], g), new_session(g, "validation"); bare = dict(o, kind="tumbler")
    twin = lambda: (h := np.random.default_rng(), setattr(h.bit_generator, "state", g.bit_generator.state))[0]
    for i in range(photo + 1):
        h1, h2 = twin(), twin()
        x, _ = draw(o, s, g); y, _ = draw(bare, s, h1); z, _ = draw(o, s, h2, show_object=False)
    assert (x == v["x"][row]).all()
    moved = lambda q: np.abs(x.astype(int) - q).max(2) > 12
    return (np.flatnonzero(moved(y).ravel()).tolist() if KINDS[k] == "mug" else []), np.flatnonzero((moved(z)).sum(1) > 5)


chosen = json.loads(sys.argv[4])          # [[row, "name on the page"], ...]
net = weights(WORK / f"network-A-0-{list(POLICIES).index(POLICY)}.pt", "network-five.json", 5)
rows = [r for r, _ in chosen]
sheet(v["x"][rows], "crop.webp", len(rows), lossless=True)
check["five"] = net(T(v["x"][rows])).detach().numpy().round(3).tolist()
crops = []
for r, name in chosen:
    h, ys = redraw(r)
    crops.append(dict(name=name, kind=int(v["y"][r]), middle=round(float(ys.min() + ys.max() + 1) / 2, 1), handle=h))
check["crops"] = crops

# swap lab
HOME = {"mug": "brick", "tumbler": "gravel"}; sets = []
for surface in ("brick", "gravel"):
    for show in (True, False):
        s = make_set("test", 6, 1, 331, ["mug", "tumbler"], lambda k, j: surface, show_object=show); sets.append(s["x"] if show else s["x"][:6])
pictures = np.concatenate(sets); sheet(pictures, "swap.webp", 6, lossless=True)      # rows: mug, tumbler, nothing on brick; then on gravel
for name in ("tied", "mixed"):
    check[name] = weights(WORK / f"shortcut-{name}-A.pt", f"network-{name}.json", 2)(T(pictures)).detach().numpy().round(3).tolist()
Path(sys.argv[3]).write_text(json.dumps(check))
