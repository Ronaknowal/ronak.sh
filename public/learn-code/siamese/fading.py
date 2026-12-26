"""Practice task 7: a pond where each spot is missing from a photo with chance 0.15. One run, a few minutes."""
import numpy as np
import torch
from newts import make_newts, photos, H, W
from pose_rule import rule_table
from twin import embed, error_rates, train
from verify import questions


def fading_album(n, per_newt, seed, fade=0.15):
    rng = np.random.default_rng(seed)
    each = np.repeat(make_newts(n, rng), per_newt, axis=0)           # one copy of the newt for every photo
    each[:, :, 0] *= rng.random(each.shape[:2]) >= fade
    parts = [photos(each, np.arange(i, min(i + 1000, len(each))), rng) for i in range(0, len(each), 1000)]
    return np.concatenate(parts).reshape(n, per_newt, H, W)


if __name__ == "__main__":
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda": torch.cuda.set_per_process_memory_fraction(0.6)
    unseen = fading_album(200, 3, seed=501)
    who = np.repeat(np.arange(200), 2); own = who[:, None] == np.arange(200)[None]
    nets = {name: train(fading_album(1600, 8, seed=500, fade=f), device=device) for name, f in (("spots for life", 0.0), ("fading spots", 0.15))}
    tables = {f"network, album with {name}": questions(embed(net, unseen).reshape(200, 3, 32))[0] for name, net in nets.items()}
    tables["hand rule"] = rule_table(unseen[:, 1:3].reshape(-1, H, W), unseen[:, 0])
    for name, d in tables.items():
        print("%-38s equal error rate %.1f%%, right card nearest of 200: %.1f%%" % (name, 100 * error_rates(d[own], d[~own])[1], 100 * (d.argmin(1) == who).mean()))
