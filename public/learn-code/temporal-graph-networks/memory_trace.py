"""The lesson's twelve-event example, computed by hand-sized code. Needs NumPy only.

Every node keeps a memory of ONE number so that each step can be checked on paper.
The weights are made up and fixed; nothing here is trained.
"""
import numpy as np

EVENTS = [  # (editor, page, hour)
    ("Ana", "Comet", 1), ("Ben", "Delta", 2), ("Ana", "Delta", 4), ("Cai", "Comet", 5),
    ("Ben", "Delta", 7), ("Ana", "Comet", 8), ("Cai", "Glacier", 10), ("Ben", "Volcano", 11),
    ("Ana", "Glacier", 13), ("Cai", "Glacier", 14), ("Ben", "Delta", 16), ("Ana", "Comet", 17),
]
OMEGA = 0.2                                       # time encoding of the message: cos(0.2 * gap)
W = {"r": ([0.5, 0.5, 0.0], 0.5, 0.0),            # (input weights, memory weight, bias) of each gate
     "z": ([0.0, 0.0, -1.0], 0.0, 0.5),
     "n": ([0.4, 0.8, 0.6], 0.6, 0.0)}


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))


def gru(x, h):
    """One step of a GRU with a memory of one number (PyTorch's GRUCell equations)."""
    (wr, ur, br), (wz, uz, bz), (wn, un, bn) = W["r"], W["z"], W["n"]
    r = sigmoid(np.dot(wr, x) + ur * h + br)      # reset gate: how much old memory the proposal sees
    z = sigmoid(np.dot(wz, x) + uz * h + bz)      # update gate: how much old memory is kept
    n = np.tanh(np.dot(wn, x) + r * (un * h) + bn)  # proposal
    return (1 - z) * n + z * h, r, z, n


def message(node, other, t, memory, last):
    """The input of node's update: its own memory, its partner's memory, and the encoded gap."""
    gap = t - last.get(node, 0)
    return np.array([memory.get(node, 0.0), memory.get(other, 0.0), np.cos(OMEGA * gap)]), gap


def run(batch_size):
    """Process the events in batches. Predictions in a batch see the memory left by earlier batches.
    After the batch, each node is updated once, with its LAST message of the batch."""
    memory, last, seen_by = {}, {}, []
    hidden, dropped = 0, 0
    for start in range(0, len(EVENTS), batch_size):
        batch = EVENTS[start:start + batch_size]
        for k, (a, b, t) in enumerate(batch):
            seen_by.append({a: memory.get(a, 0.0), b: memory.get(b, 0.0)})
            hidden += sum(1 for (c, d, _) in batch[:k] if {c, d} & {a, b})
        latest = {}
        for a, b, t in batch:                    # later events overwrite earlier ones: "last message"
            for node, other in ((a, b), (b, a)):
                if node in latest:
                    dropped += 1
                latest[node] = message(node, other, t, memory, last)[0], t
        for node, (x, t) in latest.items():
            memory[node] = gru(x, memory.get(node, 0.0))[0]
            last[node] = t
    return memory, seen_by, hidden, dropped


def attention(query, t, k, memory_at):
    """One temporal attention read for `query` at time t over its k most recent earlier events."""
    past = [(page, te) for (ed, page, te) in EVENTS if ed == query and te < t][-k:]
    s_q, rows = memory_at(query, t), []
    for page, te in past:
        s_j, gap = memory_at(page, t), t - te
        score = s_q * s_j + 1.5 * np.cos(0.1 * gap) + 0.5 * np.cos(0.3 * gap)
        rows.append((page, te, gap, s_j, score))
    scores = np.array([r[4] for r in rows])
    alpha = np.exp(scores - scores.max()) / np.exp(scores - scores.max()).sum()
    return rows, alpha, float(alpha @ np.array([r[3] for r in rows]))


def main():
    memory, last, history = {}, {}, []
    print("event  editor -> page     hour   editor memory   page memory")
    for i, (a, b, t) in enumerate(EVENTS, 1):
        xa, gap_a = message(a, b, t, memory, last)
        xb, gap_b = message(b, a, t, memory, last)
        (sa, ra, za, na), (sb, *_) = gru(xa, memory.get(a, 0.0)), gru(xb, memory.get(b, 0.0))
        if i == 3:
            trace = (a, xa, gap_a, ra, za, na, memory.get(a, 0.0), sa)
        print(f"{i:>5}  {a} -> {b:<8} {t:>5}   {memory.get(a, 0):.3f} -> {sa:.3f}  {memory.get(b, 0):.3f} -> {sb:.3f}")
        memory[a], memory[b], last[a], last[b] = sa, sb, t, t
        history.append((t, dict(memory)))

    a, x, gap, r, z, n, before, after = trace
    print(f"\nevent 3 for {a}: gap {gap} hours, input [{x[0]:.3f}, {x[1]:.3f}, {x[2]:.3f}]")
    print(f"  reset {r:.3f}  update {z:.3f}  proposal {n:.3f}  memory {before:.3f} -> {after:.3f}")

    print("\nbatch  hidden same-batch events  dropped messages  memory at the end")
    exact = run(1)[0]
    for size in (1, 2, 3, 4, 6, 12):
        mem, _, hidden, dropped = run(size)
        worst = max(abs(mem[node] - exact[node]) for node in exact)
        print(f"{size:>5}  {hidden:>23}  {dropped:>16}  " + " ".join(f"{k} {mem[k]:.3f}" for k in sorted(mem))
              + f"  (largest change {worst:.3f})")

    def memory_at(node, t):
        """A node's memory just before time t."""
        before = [m for (te, m) in history if te < t]
        return before[-1].get(node, 0.0) if before else 0.0

    for k in (3, 2):
        rows, alpha, read = attention("Ana", 12, k, memory_at)
        print(f"\nAna at hour 12 reads her {k} most recent edits:")
        for (page, te, gap, s_j, score), w in zip(rows, alpha):
            print(f"  {page:<8} hour {te:>2}  gap {gap:>2}  memory {s_j:.3f}  score {score:.3f}  weight {w:.3f}")
        print(f"  weighted memory read: {read:.3f}")


if __name__ == "__main__":
    main()
