"""How large are the two losses of the arm "shift + matching 0.1" during training? Two tuning seeds, looked at after the
final runs, to see how the weights that we tried compare with the value loss."""
import numpy as np

import pixel_dqn
from compare import ARMS, chosen_step_size

ARM = "shift + matching 0.1"


def noting(function, notes, pick):
    """The same function, which also notes the mean of its loss."""
    def wrapped(*inputs):
        result = function(*inputs)
        notes.append(pick(result).detach().mean().item())
        return result
    return wrapped


if __name__ == "__main__":
    value, matching = [], []
    pixel_dqn.value_loss = noting(pixel_dqn.value_loss, value, lambda r: r[0])
    pixel_dqn.matching_loss = noting(pixel_dqn.matching_loss, matching, lambda r: r)
    pixel_dqn.train([0, 1], chosen_step_size("stored", ARM), **ARMS[ARM])
    print("mean over 100 updates   value loss   matching loss   0.1 x matching / value")
    for last in (100, 500, 1000, 2000, 3000):
        v, m = np.mean(value[last - 100:last]), np.mean(matching[last - 100:last])
        print(f"up to update {last:5d}{v:16.4f}{m:16.3f}{0.1 * m / v:16.0f}")
