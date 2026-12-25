"""A greenhouse with four rooms: four temperatures to hold, four amounts to choose.

    env = Rooms(blur=2.0)
    obs, info = env.reset(seed=0)
    obs, reward, terminated, truncated, info = env.step(action)

obs:        degrees above (+) or below (-) the wanted temperature, one number per room
action:     degrees that heating (+) or cooling (-) adds in this step, each from -1 to 1
            (larger ones are clipped)
next state: 0.9 * state + action
reward:     -(state^2 + 0.5 action^2), averaged over the rooms, from the state BEFORE the step
blur:       spread of the noise added to the reward that the learner reads.
            info["clean_reward"] is the reward without it. Scores use only the clean one.
terminated: always False. The rooms have to be kept warm for ever.
truncated:  `limit` steps were played. The task would have gone on.

RoomsBatch plays many independent copies at once. It never resets by itself.
"""
import numpy as np

ROOMS, KEEP, EFFORT, MAX_ACTION = 4, 0.9, 0.5, 1.0
START, LIMIT, GAMMA = 2.0, 20, 0.9            # starts are even within +-START
BEST_K = 0.628                                # best rule of the form -k * state, without limits


def advance(state, action):
    """One step for any number of copies: arrays that end in the rooms."""
    state = np.asarray(state, float)
    action = np.clip(np.asarray(action, float), -MAX_ACTION, MAX_ACTION)
    return KEEP * state + action, -(state**2 + EFFORT * action**2).mean(axis=-1)


class RoomsBatch:
    def __init__(self, size, rooms=ROOMS, limit=LIMIT, blur=0.0):
        if size < 1 or rooms < 1 or (limit is not None and limit < 1) or not blur >= 0:
            raise ValueError("size, rooms and limit must be at least 1, blur at least 0")
        self.size, self.rooms, self.limit, self.blur = size, rooms, limit, blur
        self.rng = np.random.default_rng()
        self.state, self.steps = np.zeros((size, rooms)), np.zeros(size, int)
        self.playing = np.zeros(size, bool)

    def reset(self, seed=None, mask=None):
        """Restart every copy, or only those where `mask` is true."""
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        mask = np.ones(self.size, bool) if mask is None else np.asarray(mask, bool)
        if mask.shape != (self.size,):
            raise ValueError(f"mask must have shape ({self.size},)")
        self.state[mask] = self.rng.uniform(-START, START, (int(mask.sum()), self.rooms))
        self.steps[mask], self.playing[mask] = 0, True
        return self.state.astype(np.float32), {}

    def step(self, actions):
        actions = np.asarray(actions, float)
        if actions.shape != self.state.shape or not np.isfinite(actions).all():
            raise ValueError(f"actions must be finite numbers of shape {self.state.shape}")
        if not self.playing.all():
            raise RuntimeError("some episodes are over: reset(mask=...) them first")
        self.state, clean = advance(self.state, actions)
        self.steps += 1
        read = clean + self.blur * self.rng.normal(size=self.size) if self.blur else clean
        over = np.zeros(self.size, bool) if self.limit is None else self.steps >= self.limit
        self.playing = ~over
        return (self.state.astype(np.float32), read, np.zeros(self.size, bool), over,
                {"clean_reward": clean})


class Rooms:
    """One copy, with the usual reset and step."""

    def __init__(self, rooms=ROOMS, limit=LIMIT, blur=0.0):
        self.batch = RoomsBatch(1, rooms, limit, blur)
        self.n_obs = self.n_actions = rooms

    def reset(self, seed=None):
        obs, info = self.batch.reset(seed)
        return obs[0], info

    def step(self, action):
        obs, reward, terminated, truncated, info = self.batch.step(np.asarray(action, float)[None])
        return (obs[0], float(reward[0]), bool(terminated[0]), bool(truncated[0]),
                {"clean_reward": float(info["clean_reward"][0])})


def k_rule(k=BEST_K):
    return lambda obs, rng: np.clip(-k * np.asarray(obs, float), -MAX_ACTION, MAX_ACTION)


def play(policy, episodes, seed, rooms=ROOMS, limit=LIMIT):
    """Clean return of each episode. policy(obs, rng) -> actions."""
    env_seed, agent_seed = np.random.SeedSequence(seed).spawn(2)
    env, rng = RoomsBatch(episodes, rooms, limit), np.random.default_rng(agent_seed)
    obs, _ = env.reset(seed=env_seed)
    total = np.zeros(episodes)
    for _ in range(limit):
        obs, _, _, _, info = env.step(policy(obs, rng))
        total += info["clean_reward"]
    return total


if __name__ == "__main__":
    print("evaluation return, 1,000 episodes of 20 steps")
    rules = {"random actions": lambda obs, rng: rng.uniform(-1, 1, obs.shape),
             "no heating or cooling": lambda obs, rng: np.zeros(obs.shape)}
    rules |= {f"rule -{k} * state": k_rule(k) for k in (0.3, 0.5, BEST_K, 0.8, 0.9)}
    for name, rule in rules.items():
        total = play(rule, 1000, seed=11)
        print(f"{name:22s} mean {total.mean():7.2f}   lowest {total.min():7.2f}   highest {total.max():6.2f}")
    env = RoomsBatch(1000)
    env.reset(seed=11)
    rng = np.random.default_rng(12)
    r = np.concatenate([env.step(k_rule()(env.state, None))[1] for _ in range(20)])
    print(f"one clean reward under the best rule: from {r.min():.2f} to {r.max():.2f}, spread {r.std():.2f}")
    env.reset(seed=11)
    r = np.concatenate([env.step(rng.uniform(-1, 1, (1000, 4)))[1] for _ in range(20)])
    print(f"one clean reward under random actions: from {r.min():.2f} to {r.max():.2f}, spread {r.std():.2f}")
