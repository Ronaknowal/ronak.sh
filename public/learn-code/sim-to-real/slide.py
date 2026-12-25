"""The icing slide: a tray on a rail must stand under the nozzle after 4 seconds.

distance  how far the nozzle lies to the right of the tray, in cm (negative: to the left)
action    a push between -1 and 1; a positive push drives the tray to the right
A machine is a dictionary of settings:
  strength  a full push moves the tray 4 * strength cm in one step, once it is up to speed
  delay     steps that pass before a push is felt
  lag       lag time in seconds: how slowly the tray gets up to speed
  stick     sticking, as a share of the full force (0 = none)
"""
import numpy as np

DELTA_T = 0.1        # seconds between two actions
STEPS = 40           # the icing comes after 40 steps: the task itself ends there
FULL_SPEED = 40.0    # cm/s at full push on the drawing's machine
TOLERANCE = 1.0      # cm
HOLD = 10            # a good tray is inside the tolerance in each of the last 10 steps
NOISE = 0.1          # cm, spread of the sensor's error

# low and high edge of each setting; strength and lag are drawn evenly in their logarithm
RANGES = {
    "drawing": dict(strength=(1, 1), delay=(0, 0), lag=(0.05, 0.05)),
    "narrow": dict(strength=(0.8, 1.25), delay=(0, 1), lag=(0.04, 0.0625)),
    "wide": dict(strength=(0.4, 2.5), delay=(0, 3), lag=(0.02, 0.2)),
}


def draw_machines(rng, name, count):
    r = RANGES[name]
    even_in_log = lambda edge: np.exp(rng.uniform(np.log(edge[0]), np.log(edge[1]), count))
    return dict(strength=even_in_log(r["strength"]),
                delay=rng.integers(r["delay"][0], r["delay"][1] + 1, count),
                lag=even_in_log(r["lag"]), stick=np.zeros(count))


def draw_starts(rng, count):
    return rng.uniform(8, 30, count) * rng.choice([-1, 1], count)


def move(distance, speed, push, machine):
    """One step of 0.1 s under a constant push. Without sticking the motion is solved exactly."""
    goal = FULL_SPEED * machine["strength"] * push
    lag, stick = machine["lag"], machine["stick"]
    if not np.any(stick):
        fade = np.exp(-DELTA_T / lag)
        return (distance - goal * DELTA_T - (speed - goal) * lag * (1 - fade),
                goal + (speed - goal) * fade)
    h = 0.001                                    # sticking has no such formula: 100 small steps
    brake = h * FULL_SPEED * machine["strength"] * stick / lag
    for _ in range(round(DELTA_T / h)):
        pulled = speed + h * (goal - speed) / lag
        speed = np.sign(pulled) * np.maximum(np.abs(pulled) - brake, 0)
        distance = distance - h * speed
    return distance, speed


def reward_of(distance):
    away = np.abs(distance)
    return -0.5 * np.minimum(away, 10) / 10 - 0.5 * (away > TOLERANCE)


class Slide:
    """One tray, with the usual reset and step."""

    def __init__(self, machine, noise=NOISE):
        self.machine, self.noise = {k: np.asarray(v) for k, v in machine.items()}, noise

    def _look(self):
        return float(self.distance + self.noise * self.rng.standard_normal()), 1 - self.t / STEPS

    def reset(self, seed=None, distance=None):
        self.rng = np.random.default_rng(seed)
        self.distance = float(draw_starts(self.rng, 1)[0]) if distance is None else float(distance)
        self.speed, self.t = 0.0, 0
        self.under_way = [0.0] * int(self.machine["delay"])
        return self._look(), {}

    def step(self, action):
        self.under_way.append(float(np.clip(action, -1, 1)))
        felt = self.under_way.pop(0)
        self.distance, self.speed = move(self.distance, self.speed, felt, self.machine)
        self.t += 1
        terminated = self.t == STEPS             # the icing belongs to the task: a true end
        return self._look(), float(reward_of(self.distance)), terminated, False, {}


def play(policy, machine, starts, rng, noise=NOISE, steps=STEPS):
    """Many trays at once. machine holds one value per tray (last axis).

    policy(t, look) returns one push per tray. Returns distances (steps + 1, ...) and pushes.
    """
    distance = np.array(starts, float)
    speed = np.zeros_like(distance)
    delay = np.broadcast_to(machine["delay"], distance.shape)[None]
    sent = np.zeros((9,) + distance.shape)       # sent[0] is the newest push
    path, pushes = [distance], []
    for t in range(steps):
        look = distance + noise * rng.standard_normal(distance.shape[-1])
        push = np.clip(policy(t, look), -1, 1)
        sent = np.concatenate([push[None], sent[:-1]])
        distance, speed = move(distance, speed, np.take_along_axis(sent, delay, 0)[0], machine)
        path.append(distance)
        pushes.append(push)
    return np.array(path), np.array(pushes)


def good_trays(path):
    return (np.abs(path[-HOLD:]) < TOLERANCE).all(0)


def per_tray(machines, trays):
    """Repeat each machine for its trays."""
    return {k: np.repeat(v, trays) for k, v in machines.items()}


def step_rule(step_share):
    """The hand rule: remove a fixed share of the seen distance per step (on the drawing's machine)."""
    return lambda t, look: step_share * look / 4
