"""Control steps per second on this machine: one ball, a batch, a compiled batch, a graphics card.

Every form does the same work: 25 physics steps of 2 ms per control step, spring contact of 20 ms.
The forms take turns, 7 times over. Each line shows the median, then the slowest and fastest.
Usage: python throughput.py            processor only
       python throughput.py --card     graphics card only (PyTorch with CUDA)
"""
import statistics
import sys
import time
import numpy as np
from paddle_ball import G, PaddleBall, PaddleBallBatch, Physics, soft_contact, spring_step

H, INNER = 0.002, 25
K, C = soft_contact(0.02)
SIZES = (1, 16, 64, 256, 4096, 65536, 524288)


def race(arms):
    """Time every arm once, in turn, seven times over, so that a busy moment hits all of them."""
    for _, _, work, _ in arms:
        work()                                                # warm-up, not counted
    speeds, busy = [[] for _ in arms], [[] for _ in arms]
    for _ in range(7):
        for i, (_, n, work, control_steps) in enumerate(arms):
            wall, processor = time.perf_counter(), time.process_time()
            work()
            wall, processor = time.perf_counter() - wall, time.process_time() - processor
            speeds[i].append(n * control_steps / wall)
            busy[i].append(processor / wall)
    for (name, n, _, _), speed, cores in zip(arms, speeds, busy):
        print(f"{name:<34} {n:>8}   {statistics.median(speed):>12,.0f}   ({min(speed):,.0f} to {max(speed):,.0f})"
              f"   {statistics.median(cores):.1f}", flush=True)


def processor_forms():
    arms = []

    def plain():
        z, u, y = 1.0, 0.0, 0.0
        for _ in range(4000):
            for _ in range(INNER):
                sunk = y - z
                push = max(0.0, K * sunk - C * (u - 0.1)) if sunk > 0 else 0.0
                u += H * (push - G)
                y += H * 0.1
                z += H * u
    arms.append(("plain Python, physics only", 1, plain, 4000))

    env = PaddleBall(h=H)

    def episodes(picture=False):
        for _ in range(10):
            env.reset(seed=0)
            for _ in range(200):
                env.step(0.1)
                if picture:
                    env.render()
    arms.append(("plain Python, env.step", 1, episodes, 2000))
    arms.append(("the same with a 64 x 64 picture", 1, lambda: episodes(True), 2000))

    for kind in (np.float64, np.float32):
        h, k, c, paddle = (kind(v) for v in (H, K, C, 0.1))
        for n in SIZES:
            repeats = max(1, min(400, 200_000 // n))
            start, zero = np.linspace(0.5, 1.5, n, dtype=kind), np.zeros(n, kind)

            def batch(start=start, zero=zero, repeats=repeats, paddle=paddle, h=h, k=k, c=c, kind=kind):
                z, u, y = start, zero, zero
                for _ in range(repeats * INNER):
                    z, u, y = spring_step(z, u, y, paddle, h, k, c)
                assert z.dtype == kind
            arms.append((f"NumPy, {np.dtype(kind).name}", n, batch, repeats))

    batch_env = PaddleBallBatch(4096, Physics("spring", H))
    batch_env.reset(seed=0)
    random = np.random.default_rng(0)
    first, second, last = (random.normal(size=s).astype(np.float32) for s in ((3, 64), (64, 64), (64, 1)))

    def policy(obs):
        return np.tanh(np.tanh(np.tanh(obs.astype(np.float32) @ first) @ second) @ last)[:, 0]
    obs = batch_env.observation()
    arms.append(("NumPy batch, whole env.step", 4096, lambda: [batch_env.step(np.zeros(4096)) for _ in range(20)], 20))
    arms.append(("a policy network, 2 x 64, alone", 4096, lambda: [policy(obs) for _ in range(20)], 20))

    try:
        import jax
        import jax.numpy as jnp
    except ImportError:
        race(arms)
        return print("JAX is not installed")

    def one_ball(z, u, y):
        def physics(state, _):
            z, u, y = state
            sunk = y - z
            push = jnp.where(sunk > 0, jnp.maximum(0.0, K * sunk - C * (u - 0.1)), 0.0)
            u = u + H * (push - G)
            return (z + H * u, u, y + H * 0.1), None
        return jax.lax.scan(physics, (z, u, y), None, length=INNER)[0]
    step = jax.jit(jax.vmap(one_ball))
    for n in SIZES:
        repeats = max(2, min(2000, 2_000_000 // n))
        start, zero = jnp.linspace(0.5, 1.5, n), jnp.zeros(n)
        begin = time.perf_counter()
        jax.block_until_ready(step(start, zero, zero))
        compiling = time.perf_counter() - begin

        def compiled(start=start, zero=zero, repeats=repeats):
            state = (start, zero, zero)
            for _ in range(repeats):
                state = step(*state)
            jax.block_until_ready(state)
        arms.append(("JAX, compiled, float32", n, compiled, repeats))
    race(arms)
    state = (jnp.linspace(0.5, 1.5, 256), jnp.zeros(256), jnp.zeros(256))
    same = tuple(np.asarray(v) for v in state)
    for _ in range(20):
        state = step(*state)
    kinds = [np.float32(v) for v in (0.1, H, K, C)]
    for _ in range(20 * INNER):
        same = spring_step(*same, *kinds)
    print(f"\nlast compilation took {compiling:.2f} s; after 1 s of motion JAX and NumPy (both float32)"
          f" differ by at most {np.abs(np.asarray(state[0]) - same[0]).max():.1e} m")


def card_forms():
    arms = []

    import torch
    torch.cuda.set_per_process_memory_fraction(0.6)
    print(torch.cuda.get_device_name(0))

    def step(z, u, y):
        for _ in range(INNER):
            sunk = y - z
            push = torch.where(sunk > 0, torch.clamp(K * sunk - C * (u - 0.1), min=0), torch.zeros_like(z))
            u = u + H * (push - G)
            z, y = z + H * u, y + H * 0.1
        return z, u, y
    for n in (1, 256, 4096, 65536, 1_048_576):
        start, zero = torch.linspace(0.5, 1.5, n, device="cuda"), torch.zeros(n, device="cuda")

        def batch(start=start, zero=zero):
            state = (start, zero, zero)
            for _ in range(20):
                state = step(*state)
            torch.cuda.synchronize()                          # wait until the card has really finished
        arms.append(("PyTorch on the card, float32", n, batch, 20))
    race(arms)


if __name__ == "__main__":
    print(f"{'form':<34} {'balls':>8}   {'control steps per second':<40} processor cores busy")
    card_forms() if "--card" in sys.argv else processor_forms()
