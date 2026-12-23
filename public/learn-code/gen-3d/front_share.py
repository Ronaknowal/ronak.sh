"""The critic is told nothing about the camera. How does its share of front pictures matter?"""
from head_critic import distil, looks_like_front
from head_scene import pictures

print("share of front pictures   directions (of 16) that look like a front, seeds 0 1 2")
for fronts in (5 / 16, 0.5, 0.6, 0.75, 0.9):
    counts = [int(looks_like_front(pictures([distil("nothing", fronts=fronts, seed=s)[600]])[0])[0].sum()) for s in range(3)]
    print(f"{fronts:23.2f}   " + " ".join(f"{c:2d}" for c in counts), flush=True)
