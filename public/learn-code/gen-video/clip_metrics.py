"""Four damaged copies of real clips, judged by what a frame shows and by how the clip moves.

Every row starts from clips of the same held-out digits. The reference is a second set of clips of these
digits with other starts and directions, so the first row says how large each distance is for good clips.
Reads or trains judges.pt, writes clip-metrics.json.
"""
import json

import torch

from clip_core import load_split, make_clips, motion_scores
from judges import frame_features, frechet, load_judges, named_digit, sets_off

frame, motion = load_judges()
_, (digits, labels) = load_split()
n = len(digits)
g = torch.Generator().manual_seed(3)
start, way = torch.randint(5, (n,), generator=g), 2 * torch.randint(2, (n,), generator=g) - 1
clips, places = make_clips(digits, start=start, way=way)
reference, _ = make_clips(digits, generator=g)

order = torch.stack([torch.randperm(8, generator=g) for _ in range(n)])
shuffled = clips[torch.arange(n)[:, None], order]
same = [torch.nonzero(labels == y)[:, 0] for y in labels]       # other images of the same digit
swapped = torch.empty_like(clips)                               # the same motion, a new drawing in every frame
for f in range(8):
    pick = torch.stack([s[torch.randint(len(s), (1,), generator=g)[0]] for s in same])
    swapped[:, f] = make_clips(digits[pick], start=start, way=way)[0][:, f]
grey = clips * 0.7 - 0.3                                        # white becomes a light grey, black stays

rows = {"real clips": clips, "frozen on frame 1": clips[:, :1].expand(-1, 8, -1, -1), "frames in random order": shuffled,
        "a new drawing in every frame": swapped, "whites dimmed": grey}
print(f"frame reader, digit named in real held-out frames: {named_digit(frame, clips, labels):.3f}")
print(f"motion reader, first direction named in real held-out clips: {float((motion(clips).argmax(1) == sets_off(places)).float().mean()):.3f}\n")
print(f"{'':<30} {'flicker':>8} {'distance':>9} {'one-pixel':>10} {'frame':>9} {'motion':>9}")
print(f"{'':<30} {'':>8} {'per frame':>9} {'moves':>10} {'Frechet':>9} {'Frechet':>9}")
out = {"rows": {}, "shown": {}}
seen = int(torch.nonzero(labels == 3)[0])                       # the clip that the page draws
with torch.no_grad():
    for name, x in rows.items():
        s = motion_scores(x)
        s["frame"] = frechet(frame_features(frame, x), frame_features(frame, reference))
        s["motion"] = frechet(motion.body(x), motion.body(reference))
        out["rows"][name] = {k: round(v, 4) for k, v in s.items()}
        out["shown"][name] = "".join(f"{v:x}" for v in ((x[seen] + 1) * 7.5).round().int().reshape(-1).tolist())
        print(f"{name:<30} {s['flicker']:>8.3f} {s['distance']:>9.2f} {s['one_pixel']:>10.3f} {s['frame']:>9.2f} {s['motion']:>9.2f}")
with open("clip-metrics.json", "w") as file:
    json.dump(out, file, separators=(",", ":"))
