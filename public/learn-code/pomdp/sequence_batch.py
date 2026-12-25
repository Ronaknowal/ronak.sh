"""A batch of stored pieces: reset inside a piece, the last observation of a cut episode, padding, a lead-in.

No learning here. The function is the skeleton of a training step; the numbers below only test its silent bugs.
"""
from types import SimpleNamespace

import torch

UNITS, GAMMA = 4, 0.9


def run_pieces(cell, piece, lead_in):
    """Fields of piece, with time t first and piece i second:

    obs        what was seen before act t
    last_obs   what was seen after act t, if the episode or the piece ends there (else unused)
    begins     a new episode begins at t            terminated   act t really ended the task
    cut        last_obs is needed: the episode ended at t, either way, or the piece stops at t
    real       0 for padding                        h            memory at the start, one row per piece

    Returns the memory h_t, and the memory from which the value after act t is read.
    """
    h, now, after = piece.h, [], []
    for t in range(len(piece.obs)):
        h = torch.where(piece.begins[t, :, None], torch.zeros_like(h), h)  # a new episode begins empty
        with torch.set_grad_enabled(t >= lead_in):                         # a lead-in teaches nothing
            h = cell(piece.obs[t], h)
        now.append(h)
        with torch.no_grad():
            after.append(cell(piece.last_obs[t], h))                       # the OLD memory reads on; h stays
    following = [h.detach() for h in now[1:]] + [after[-1]]
    after = [torch.where(piece.cut[t, :, None], after[t], following[t]) for t in range(len(now))]
    return torch.stack(now), torch.stack(after)


def targets(value, piece, after):
    """reward + gamma * value of what follows; nothing follows a true ending."""
    return piece.reward + GAMMA * (1 - piece.terminated) * value(after)


def scored(piece, lead_in):
    """1 for the steps that enter the loss."""
    mask = piece.real.clone()
    mask[:lead_in] = 0
    return mask


def example(T=6):
    """Piece 0: an episode is truncated at step 2, a new one begins at step 3 and goes on after the piece.
    Piece 1: the task terminates at step 4; step 5 is padding."""
    draw = torch.Generator().manual_seed(1)
    flag = lambda *places: torch.tensor([[(t, i) in places for i in range(2)] for t in range(T)])
    return SimpleNamespace(
        obs=torch.randn(T, 2, 3, generator=draw), last_obs=torch.randn(T, 2, 3, generator=draw),
        reward=torch.ones(T, 2), begins=flag((3, 0)), terminated=flag((4, 1)).float(),
        cut=flag((2, 0), (5, 0), (4, 1)), real=1 - flag((5, 1)).float(), h=torch.randn(2, UNITS, generator=draw))


def changed(piece, name, place, new):
    """A copy of the piece with one entry replaced."""
    copy = SimpleNamespace(**vars(piece))
    setattr(copy, name, getattr(piece, name).clone())
    getattr(copy, name)[place] = new
    return copy


if __name__ == "__main__":
    torch.manual_seed(0)
    cell, lead_in = torch.nn.GRUCell(3, UNITS), 2
    value = lambda h: h.sum(-1)                        # a stand-in for a value head
    piece = example()
    now, after = run_pieces(cell, piece, lead_in)
    target = targets(value, piece, after)

    def alone(h, observations):                        # one episode by itself, step by step
        for x in observations:
            h = cell(x[None], h)
        return h[0]

    print("1. The memory is emptied where a new episode begins")
    new = alone(torch.zeros(1, UNITS), piece.obs[3:, 0])
    kept = run_pieces(cell, changed(piece, "begins", (3, 0), False), lead_in)[0]
    print("   second episode equals the same episode run alone:", torch.allclose(now[5, 0], new))
    print("   without the reset its last memory differs by up to", round((kept[5, 0] - new).abs().max().item(), 3))

    print("2. Value after the last step of an episode")
    old = alone(piece.h[:1], [*piece.obs[:3, 0], piece.last_obs[2, 0]])
    print("   truncated: read from the old episode's last observation:", torch.allclose(after[2, 0], old))
    wrong = piece.reward[2, 0] + GAMMA * value(now[3, 0])
    print(f"     target {target[2, 0]:.3f}; with the new episode's first observation it would be {wrong:.3f}")
    print(f"   terminated: target {target[4, 1]:.3f} = the reward {piece.reward[4, 1]:.3f}")
    end = alone(torch.zeros(1, UNITS), [*piece.obs[3:, 0], piece.last_obs[5, 0]])
    print("   end of the piece: read from one observation more:", torch.allclose(after[5, 0], end))

    print("3. Padding and lead-in stay out of the loss")
    mask = scored(piece, lead_in)
    print(f"   {int(mask.sum())} of {mask.numel()} steps are scored")

    def loss(piece, mask):
        now, after = run_pieces(cell, piece, lead_in)
        error = (value(now) - targets(value, piece, after)) ** 2           # a real loss goes here
        return (error * mask).sum() / mask.sum()

    nonsense = changed(piece, "obs", (5, 1), 100.0)
    print("   nonsense in the padding changes the loss by", (loss(nonsense, mask) - loss(piece, mask)).abs().item())
    everything = torch.ones_like(mask)
    print("                    and without the mask by", round((loss(nonsense, everything) - loss(piece, everything)).abs().item(), 3))

    piece.obs.requires_grad_(True)
    loss(piece, mask).backward()
    size = piece.obs.grad.abs().sum(-1)
    print("4. Size of the gradient at each input (rows: pieces, columns: steps)")
    for i in range(2):
        print("   piece", i, " ".join(f"{v:.3f}" for v in size[:, i]))
