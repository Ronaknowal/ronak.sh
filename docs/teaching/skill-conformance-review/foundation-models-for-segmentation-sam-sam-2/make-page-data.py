"""Pictures and saved answers for the page. Run in a folder with three-1.pt, simple-settings.json, follow-settings.json,
scores-test.json:  python make-page-data.py <program folder> <promptable-saved.json>"""
import json, os, sys
P, OUT = sys.argv[1:3]; sys.path.insert(0, P)
import cv2, numpy as np, torch
import cups, simple, label, follow, promptable as net, score
torch.set_num_threads(4)
def rle(m):
    f = np.r_[False, m.ravel(), False]; edges = np.flatnonzero(np.diff(f.astype(np.int8)))
    if not len(edges): return ''
    runs = np.diff(np.r_[0, edges]); return ','.join(np.base_repr(int(x), 36).lower() for x in runs)
def png(name, a): cv2.imwrite(os.path.join(P, name), a[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 9])
saved = dict(masks={}); settings = json.load(open('simple-settings.json')); M = saved['masks']
first = lambda seed, want, start=0: next(i for i in range(start, 400) if want(i, cups.table(seed, i)))
def spot(m):                                             # the pixel farthest from the edge of a region
    d = cv2.distanceTransform(np.pad(m, 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]; r, c = np.unravel_index(d.argmax(), d.shape); return int(r), int(c)

# the opening picture: table 6 of seed 3 (chosen by eye before any training)
pic, ids, obj = cups.table(3, 6); png('cafe.png', pic); cup = next(m for k, m in obj if k == 'cup' and len(m) == 3)
levels = [np.isin(ids, cup[d:]) for d in (2, 1, 0)]
for n, m in zip(('foam', 'coffee', 'cup'), levels): M['cafe-' + n] = rle(m)
r, c = spot(levels[0]); x1, y1, x2, y2 = map(int, simple.box_of(levels[2])); r2, c2 = spot(levels[2] & ~levels[1])
rough = cv2.resize(cv2.resize(np.roll(levels[2], (2, -2), (0, 1)).astype(np.float32), (11, 11), interpolation=cv2.INTER_AREA), (64, 64)) > .5
M['cafe-rough'] = rle(rough); m = 3; side = max(x2 - x1, y2 - y1) + 2 * m
vx, vy = max(0, min(64 - side, x1 - m)), max(0, min(64 - side, y1 - m))
saved['cafe'] = dict(click=[c + .5, r + .5], **{'not': [c2 + .5, r2 + .5]}, box=[x1, y1, x2, y2], view=[vx, vy, side, side])

# grown regions on a plain and a patterned table
saved['grow'] = []; g = settings['grow three']
for i, index in enumerate((6, 3)):
    pic, ids, obj = cups.table(3, index); png(('cafe.png', 'striped.png')[i], pic); cup = next(m for k, m in obj if k == 'cup' and len(m) == 3)
    truth = np.isin(ids, cup[1:]); r, c = spot(ids == cup[1]); ready = simple.prepare(pic, g['smooth'], g['space']); res = []
    for j, t in enumerate(g['value']):
        got = simple.grow(ready, r, c, t); M[f'grow-{i}-{j}'] = rle(got); res.append(dict(tolerance=t, iou=round(cups.iou(got, truth), 4)))
    saved['grow'].append(dict(file=('cafe.png', 'striped.png')[i], click=[c + .5, r + .5], results=res))

model = net.load('three-1.pt')
@torch.no_grad()
def encoded(pic): return model.encoder(net.normal(torch.from_numpy(pic).permute(2, 0, 1)[None].to(net.device)))

# lab: four validation tables by a fixed rule
three = lambda t: any(k == 'cup' and len(m) == 3 for k, m in t[2]); spoon = lambda t: any(k == 'spoon' for k, _ in t[2])
rules = [('plain cup', 0, three), ('striped cup', 1, three), ('plain spoon', 0, spoon), ('striped spoon', 1, spoon)]
saved['clicks'] = []; used = set()
for n, (short, odd, want) in enumerate(rules):
    index = first(31, lambda i, t: i % 2 == odd and i not in used and want(t)); used.add(index); pic, ids, obj = cups.table(31, index); png(f'lab-{n}.png', pic)
    xy = torch.tensor([[[4. * c + 2, 4. * r + 2]] for r in range(16) for c in range(16)], device=net.device)
    with torch.no_grad(): _, big, own = model.answer(net.repeated(encoded(pic), 256), xy, torch.zeros((256, 1), dtype=torch.long, device=net.device))
    marked, own = (big[:, 1:] > 0).cpu().numpy(), own[:, 1:].cpu().numpy(); pool, answers = {}, []
    for q in range(256):
        rr, cc = 4 * (q // 16) + 2, 4 * (q % 16) + 2; place, valid = cups.valid_masks(ids, obj, rr, cc)
        kind = next((k for k, m in obj if ids[rr, cc] in m), None)
        answers.append(dict(place=place, names=[] if kind is None else [kind] if kind != 'cup' else ['foam', 'coffee', 'whole cup'][3 - len(valid):],
            masks=[pool.setdefault(rle(a), len(pool)) for a in marked[q]], own=[round(float(v), 3) for v in own[q]], pick=int(own[q].argmax()),
            iou=[[round(cups.iou(a, v), 3) for v in valid] for a in marked[q]] if valid else [[0], [0], [0]]))
    mine = [q for q in range(256) if answers[q]['place'] == ('foam' if n < 2 else 'spoon')]; start = mine[len(mine) // 2] if mine else 136
    kinds = [k if k != 'cup' else f"cup with {['nothing', 'coffee', 'coffee and foam'][len(m) - 1]} in it" for k, m in obj]
    saved['clicks'].append(dict(file=f'lab-{n}.png', short=short, index=index, name='A drawn table: ' + ', '.join(kinds), start=[start // 16, start % 16], masks=list(pool), answers=answers))
    print(short, 'validation table', index, kinds, 'different masks', len(pool))

# a correction: first patterned validation table with foam; the wish is the valid mask least like the delivered one
index = first(31, lambda i, t: i % 2 == 1 and three(t)); pic, ids, obj = cups.table(31, index); cup = next(m for k, m in obj if k == 'cup' and len(m) == 3)
r, c = spot(ids == cup[2]); f = encoded(pic); xy = torch.tensor([[[c + .5, r + .5]]], device=net.device)
with torch.no_grad():
    small, big, own = model.answer(f, xy, torch.zeros((1, 1), dtype=torch.long, device=net.device)); k = 1 + int(own[0, 1:].argmax()); a = (big[0, k] > 0).cpu().numpy()
    valid = [np.isin(ids, cup[d:]) for d in (2, 1, 0)]; w = int(np.argmin([cups.iou(a, v) for v in valid])); truth = valid[w]
    missing, extra = truth & ~a, a & ~truth; add = missing.sum() >= extra.sum(); r2, c2 = spot(missing if add else extra)
    xy2 = torch.tensor([[[c + .5, r + .5], [c2 + .5, r2 + .5]]], device=net.device)
    _, big2, _ = model.answer(f, xy2, torch.tensor([[0, 0 if add else 1]], device=net.device), small[:, k:k + 1]); b = (big2[0, 0] > 0).cpu().numpy()
png('correct.png', pic); M.update({'fix-first': rle(a), 'fix-truth': rle(truth), 'fix-second': rle(b), 'fix-wrong': rle(missing if add else extra)})
saved['correct'] = dict(index=index, wish=['foam', 'coffee', 'whole cup'][w], add=bool(add), click=[c + .5, r + .5], second=[c2 + .5, r2 + .5], iou=[round(cups.iou(a, truth), 3), round(cups.iou(b, truth), 3)]); print(saved['correct'])

# labelling: the first plain and the first patterned new table
limit = float(sys.argv[3]); saved['found'] = []
for i in (0, 1):
    pic, ids, obj = cups.table(51, i); png(f'found-{i}.png', pic); marked, own, stable, clicked = label.candidates(model, pic); keep = label.filtered(marked, own, stable, limit)
    truths = label.true_masks(ids, obj); table = label.judge(marked[keep], truths) if len(keep) else np.zeros((0, len(truths)))
    M.update({f'found-{i}-{j}': rle(marked[q].cpu().numpy()) for j, q in enumerate(keep)}); missed = [j for j in range(len(truths)) if not len(table) or table[:, j].max() < .75]
    M.update({f'missed-{i}-{j}': rle(truths[j][1]) for j in missed})
    saved['found'].append(dict(kept=[bool(table[j].max() >= .75) for j in range(len(keep))], missed=[[j, truths[j][0]] for j in missed], true=len(truths))); print('found', i, saved['found'][-1])

# clips: number 0 of each kind of the tuning set
how = json.load(open('follow-settings.json')); short = {'copy the first mask': 'copy', 'cut-out': 'cut', 'first': 'first', 'last': 'last', 'first + last 6': 'both'}
notes = dict(slide='the cup slides to the right.', turn='it also turns, and the light fades.', hide='a tray covers it in frames 6 to 9.', twin='an equal cup comes the other way.')
saved['clips'], saved['kinds'] = {}, []
for n, kind in enumerate(follow.KINDS):
    F, G = follow.clip(kind, np.random.default_rng([61, n, 0])); png(f'clip-{kind}.png', np.concatenate(list(F), 1)); clip = dict(truth=[rle(g) for g in G], answers={}, iou={})
    for m, s in short.items():
        A = follow.METHODS[m](F, G[0], **how[m]); clip['answers'][s] = [rle(a) for a in A]; clip['iou'][s] = [round(cups.iou(a, g), 3) if g.any() else None for a, g in zip(A, G)]
    saved['clips'][kind] = clip; saved['kinds'].append(dict(kind=kind, note=notes[kind], frames=[0, 5, 8, 15] if kind == 'hide' else [0, 5, 10, 15] if kind != 'twin' else [0, 6, 8, 15]))

# dots of the results drawing: best of three, equal wishes, and the other two scores
d = json.load(open('scores-test.json')); place = np.array([c['place'] for c in d['clicks']]); pat = np.array([c['patterned'] for c in d['clicks']])
saved['results'] = {m: [[None if np.isnan(np.array(v, float)[(place == p) & (pat == q), k]).all() else round(float(np.array(v, float)[(place == p) & (pat == q), k].mean()), 4) for k in range(5)] for p in cups.PLACES for q in (False, True)] for m, v in d['rows'].items()}
saved['runs'] = [1, 2, 3]; low = min(v[g][3] for m, v in saved['results'].items() if v[2][3] is not None for g in (2, 3, 4, 5)); saved['scale'] = float(np.floor(low * 10) / 10)
json.dump(saved, open(OUT, 'w'), separators=(',', ':')); print('bytes', os.path.getsize(OUT))
