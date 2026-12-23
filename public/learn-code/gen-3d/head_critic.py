"""An exact 2D critic for pictures of the small scenes, and score distillation against it.

The critic knows 40 heads and 40 pots, each photographed from 16 directions. Its data are
those 1,280 pictures with a little noise (standard deviation 0.1 per pixel), so the best
possible noise guess at every noise level is a formula: no network, no training error."""
import torch
from torch.nn import functional as F

from ddpm_core import Schedule, linear_betas
from head_scene import VIEWS, X, Y, Z, make_head, make_pot, pictures, render

BLUR = 0.1
ANGLE = torch.minimum(torch.arange(VIEWS), VIEWS - torch.arange(VIEWS))   # 0 front ... 8 back
FRONT, BACK = ANGLE <= 2, ANGLE >= 6                                      # within 45 degrees
alpha_bar = Schedule(linear_betas(1000)).alpha_bar.float()

g = torch.Generator().manual_seed(0)
HEADS = pictures([make_head(g) for _ in range(40)])
POTS = pictures([make_pot(g) for _ in range(40)])
HELD_OUT = pictures([make_head(g) for _ in range(40)])                    # never shown to the critic
KNOWN = torch.cat([HEADS, POTS]).flatten(0, 1)
IS_HEAD = torch.arange(len(KNOWN)) < 40 * VIEWS
VIEW_OF = torch.arange(VIEWS).repeat(80)


def picture_weights(views, told, wrong=0.95, fronts=0.75):
    """How often each known picture appears under the prompt "a head", for each camera.

    told = "exact":   the prompt also names the camera direction, correctly
    told = "sloppy":  the same, but of the pictures labelled as a back view, a share
                      `wrong` really shows the front (turned by 180 degrees)
    told = "nothing": no direction; a share `fronts` of the pictures are front views"""
    if told == "nothing":
        share = torch.where(FRONT, fronts / FRONT.sum(), (1 - fronts) / (~FRONT).sum())
        w = share[VIEW_OF].expand(len(views), -1)
    else:
        same = (VIEW_OF == views[:, None]).float()
        turned = (VIEW_OF == ((views + 8) % VIEWS)[:, None]).float()
        q = torch.where(BACK[views], wrong if told == "sloppy" else 0.0, 0.0)[:, None]
        w = (1 - q) * same + q * turned
    return w


def noise_guess(z, ab, w):
    """The best noise guess for data that are the known pictures with weights w."""
    v = ab * BLUR ** 2 + 1 - ab
    logit = (ab.sqrt() * (z @ KNOWN.T) - 0.5 * ab * KNOWN.square().sum(1)) / v + w.log()
    guess = logit.softmax(1) @ KNOWN
    return (1 - ab).sqrt() * (z - ab.sqrt() * guess) / v


def distil(told="exact", scale=1.0, lo=20, hi=980, steps=600, seed=0, wrong=0.95, fronts=0.75, keep=(), batch=4):
    """Score distillation sampling on one 16 x 16 x 16 scene. Returns {step: (density, grey)}."""
    torch.manual_seed(seed)
    ball = ((0.6 - (X ** 2 + Y ** 2 + Z ** 2).sqrt()) * 10 + 0.1 * torch.randn_like(X)).requires_grad_()
    tone = (0.1 * torch.randn_like(X)).requires_grad_()
    scene = lambda: (F.softplus(ball), tone.sigmoid())
    adam, saved = torch.optim.Adam([ball, tone], lr=0.05), {}
    for step in range(steps + 1):
        if step in keep or step == steps:
            saved[step] = tuple(part.detach().clone() for part in scene())
        views = torch.randint(0, VIEWS, (batch,))
        x = render(*scene(), views)[0].flatten(1) * 2 - 1                # 1. pictures of the scene
        ab = alpha_bar[torch.randint(lo, hi + 1, (batch,))][:, None]
        eps = torch.randn_like(x)
        z = (ab.sqrt() * x + (1 - ab).sqrt() * eps).detach()              # 2. add noise
        w = picture_weights(views, told, wrong, fronts)
        asked = noise_guess(z, ab, w * IS_HEAD)                           # 3. ask the critic
        anything = noise_guess(z, ab, w) if scale != 1 else asked
        guess = anything + scale * (asked - anything)
        update = (1 - ab) * (guess - eps)                                 # 4. weighted residual
        adam.zero_grad()
        x.backward(update / batch)                                        # 5. through the renderer only
        adam.step()
    return saved


def looks_like_front(images):
    """Judge: is the nearest picture among the critic's heads a front view? (n,) and its distance."""
    d = torch.cdist(images, HEADS.flatten(0, 1)) / images.shape[1] ** 0.5
    near = d.min(1)
    return FRONT[VIEW_OF[:640][near.indices]], near.values
