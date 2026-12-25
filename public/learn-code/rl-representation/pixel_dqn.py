"""DQN from pictures, with changed pictures and a matching task as parts that can be switched on.

Several independent runs are trained side by side: the first axis of every array is the run.
Each run has its own weights, stored steps and random numbers.
"""
import os
os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
import torch
import torch.nn.functional as F

from changes import DIAGONAL, EXCHANGE, MIRROR, SHIFTS, shift
from pond import BERRY_COL, BERRY_ROW, BEST, DISTANCE, DUCK_COL, DUCK_ROW, GAMMA, LIMIT, NEXT, Q, STARTS, STATES
from pond import picture, share_of_best_return

torch.set_num_threads(1)
STILL = SHIFTS.index((0, 0))


def window_places(side, stride):
    """For every 3 x 3 window of a side x side picture: the numbers of its nine places."""
    corners = [(y, x) for y in range(0, side - 2, stride) for x in range(0, side - 2, stride)]
    return torch.tensor([[(y + j) * side + x + i for j in range(3) for i in range(3)] for y, x in corners])


FIRST, SECOND = window_places(9, 1), window_places(7, 2)         # 49 windows and 9 windows
# Every picture and its eight one-pixel shifts, made once by moving pixels: (shift, state, 9 * 9, colour).
PIXELS = torch.tensor(np.stack([[shift(picture(s), *k) for s in STATES] for k in SHIFTS]).reshape(9, 625, 81, 3))
WINDOWS = PIXELS[:, :, FIRST].reshape(9, 625, 49 * 27)           # cut once into the windows of the first layer
TRUE_STATE = torch.tensor(np.stack([DUCK_ROW, DUCK_COL, BERRY_ROW, BERRY_COL], 1) / 2 - 1, dtype=torch.float32)

DEFAULTS = dict(
    stored_steps=1000, updates=3000, playing=False, steps=6000, learning_starts=200, epsilon_steps=3000,
    batch=32, copy_every=100, check_every=500, input="pixels", change="none", target_views=1, value_views=1,
    matching=0.0, slow_encoder_rate=0.05)


# ---------- the network: encoder (picture -> 32 features) and head (features -> 4 values)
ENCODER = {"pixels": {"conv1": (27, 6), "conv2": (54, 12), "features": (108, 32)},
           "state": {"dense1": (4, 64), "features": (64, 32)}}
HEAD = {"hidden": (32, 64), "values": (64, 4)}


def first_weights(rngs, input):
    w = {}
    for name, (inputs, outputs) in (ENCODER[input] | HEAD).items():
        size = (1.7 if name[:4] in ("conv", "dens") else 1.0) / np.sqrt(inputs)
        w[name] = np.stack([rng.uniform(-size, size, (inputs, outputs)) for rng in rngs])
        w[name + "_bias"] = np.zeros((len(rngs), 1, outputs))
    size = 1 / np.sqrt(32)
    w["match_matrix"] = np.stack([rng.uniform(-size, size, (32, 32)) for rng in rngs])
    return {name: torch.tensor(x, dtype=torch.float32) for name, x in w.items()}


def layer(w, name, x):
    return torch.baddbmm(w[name + "_bias"], x, w[name])


def encode(w, obs, activity=None):
    """(run, picture, 49 * 27) or (run, picture, 4) -> (run, picture, 32)."""
    runs, n = obs.shape[:2]
    if "conv1" in w:
        x = one = torch.relu(layer(w, "conv1", obs.reshape(runs, n * 49, 27)))
        x = x.reshape(runs, n, 49, 6)[:, :, SECOND].reshape(runs, n * 9, 54)
        x = two = torch.relu(layer(w, "conv2", x))
        if activity is not None:
            activity += [one, two]
        x = x.reshape(runs, n, 108)
    else:
        x = torch.relu(layer(w, "dense1", obs))
    return torch.tanh(F.layer_norm(layer(w, "features", x), (32,)))


def head(w, features, activity=None):
    hidden = torch.relu(layer(w, "hidden", features))
    if activity is not None:
        activity.append(hidden)
    return layer(w, "values", hidden)


# ---------- the parts of the update
def look(input, state, k=STILL):
    """What the learner sees of these states: the picture shifted by number k, or the true state."""
    return TRUE_STATE[state] if input == "state" else WINDOWS[k, state]


def changed_view(s, state, button, rngs):
    """One changed picture for each drawn step, and the button its label belongs to."""
    if s["change"] == "shift":
        k = np.stack([rng.integers(len(SHIFTS), size=s["batch"]) for rng in rngs])
        return look(s["input"], state, k), button
    if s["change"] in ("mirror", "mirror and exchange"):
        flip = np.stack([rng.random(s["batch"]) < 0.5 for rng in rngs])
        state = np.where(flip, MIRROR[state], state)
        if s["change"] == "mirror and exchange" and button is not None:
            button = np.where(flip, EXCHANGE[button], button)
    return look(s["input"], state), button


def make_target(s, w_copy, reward, next_state, terminated, rngs):
    """reward + gamma (1 - terminated) * mean over views of the slow copy's highest value."""
    with torch.no_grad():
        value = 0
        for _ in range(s["target_views"]):
            view, _ = changed_view(s, next_state, None, rngs)
            value = value + head(w_copy, encode(w_copy, view)).amax(-1) / s["target_views"]
        return reward + GAMMA * (1 - terminated) * value


def value_loss(s, w, state, button, target, rngs):
    """Mean over views of the Huber loss. Returns one loss for each run, and the features of the last view."""
    loss = 0
    for _ in range(s["value_views"]):
        view, its_button = changed_view(s, state, button, rngs)
        features = encode(w, view)
        value = head(w, features).gather(-1, torch.from_numpy(its_button)[..., None])[..., 0]
        loss = loss + F.smooth_l1_loss(value, target, reduction="none").mean(-1) / s["value_views"]
    return loss, features


def matching_loss(anchors, positives, match_matrix):
    """Which of the pictures in the batch is another view of mine? The right answers lie on the diagonal."""
    scores = anchors @ match_matrix @ positives.transpose(1, 2)
    runs, batch = scores.shape[:2]
    answer = torch.arange(batch).expand(runs, batch).reshape(-1)
    return F.cross_entropy(scores.reshape(-1, batch), answer, reduction="none").reshape(runs, batch).mean(-1)


class Adam:
    """Adam with one step size for each run."""

    def __init__(self, w, step_size):
        self.step_size = torch.tensor(np.asarray(step_size), dtype=torch.float32).reshape(-1, 1, 1)
        self.mean = {n: torch.zeros_like(x) for n, x in w.items()}
        self.square = {n: torch.zeros_like(x) for n, x in w.items()}
        self.t = 0

    def step(self, w, gradient):
        self.t += 1
        for n, g in gradient.items():
            self.mean[n].lerp_(g, 0.1)
            self.square[n].mul_(0.999).addcmul_(g, g, value=0.001)
            size = (self.square[n] / (1 - 0.999 ** self.t)).sqrt_().add_(1e-8)
            w[n] = (w[n].detach() - self.step_size * (self.mean[n] / (1 - 0.9 ** self.t)) / size).requires_grad_()


# ---------- stored steps
class Memory:
    """Steps of every run. next_state is the picture after the step, also when the episode was ended or cut."""

    def __init__(self, runs, size):
        self.state, self.button, self.next_state = (np.zeros((runs, size), np.int64) for _ in range(3))
        self.terminated = np.zeros((runs, size), np.float32)
        self.count = 0

    def add(self, state, button, next_state, terminated):
        for box, x in zip((self.state, self.button, self.next_state, self.terminated),
                          (state, button, next_state, terminated)):
            box[:, self.count] = x
        self.count += 1

    def draw(self, batch, rngs):
        i = np.stack([rng.integers(self.count, size=batch) for rng in rngs])
        return [np.take_along_axis(x, i, 1) for x in (self.state, self.button, self.next_state, self.terminated)]


class Players:
    """One duck for each run. All random numbers are drawn beforehand, so every arm of a seed gets the same."""

    def __init__(self, seeds, steps):
        rngs = [np.random.default_rng(np.random.SeedSequence([seed, 1])) for seed in seeds]
        self.starts = np.stack([rng.choice(STARTS, steps + 1) for rng in rngs])
        self.chance = np.stack([rng.random(steps) for rng in rngs])
        self.random_button = np.stack([rng.integers(4, size=steps) for rng in rngs])
        self.state, self.clock, self.t = self.starts[:, 0].copy(), np.zeros(len(seeds), int), 0

    def step(self, memory, epsilon=1.0, greedy=None):
        t, button = self.t, self.random_button[:, self.t]
        if epsilon < 1:
            button = np.where(self.chance[:, t] < epsilon, button, greedy(self.state))
        next_state = NEXT[self.state, button]
        terminated = DISTANCE[next_state] == 0
        self.clock += 1
        truncated = ~terminated & (self.clock >= LIMIT)          # not stored: a cut keeps its value
        memory.add(self.state, button, next_state, terminated)
        self.state = np.where(terminated | truncated, self.starts[:, t + 1], next_state)
        self.clock[terminated | truncated] = 0
        self.t += 1


# ---------- measuring
def all_values(w, input, k=STILL, activity=None):
    """Values of all 625 states, with the camera moved by shift number k."""
    runs = len(w["values"])
    with torch.no_grad():
        obs = look(input, STATES, k).expand(runs, *look(input, STATES, k).shape)
        return head(w, encode(w, obs, activity), activity).numpy()


def seeing(q, memory, mirrored=False):
    """In the pictures that the run never met: share of right buttons, and of right guesses.

    An arm that also trains on mirrored pictures has met the mirror image of every stored picture too."""
    rows = []
    for run, values in enumerate(q):
        n = memory.count
        met = np.zeros(len(STATES), bool)
        met[memory.state[run, :n]] = met[memory.next_state[run, :n]] = True
        if mirrored:
            met = met | met[MIRROR]
        unseen = STARTS[~met[STARTS]]
        right = BEST[unseen, values[unseen].argmax(1)].mean() if len(unseen) else np.nan
        rows.append((right, BEST[unseen].mean() if len(unseen) else np.nan, len(unseen)))
    return np.array(rows).T


def measure(w, s, memory):
    activity = []
    q = all_values(w, s["input"], activity=activity)
    right, guess, unseen = seeing(q, memory, "mirror" in s["change"])
    silent = sum((x.amax(1) == 0).sum(-1) for x in activity).numpy()
    moved = [share_of_best_return(all_values(w, s["input"], k).argmax(-1)) for k in DIAGONAL]
    return dict(right_unseen=right, guess_unseen=guess, unseen=unseen, silent_units=silent,
                moved_camera=np.mean(moved, 0) if s["input"] == "pixels" else np.full(len(q), np.nan),
                value_error=np.sqrt(((q - Q)[:, STARTS] ** 2).mean((1, 2))),
                rewards=memory.terminated[:, :memory.count].sum(1))


# ---------- the learner
def train(seeds, step_size, **settings):
    """Train one run for each seed. step_size: one number, or one for each run."""
    s = DEFAULTS | settings
    runs = len(seeds)
    weight_rngs = [np.random.default_rng(np.random.SeedSequence([seed, 0])) for seed in seeds]
    rngs = [np.random.default_rng(np.random.SeedSequence([seed, 2])) for seed in seeds]
    w = first_weights(weight_rngs, s["input"])
    w_copy = dict(w)                                             # w^-
    slow_encoder = {n: x.clone() for n, x in w.items()}
    optimiser = Adam(w, np.broadcast_to(step_size, runs))
    trained = [n for n in w if s["matching"] or n != "match_matrix"]
    for n in trained:
        w[n] = w[n].clone().requires_grad_()

    steps = s["steps"] if s["playing"] else s["stored_steps"]
    memory, players = Memory(runs, steps), Players(seeds, steps)
    checks, updates = [], 0

    def greedy(state):                                           # no change of the picture while playing
        with torch.no_grad():
            return head(w, encode(w, look(s["input"], state[:, None])))[:, 0].argmax(-1).numpy()

    def update():
        nonlocal updates, w_copy
        state, button, next_state, terminated = memory.draw(s["batch"], rngs)
        terminated = torch.from_numpy(terminated)
        reward = terminated                                      # the berry pays 1, nothing else pays
        target = make_target(s, w_copy, reward, next_state, terminated, rngs)
        loss, features = value_loss(s, w, state, button, target, rngs)
        if s["matching"]:
            with torch.no_grad():
                positives = encode(slow_encoder, changed_view(s, state, button, rngs)[0])
            loss = loss + s["matching"] * matching_loss(features, positives, w["match_matrix"])
        gradient = torch.autograd.grad(loss.sum(), [w[n] for n in trained])
        optimiser.step(w, dict(zip(trained, gradient)))
        updates += 1
        if updates % s["copy_every"] == 0:
            w_copy = {n: x.detach() for n, x in w.items()}
        if s["matching"]:
            for n in slow_encoder:
                slow_encoder[n].lerp_(w[n].detach(), s["slow_encoder_rate"])

    def check():
        checks.append(share_of_best_return(all_values(w, s["input"]).argmax(-1)))

    if s["playing"]:
        for t in range(steps):
            players.step(memory, max(0.1, 1 - 0.9 * t / s["epsilon_steps"]), greedy)
            if t + 1 > s["learning_starts"] and (t + 1) % 2 == 0:
                update()
            if (t + 1) % s["check_every"] == 0:
                check()
    else:
        for t in range(steps):
            players.step(memory)
        for u in range(s["updates"]):
            update()
            if (u + 1) % s["check_every"] == 0:
                check()
    return dict(checks=np.array(checks).T, **measure(w, s, memory)), {n: x.detach() for n, x in w.items()}, memory


def new_head(w, memory, seeds, step_size, updates=3000, batch=32, check_every=500):
    """Keep the encoder of w as it is and train a new head on the stored steps, without changed pictures."""
    rngs = [np.random.default_rng(np.random.SeedSequence([seed, 3])) for seed in seeds]
    fresh = first_weights(rngs, "pixels")
    with torch.no_grad():
        features = encode(w, WINDOWS[STILL].expand(len(seeds), -1, -1))          # once for every picture
    h = {n: fresh[n].clone().requires_grad_() for n in fresh if n.removesuffix("_bias") in HEAD}
    h_copy, optimiser = {n: x.detach() for n, x in h.items()}, Adam(h, np.broadcast_to(step_size, len(seeds)))
    run, checks = torch.arange(len(seeds))[:, None], []
    for u in range(updates):
        state, button, next_state, terminated = map(torch.from_numpy, memory.draw(batch, rngs))
        with torch.no_grad():
            target = terminated + GAMMA * (1 - terminated) * head(h_copy, features[run, next_state]).amax(-1)
        value = head(h, features[run, state]).gather(-1, button[..., None])[..., 0]
        loss = F.smooth_l1_loss(value, target, reduction="none").mean(-1).sum()
        optimiser.step(h, dict(zip(h, torch.autograd.grad(loss, list(h.values())))))
        if (u + 1) % 100 == 0:
            h_copy = {n: x.detach() for n, x in h.items()}
        if (u + 1) % check_every == 0:
            with torch.no_grad():
                checks.append(share_of_best_return(head(h, features).numpy().argmax(-1)))
    whole = w | {n: x.detach() for n, x in h.items()}
    return dict(checks=np.array(checks).T, **measure(whole, DEFAULTS, memory)), whole


if __name__ == "__main__":
    print("share of the best return after every 500 updates on the same 1,000 stored steps, seed 0")
    for name, settings in (("plain", {}), ("shift", dict(change="shift")),
                           ("DrQ", dict(change="shift", target_views=2, value_views=2))):
        result, _, _ = train([0], 1e-3, **settings)
        print(f"{name:6s}", "  ".join(f"{x:.2f}" for x in result["checks"][0]))
