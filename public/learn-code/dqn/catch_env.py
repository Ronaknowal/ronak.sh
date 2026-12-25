"""Catch: a ball falls through a 10 x 5 picture, a bat on the bottom row must meet it.

The rules are those of the Catch environment in DeepMind's bsuite (Apache 2.0),
written again from its description. With buttons=15, thirteen buttons all mean "stay".
Run this file to see one episode and the exact scores of simple rules.
"""
import numpy as np

ROWS, COLUMNS = 10, 5
LAST = ROWS - 1


def shift(action):
    """Button 0 moves the bat left, button 1 right, every other button leaves it still."""
    return np.where(action == 0, -1, np.where(action == 1, 1, 0))


def picture(ball_row, ball_column, bat):
    """One or many 10 x 5 pictures of zeros and ones, as float32."""
    ball_row, ball_column, bat = np.broadcast_arrays(ball_row, ball_column, bat)
    obs = np.zeros(ball_row.shape + (ROWS, COLUMNS), np.float32)
    where = np.indices(ball_row.shape)
    obs[(*where, ball_row, ball_column)] = 1
    obs[(*where, np.full_like(bat, LAST), bat)] = 1
    return obs


class Catch:
    """One game behind the usual reset and step."""

    def __init__(self, buttons=3):
        self.buttons, self.rng, self.ball_row = buttons, np.random.default_rng(), LAST

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.ball_row, self.ball_column, self.bat = 0, int(self.rng.integers(COLUMNS)), COLUMNS // 2
        return picture(self.ball_row, self.ball_column, self.bat), {}

    def step(self, action):
        if self.ball_row == LAST:
            raise RuntimeError("the episode is over: call reset() first")
        if action not in range(self.buttons):
            raise ValueError(f"action must be a whole number from 0 to {self.buttons - 1}")
        self.bat = int(np.clip(self.bat + shift(np.asarray(action)), 0, COLUMNS - 1))
        self.ball_row += 1
        terminated = self.ball_row == LAST          # the ball has arrived: the task is over
        reward = (1.0 if self.bat == self.ball_column else -1.0) if terminated else 0.0
        return picture(self.ball_row, self.ball_column, self.bat), reward, terminated, False, {}


def evaluation_return(choose):
    """Exact average return with exploration off: one episode for each start column.

    choose(obs) gets five pictures at once and returns five buttons.
    """
    ball = np.arange(COLUMNS)
    bat = np.full(COLUMNS, COLUMNS // 2)
    for row in range(LAST):
        bat = np.clip(bat + shift(np.asarray(choose(picture(row, ball, bat)))), 0, COLUMNS - 1)
    return float(np.where(bat == ball, 1.0, -1.0).mean())


def all_pictures():
    """Every picture before the last row: 9 ball rows x 5 ball columns x 5 bat columns."""
    row, column, bat = np.meshgrid(np.arange(LAST), np.arange(COLUMNS), np.arange(COLUMNS), indexing="ij")
    return picture(row.ravel(), column.ravel(), bat.ravel())


def random_buttons(buttons):
    """Exact average return of a player who presses buttons at random."""
    chance = np.zeros(COLUMNS)
    chance[COLUMNS // 2] = 1
    for _ in range(LAST):
        after = np.zeros(COLUMNS)
        for button in range(buttons):
            for bat in range(COLUMNS):
                after[np.clip(bat + shift(np.asarray(button)), 0, COLUMNS - 1)] += chance[bat] / buttons
        chance = after
    return float(np.mean(2 * chance - 1))           # the ball's column is uniform


if __name__ == "__main__":
    env = Catch()
    obs, _ = env.reset(seed=1)
    print("buttons pressed: right, stay, stay ...")
    for t in range(LAST):
        obs, reward, terminated, truncated, _ = env.step(1 if t == 0 else 2)
        if t in (0, 1, LAST - 1):
            print(f"after step {t + 1}: ball in row {env.ball_row}, column {env.ball_column}; "
                  f"bat in column {env.bat}; reward {reward:+.0f}; terminated {terminated}")

    def follow(obs):
        ball, bat = obs[:, :LAST].sum(1).argmax(1), obs[:, LAST].argmax(1)
        return np.where(ball < bat, 0, np.where(ball > bat, 1, 2))

    print("\nexact average return")
    print(f"  random buttons, 3 buttons   {random_buttons(3):+.2f}")
    print(f"  random buttons, 15 buttons  {random_buttons(15):+.2f}")
    print(f"  bat never moves             {evaluation_return(lambda obs: np.full(len(obs), 2)):+.2f}")
    print(f"  bat follows the ball        {evaluation_return(follow):+.2f}")
    print("pictures before the last row:", len(all_pictures()))
