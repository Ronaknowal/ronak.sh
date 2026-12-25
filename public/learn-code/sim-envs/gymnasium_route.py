"""The same world behind Gymnasium's interface. Written from its documentation; not run here."""
import gymnasium as gym
import numpy as np
from gymnasium.utils.env_checker import check_env

from paddle_ball import PaddleBall


class PaddleBallEnv(gym.Env):
    metadata = {"render_modes": ["rgb_array"], "render_fps": 20}

    def __init__(self, render_mode=None):
        self.world, self.render_mode = PaddleBall(), render_mode
        self.observation_space = gym.spaces.Box(-np.inf, np.inf, (3,), np.float64)
        self.action_space = gym.spaces.Box(-1.0, 1.0, (), np.float64)

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.world.random = self.np_random
        return self.world.reset()

    def step(self, action):
        return self.world.step(action)

    def render(self):
        return np.repeat(self.world.render()[:, :, None], 3, axis=2)


if __name__ == "__main__":
    check_env(PaddleBallEnv())
    gym.register(id="PaddleBall-v0", entry_point=PaddleBallEnv)
    envs = gym.make_vec("PaddleBall-v0", num_envs=8, vectorization_mode="sync")
    print(envs.reset(seed=0)[0].shape)
