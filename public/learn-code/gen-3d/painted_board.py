"""Two scenes with the same front picture: a head, and a flat board painted with it."""
import json

import torch

from head_critic import HELD_OUT
from head_scene import N, make_head, pictures, render

generator = torch.Generator().manual_seed(5)
head = make_head(generator)
front = render(*head, torch.tensor([0]))[0][0]                     # 16 x 16, what camera 0 sees

density, grey = torch.zeros(N, N, N), torch.zeros(N, N, N)
image = front.flip(0)                                              # row 0 of the grid is the bottom
density[8] = 30.0 * (image > 0.02)                                 # one layer of the grid, facing the camera
grey[8] = image
board = (density, grey)

# The grid has corners at the ends of the cube and pixels have centres, so the first
# picture of the board is slightly soft. Repaint the board until its front matches.
paint = grey.clone().requires_grad_()
thick = density.clone().requires_grad_()
adam = torch.optim.Adam([paint, thick], lr=0.02)
layer = torch.zeros(N, N, N)
layer[8] = 1.0
for _ in range(1500):
    loss = ((render(thick.clamp(min=0) * layer, paint.clamp(0, 1), torch.tensor([0]))[0][0] - front) ** 2).mean()
    adam.zero_grad()
    loss.backward()
    adam.step()
board = ((thick.clamp(min=0) * layer).detach(), paint.clamp(0, 1).detach())

a, b = pictures([head, board])
typical = torch.cdist(HELD_OUT[:, 0], HELD_OUT[:, 0])[torch.triu(torch.ones(40, 40), 1) == 1].mean() / 16
print(f"two different heads, seen from the front, differ by {typical:.3f} (RMS per pixel, scale -1 to 1)")
print("camera (degrees)   head against painted board")
for view in (0, 1, 2, 3, 4, 8):
    print(f"{view * 22.5:16.1f}   {((a[view] - b[view]) ** 2).mean().sqrt():.3f}")
as_bytes = lambda p: ((p.clamp(-1, 1) + 1) * 127.5).round().int().tolist()
with open("board.json", "w") as f:
    json.dump({"head": [as_bytes(a[v]) for v in range(0, 5)], "board": [as_bytes(b[v]) for v in range(0, 5)]}, f, separators=(",", ":"))
