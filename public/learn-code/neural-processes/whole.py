"""Feeding guesses back: draw one hidden place from its bell, add it to the readings, ask again.
    python whole.py RUN     attentive network, fault nights, random order and early to late"""
import json, sys, time
import numpy as np
import torch
from van import G, exact, lost, nights, pick_readings, whole_nights
from networks import HEADS, PLACES, layers, bell
from score import chance, chance_marks, new_nights, one_run, rounded


def feed_back(W, idx, y, draws, order, rng):
    """One network. Features of a reading never change, so each is computed once. Returns (nights, draws, 41)."""
    n, k = idx.shape
    S = n * draws
    known, value = np.repeat(idx, draws, 0), np.repeat(y, draws, 0)
    night = np.empty((S, G))
    np.put_along_axis(night, known, value, 1)
    rank = rng.random((S, G)) if order == 'random' else np.tile(np.arange(G, dtype=float), (S, 1))
    np.put_along_axis(rank, known, 99.0, 1)
    todo = np.argsort(rank, 1)[:, :G - k]
    with torch.no_grad():
        match = layers(W['key'], PLACES[None])[0].reshape(G, HEADS, -1)          # one row per place
        def features(place, v):
            return layers(W['encoder'], torch.cat([PLACES[torch.tensor(place)], torch.tensor(v, dtype=torch.float32)[..., None]], -1)[None])[0]
        d = match.shape[-1]
        F = torch.empty(S, G, HEADS, d)
        F[:, :k] = features(known, value).reshape(S, k, HEADS, d)
        places = torch.tensor(np.concatenate([known, todo], 1))
        closeness = torch.einsum('ahd,bhd->abh', match, match) / d ** 0.5
        for j in range(k, G):
            now = places[:, j]
            w = torch.softmax(closeness[now[:, None], places[:, :j]], 1)
            r = layers(W['out'], torch.einsum('sjh,sjhd->shd', w, F[:, :j]).reshape(1, S, -1))
            m, s = bell(layers(W['decoder'], torch.cat([r, PLACES[now][None]], -1)))
            v = m[0].numpy() + s[0].numpy() * rng.normal(size=S)
            night[np.arange(S), now.numpy()] = v
            F[:, j] = features(now.numpy(), v).reshape(S, HEADS, d)
    return night.reshape(n, draws, G)


if __name__ == '__main__':
    run, began, out = int(sys.argv[1]), time.process_time(), {}
    W = one_run(torch.load('saved/attentive-fault-runs5-steps8000-width64.pt'), run)
    for k in (2, 3, 10):
        Y, idx, y = (a[:200] for a in new_nights('fault', k))
        rng = np.random.default_rng([94, run, k])
        truth = np.concatenate([chance(whole_nights(np.random.default_rng([93, k, i]), exact(idx[i:i + 50], y[i:i + 50], 'fault'), 2000)) for i in range(0, 200, 50)])
        rows = {'100 draws of the exact answer': chance_marks(rng.binomial(100, truth) / 100, truth, lost(Y))}
        for order in ('random', 'early to late'):
            p = np.concatenate([chance(feed_back(W, idx[i:i + 25], y[i:i + 25], 100, order, rng)) for i in range(0, 200, 25)])
            rows[order] = chance_marks(p, truth, lost(Y))
        out[str(k)] = rows
        print(k, {a: round(float(b['distance']), 3) for a, b in rows.items()}, round(time.process_time() - began), 's', flush=True)
    json.dump(rounded(out), open(f'runs/fed-back-{run}.json', 'w'))
