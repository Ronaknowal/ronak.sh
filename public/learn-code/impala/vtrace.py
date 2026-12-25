"""The V-trace target, for NumPy arrays or PyTorch tensors.

Every argument has time in its first axis; other axes (many poles, many runs) go along.
rho            pi(a|s) / beta(a|s), with beta stored when the action was taken
next_value     V of the observation that step() returned: the OLD episode's, never the restart's
terminated     the task is over: nothing comes after
truncated      cut from outside: the task would have gone on
"""


def v_trace(rho, reward, value, next_value, terminated, truncated, gamma, rho_max=1.0, c_max=1.0):
    going_on = gamma * (1 - 1 * terminated)                       # 0 after a real end
    linked = 1 - 1 * (terminated | truncated)                     # 0 where the episode stops
    delta = rho.clip(max=rho_max) * (reward + going_on * next_value - value)
    extra, target = 0 * value[0], 1 * value
    for t in reversed(range(len(value))):
        extra = delta[t] + gamma * linked[t] * rho[t].clip(max=c_max) * extra
        target[t] = value[t] + extra
    return target


def policy_advantage(target, rho, reward, value, next_value, terminated, truncated, gamma, rho_max=1.0):
    """What multiplies the score in the policy step. It looks one target ahead."""
    after = 1 * next_value                                        # last step of the piece, or of an episode
    linked = 1 - 1 * (terminated[:-1] | truncated[:-1])
    after[:-1] = linked * target[1:] + (1 - linked) * next_value[:-1]
    going_on = gamma * (1 - 1 * terminated)
    return rho.clip(max=rho_max) * (reward + going_on * after - value)
