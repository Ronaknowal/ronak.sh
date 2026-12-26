"""Four ways to one outer slope of the sine network: numbers held for the way back, and time. One task, one processor thread.

backpropagation     PyTorch records the whole walk
keep every place    store only the weights along the walk, compute each step again on the way back
keep every tenth    store every tenth place, walk ten steps again, go back through those ten
end point           store nothing of the walk, 5 rounds of conjugate gradient

"Copies" are multiples of the 1,761 weights in double precision: what PyTorch keeps for the way back (counted by a hook),
plus stored places, plus working vectors."""
import statistics, time
import numpy as np
import torch
import sine_tasks as st

torch.set_num_threads(1)
D, PULL, SIZE, ROUNDS, BLOCK = torch.float64, 3., .004, 5, 10


class Held:
    """Bytes that autograd keeps, each storage counted once; remembers the peak."""
    def __enter__(self):
        self.live, self.now, self.peak = {}, 0, 0
        self.hook = torch.autograd.graph.saved_tensors_hooks(self.pack, lambda kept: kept.tensor)
        self.hook.__enter__()
        return self

    def __exit__(self, *a):
        self.hook.__exit__(*a)

    def pack(self, tensor):
        key, size = tensor.untyped_storage()._cdata, tensor.untyped_storage().nbytes()
        if key not in self.live:
            self.live[key] = [0, size]
            self.now += size
            self.peak = max(self.peak, self.now)
        self.live[key][0] += 1
        return Kept(self, key, tensor.detach())


class Kept:
    def __init__(self, held, key, tensor):
        self.held, self.key, self.tensor = held, key, tensor

    def __del__(self):
        entry = self.held.live.get(self.key)
        if entry:
            entry[0] -= 1
            if not entry[0]:
                self.held.now -= entry[1]
                del self.held.live[self.key]


def fresh(ps):
    return [p.detach().clone().requires_grad_() for p in ps]


class Task:
    def __init__(self, points):
        self.start = [p.detach() for p in st.init_params([5], dtype=D)]
        rng = np.random.default_rng(2)
        x, y = (st.tensor(a, D) for a in st.sample_points(rng, *st.sample_tasks(rng, (1, 1)), 2 * points))
        self.xs, self.ys, self.xq, self.yq = x[:, :, :points], y[:, :, :points], x[:, :, points:], y[:, :, points:]

    def step(self, phi, start, graph=False):
        g = torch.autograd.grad(st.task_loss(phi, self.xs, self.ys).sum(), phi, create_graph=graph)
        return [p - SIZE * (a + PULL * (p - s)) for p, a, s in zip(phi, g, start)]

    def forward(self, phi, steps, places=None):
        for _ in range(steps):
            if places is not None:
                places.append(phi)
            phi = [p.detach() for p in self.step(fresh(phi), self.start)]
        return phi

    def query_slope(self, phi):
        phi = fresh(phi)
        return list(torch.autograd.grad(st.task_loss(phi, self.xq, self.yq).sum(), phi))

    def bend(self, phi):
        """A function that returns H·v at phi."""
        phi = fresh(phi)
        g = torch.autograd.grad(st.task_loss(phi, self.xs, self.ys).sum(), phi, create_graph=True)
        def product(v):
            out = torch.autograd.grad(g, phi, grad_outputs=v, retain_graph=True, allow_unused=True)
            return [torch.zeros_like(p) if o is None else o for o, p in zip(out, phi)]
        return product

    def back(self, places, u, total):
        for phi in reversed(places):
            total = [t + SIZE * PULL * a for t, a in zip(total, u)]
            u = [a - SIZE * (h + PULL * a) for a, h in zip(u, self.bend(phi)(u))]
        return u, total

    # the four ways: each returns the slope and the copies it holds beside what autograd keeps
    def backpropagation(self, steps):
        start = fresh(self.start)
        phi = start
        for _ in range(steps):
            phi = self.step(phi, start, graph=True)
        return torch.autograd.grad(st.task_loss(phi, self.xq, self.yq).sum(), start), 0

    def every_place(self, steps):
        places = []
        v = self.query_slope(self.forward(self.start, steps, places))
        u, total = self.back(places, v, [torch.zeros_like(a) for a in v])
        return [a + b for a, b in zip(u, total)], len(places) + 2

    def every_tenth(self, steps):
        kept, phi = [], self.start
        for _ in range(0, steps, BLOCK):
            kept.append(phi)
            phi = self.forward(phi, BLOCK)
        u = self.query_slope(phi)
        total = [torch.zeros_like(a) for a in u]
        for phi in reversed(kept):
            again = []
            self.forward(phi, BLOCK, again)
            u, total = self.back(again, u, total)
        return [a + b for a, b in zip(u, total)], len(kept) + BLOCK + 2

    def end_point(self, steps):
        phi = self.forward(self.start, steps)
        v = self.query_slope(phi)
        product, dot = self.bend(phi), lambda a, b: sum((x * y).sum() for x, y in zip(a, b))
        g, r, p = [torch.zeros_like(a) for a in v], v, v
        for _ in range(ROUNDS):
            Ap = [a + h / PULL for a, h in zip(p, product(p))]
            old = dot(r, r)
            a = old / dot(p, Ap)
            g, r = [x + a * y for x, y in zip(g, p)], [x - a * y for x, y in zip(r, Ap)]
            p = [x + dot(r, r) / old * y for x, y in zip(r, p)]
        return g, 4


def measure(task, way, steps, repeats):
    times = []
    for _ in range(repeats):
        begin = time.process_time()
        way(steps)
        times.append(1000 * (time.process_time() - begin))
    with Held() as held:
        slope, extra = way(steps)
    return slope, held.peak / (8 * 1761) + extra, statistics.median(times)


if __name__ == "__main__":
    size = lambda g: sum((a ** 2).sum() for a in g).sqrt().item()
    for points in (10, 1000):
        task = Task(points)
        for steps, repeats in ((20, 3), (100, 3), (400, 1)):
            walks = []
            for _ in range(repeats):
                begin = time.process_time()
                task.forward(task.start, steps)
                walks.append(1000 * (time.process_time() - begin))
            print(f"\n{points} examples, {steps} steps; the walk alone takes {statistics.median(walks):.0f} ms", flush=True)
            exact = None
            for name, way in (("backpropagation", task.backpropagation), ("keep every place", task.every_place), ("keep every tenth", task.every_tenth), ("end point", task.end_point)):
                slope, copies, ms = measure(task, way, steps, repeats)
                exact = exact or slope
                same = "" if name == "end point" else "   same slope" if size([a - b for a, b in zip(slope, exact)]) < 1e-9 * size(exact) else "   OTHER SLOPE"
                print(f"  {name:17s}{copies:9.0f} copies {ms:7.0f} ms{same}", flush=True)
