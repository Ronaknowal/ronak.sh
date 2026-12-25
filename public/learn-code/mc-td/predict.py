"""Estimate the values of a fixed policy from finished sheets.

A sheet is a list of (state, reward, state after, terminated).
V is a NumPy array with one number per state. Every function returns a new V.
"""
import numpy as np


def next_value(V, after, terminated):
    """The guess at the end of a target: 0 only if the task itself has ended."""
    return 0.0 if terminated else V[after]


def returns(sheet, gamma=1.0):
    """G_t for every step of a sheet that ran to its end, filled in backwards."""
    G, filled = 0.0, []
    for state, reward, _, _ in reversed(sheet):
        G = reward + gamma * G
        filled.append(G)
    return filled[::-1]


def monte_carlo(sheets, size, gamma=1.0, visits="every"):
    """The mean return of each state; nan for a state that was never seen."""
    N, V = np.zeros(size), np.full(size, np.nan)
    for sheet in sheets:
        seen = set()
        for (state, *_), G in zip(sheet, returns(sheet, gamma)):
            if visits == "first" and state in seen:
                continue
            seen.add(state)
            N[state] += 1
            old = 0.0 if N[state] == 1 else V[state]
            V[state] = old + (G - old) / N[state]        # a step of size 1 / N(s)
    return V


def td0(sheet, V, alpha, gamma=1.0):
    V = V.copy()
    for state, reward, after, terminated in sheet:
        target = reward + gamma * next_value(V, after, terminated)
        V[state] += alpha * (target - V[state])
    return V


def n_step(sheet, V, alpha, n, gamma=1.0):
    """Each state is updated as soon as the n rewards after it are known."""
    V, T = V.copy(), len(sheet)
    for t in range(T):
        last = min(t + n, T)
        _, _, after, terminated = sheet[last - 1]
        G = next_value(V, after, terminated)
        for k in range(last - 1, t - 1, -1):
            G = sheet[k][1] + gamma * G
        V[sheet[t][0]] += alpha * (G - V[sheet[t][0]])
    return V


def lambda_returns(sheet, V, lam, gamma=1.0):
    """Forward view: one scan from the last step back to the first."""
    _, _, after, terminated = sheet[-1]
    G, filled = next_value(V, after, terminated), []
    for _, reward, after, terminated in reversed(sheet):
        ahead = next_value(V, after, terminated)
        G = reward + gamma * ((1 - lam) * ahead + lam * G)
        filled.append(G)
    return filled[::-1]


def forward(sheet, V, alpha, lam, gamma=1.0):
    """Offline update: V stays as it is until the sheet is finished."""
    change = np.zeros(len(V))
    for (state, *_), G in zip(sheet, lambda_returns(sheet, V, lam, gamma)):
        change[state] += alpha * (G - V[state])
    return V + change


def backward(sheet, V, alpha, lam, gamma=1.0, online=True, trace="accumulating"):
    """Backward view: every TD error is shared out along the trace z."""
    V, z, change = V.copy(), np.zeros(len(V)), np.zeros(len(V))
    for state, reward, after, terminated in sheet:
        delta = reward + gamma * next_value(V, after, terminated) - V[state]
        z *= gamma * lam
        z[state] = 1.0 if trace == "replacing" else z[state] + 1.0
        if online:
            V += alpha * delta * z
        else:
            change += alpha * delta * z
    return V + change


def true_online(sheet, V, alpha, lam, gamma=1.0):
    """Equals, after every step, the forward view redone with the data so far."""
    V, z, old = V.copy(), np.zeros(len(V)), 0.0
    for state, reward, after, terminated in sheet:
        here, ahead = V[state], next_value(V, after, terminated)
        delta = reward + gamma * ahead - here
        z *= gamma * lam
        z[state] += 1.0 - alpha * z[state]               # the dutch trace
        V += alpha * (delta + here - old) * z
        V[state] -= alpha * (here - old)
        old = ahead
    return V


if __name__ == "__main__":
    from worlds import DESK_NAMES, FIX, POST, TEST

    def show(label, V):
        cells = [f"{n} {'none' if np.isnan(v) else f'{v:.3f}'}" for n, v in zip(DESK_NAMES, V)]
        print(f"{label:22s}" + "  ".join(cells))

    sheet = [(POST, 1, TEST, False), (TEST, 1, FIX, False),
             (FIX, 2, TEST, False), (TEST, 1, None, True)]
    start = np.zeros(4)
    print("returns", returns(sheet))
    show("first visit", monte_carlo([sheet], 4, visits="first"))
    show("every visit", monte_carlo([sheet], 4))
    show("TD(0), step 0.5", td0(sheet, start, 0.5))
    print("\nlambda = 0.8, step 0.5")
    print("lambda-returns", [round(float(G), 3) for G in lambda_returns(sheet, start, 0.8)])
    show("forward, offline", forward(sheet, start, 0.5, 0.8))
    show("backward, offline", backward(sheet, start, 0.5, 0.8, online=False))
    show("backward, online", backward(sheet, start, 0.5, 0.8))
    show("true online", true_online(sheet, start, 0.5, 0.8))
    print("\ngap between offline and online, as a share of the offline change")
    for alpha in (0.5, 0.1, 0.01):
        offline, online = (backward(sheet, start, alpha, 0.8, online=o) for o in (False, True))
        gap = np.linalg.norm(online - offline) / np.linalg.norm(offline)
        print(f"  step {alpha:<5} {gap:6.1%}")
