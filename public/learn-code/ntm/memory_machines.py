"""The night porter's two tasks and the machines that try them (JAX).

Every machine reads one night at a time: x has one row for each turn. jax.vmap adds the batch.
A machine is a pair: start(key) gives the weights, run(weights, x, n, ...) gives the answers and the shares.
"""
import os

os.environ.setdefault("XLA_FLAGS", "--xla_cpu_multi_thread_eigen=false intra_op_parallelism_threads=1")
import jax
import jax.numpy as jnp
from jax import lax, random

TICKS = 6                      # boxes on a slip
INPUTS = 2 * TICKS + 1         # ticks, bell, room code (copying: "a slip is arriving" on the first room line)
CODES = ((jnp.arange(64)[:, None] >> jnp.arange(6)) & 1) * 2.0 - 1
sigmoid, softplus = jax.nn.sigmoid, jax.nn.softplus


def night(key, low, high, task):
    """One night with n slips, n drawn from low..high. Tasks: copy, copy_no_line, lookup."""
    k_n, k_slips, k_rooms, k_order = random.split(key, 4)
    n = random.randint(k_n, (), low, high + 1)
    slips = random.bernoulli(k_slips, 0.5, (high, TICKS)).astype(float)
    t = jnp.arange(2 * high + 1)
    arriving, j = t < n, t - n - 1                     # turn n is the bell
    asking = (j >= 0) & (j < n)
    if task == "lookup":
        rooms = CODES[random.permutation(k_rooms, 64)[:high]]
        order = jnp.argsort(jnp.where(jnp.arange(high) < n, random.uniform(k_order, (high,)), 9.0))
    else:
        rooms, order = jnp.zeros((high, TICKS)), jnp.arange(high)
    wanted = order[jnp.clip(j, 0, high - 1)]
    at_arrival = lambda table: jnp.where(arriving[:, None], table[jnp.clip(t, 0, high - 1)], 0.0)
    room = at_arrival(rooms) + jnp.where(asking[:, None], rooms[wanted], 0.0)
    if task == "copy":
        room = room.at[:, 0].add(arriving * 1.0)       # the line "a slip is arriving"
    x = jnp.concatenate([at_arrival(slips), (t == n)[:, None] * 1.0, room], 1)
    return x, slips[wanted], asking, n


def layer(key, inputs, outputs, scale=None, bias=0.0):
    return {"W": random.normal(key, (inputs, outputs)) * (scale or inputs ** -0.5), "b": jnp.zeros(outputs) + bias}


def apply(p, x):
    return x @ p["W"] + p["b"]


def lstm_layer(key, inputs, units):                    # forget gate starts at +1
    return layer(key, inputs + units, 4 * units, bias=jnp.zeros(4 * units).at[units:2 * units].set(1.0))


def lstm_step(p, x, state):
    h, c = state
    i, f, o, z = jnp.split(apply(p, jnp.concatenate([x, h])), 4)
    c = sigmoid(f) * c + sigmoid(i) * jnp.tanh(z)
    return sigmoid(o) * jnp.tanh(c), c


# ---------- the rack ----------
def by_content(memory, key, strength):
    size = jnp.sqrt((memory ** 2).sum(1) + 1e-12) * jnp.sqrt((key ** 2).sum() + 1e-12)
    return jax.nn.softmax(strength * (memory @ key / (size + 1e-6)))


def by_place(shares, back, stay, on, gamma):
    moved = back * jnp.roll(shares, -1) + stay * shares + on * jnp.roll(shares, 1)
    sharp = (moved + 1e-12) ** gamma
    return sharp / sharp.sum()


def write(memory, shares, erase, add):
    return memory * (1 - shares[:, None] * erase) + shares[:, None] * add


def find(dials, memory, before, d_loc, gate_fixed_open=False, content_only=False):
    """dials: key, strength, gate, gamma, shift (back, stay, on)."""
    gate = 1.0 if gate_fixed_open else sigmoid(dials[d_loc + 1])
    shares = gate * by_content(memory, jnp.tanh(dials[:d_loc]), softplus(dials[d_loc])) + (1 - gate) * before
    if content_only:
        return shares
    return by_place(shares, *jax.nn.softmax(dials[d_loc + 3:]), 1 + softplus(dials[d_loc + 2]))


def ntm(units=64, d_loc=12, holes=24, tape=False, learned_memory=False, open_reading=False, moving_writing=False):
    """tape=True: the writing head always moves one hole on; only the reading head is learned.

    open_reading: the reading head starts with an open gate, "stay" and key strength 5.
    moving_writing: the writing head starts with "keep the place" and "move on".
    """
    n_dials = d_loc + 6

    def start(key):
        a, b, c, d, e, f = random.split(key, 6)
        p = {"c": layer(a, INPUTS + d_loc, units), "o": layer(b, units + d_loc, TICKS), "ea": layer(c, units, 2 * d_loc),
             "r": layer(d, units, n_dials), "w": layer(e, units, n_dials)}
        if learned_memory:
            p["M0"] = random.normal(f, (d_loc,)) * 0.5
        if open_reading:
            p["r"]["b"] = p["r"]["b"].at[d_loc].set(5.0).at[d_loc + 1].set(3.0).at[d_loc + 4].set(3.0)
        if moving_writing:
            p["w"]["b"] = p["w"]["b"].at[d_loc + 1].set(-3.0).at[d_loc + 5].set(3.0)
        return p

    def run(p, x, n, key=None, holes=holes):
        first = jnp.zeros(holes).at[0].set(1.0)
        memory = jnp.tile(jnp.tanh(p["M0"]), (holes, 1)) if learned_memory else jnp.full((holes, d_loc), 1e-6)

        def turn(carry, line):
            memory, reading, writing, seen = carry
            h = jnp.tanh(apply(p["c"], jnp.concatenate([line, seen])))
            writing = jnp.roll(writing, 1) if tape else find(apply(p["w"], h), memory, writing, d_loc)
            erase, add = jnp.split(apply(p["ea"], h), 2)
            memory = write(memory, writing, sigmoid(erase), jnp.tanh(add))
            reading = find(apply(p["r"], h), memory, reading, d_loc)
            seen = reading @ memory
            return (memory, reading, writing, seen), (apply(p["o"], jnp.concatenate([h, seen])), (reading, writing))

        carry = (memory, first, jnp.roll(first, -1) if tape else first, jnp.zeros(d_loc))
        return lax.scan(turn, carry, x)[1]

    return start, run


def dnc(units=64, d_loc=12, holes=24):
    """One reading and one writing head, free list and links. Feed-forward controller."""
    def start(key):
        a, b, c, d, _, _ = random.split(key, 6)
        return {"c": layer(a, INPUTS + d_loc, units), "o": layer(b, units + d_loc, TICKS), "ea": layer(c, units, 2 * d_loc),
                "q": layer(d, units, 3 * d_loc + 8)}

    def run(p, x, n, key=None, holes=holes):
        zero = jnp.zeros(holes)

        def turn(carry, line):
            memory, usage, reading, writing, last, links, seen = carry
            h = jnp.tanh(apply(p["c"], jnp.concatenate([line, seen])))
            q = apply(p["q"], h)
            read_key, write_key, o = q[:d_loc], q[d_loc:2 * d_loc], q[3 * d_loc:]
            free, use_free_list, write_gate, mode = sigmoid(o[2]), sigmoid(o[3]), sigmoid(o[4]), jax.nn.softmax(o[5:])
            usage = (usage + writing - usage * writing) * (1 - free * reading)
            u = 1e-6 + (1 - 1e-6) * usage                 # free list: fill the emptiest hole first
            emptiest = jnp.argsort(u)
            s = u[emptiest]
            new = jnp.zeros(holes).at[emptiest].set((1 - s) * jnp.concatenate([jnp.ones(1), jnp.cumprod(s)[:-1]]))
            writing = write_gate * (use_free_list * new + (1 - use_free_list) * by_content(memory, write_key, 1 + softplus(o[1])))
            erase, add = jnp.split(apply(p["ea"], h), 2)
            memory = write(memory, writing, sigmoid(erase), jnp.tanh(add))
            links = ((1 - writing[:, None] - writing) * links + writing[:, None] * last) * (1 - jnp.eye(holes))
            last = (1 - writing.sum()) * last + writing
            found = by_content(memory, read_key, 1 + softplus(o[0]))
            reading = mode[0] * (links.T @ reading) + mode[1] * found + mode[2] * (links @ reading)
            seen = reading @ memory
            return (memory, usage, reading, writing, last, links, seen), (apply(p["o"], jnp.concatenate([h, seen])), (reading, writing))

        carry = (jnp.full((holes, d_loc), 1e-6), zero, zero, zero, zero, jnp.zeros((holes, holes)), jnp.zeros(d_loc))
        return lax.scan(turn, carry, x)[1]

    return start, run


# ---------- the rivals ----------
def lstm(units=96):
    def start(key):
        a, b = random.split(key)
        return {"c": lstm_layer(a, INPUTS, units), "o": layer(b, units, TICKS)}

    def run(p, x, n, **_):
        def turn(state, line):
            state = lstm_step(p["c"], line, state)
            return state, (apply(p["o"], state[0]), 0.0)
        return lax.scan(turn, (jnp.zeros(units),) * 2, x)[1]

    return start, run


def attention(width=48, positions="ordinary", layers=2, heads=4, table=130):
    """A small causal transformer. positions: ordinary, rotary, none, or restart: the count starts again
    at the bell, so an answer turn has the number of the slip it must return. While practising, restart
    also draws its numbers at random, in rising order, from 0 to 129."""
    per_head = width // heads

    def start(key):
        k = iter(random.split(key, 40))
        p = {"i": layer(next(k), INPUTS, width), "o": layer(next(k), width, TICKS)}
        for i in range(layers):
            p[f"l{i}"] = {"q": layer(next(k), width, width), "k": layer(next(k), width, width), "v": layer(next(k), width, width),
                          "m": layer(next(k), width, width, 0.3 * width ** -0.5), "a": layer(next(k), width, 2 * width),
                          "b": layer(next(k), 2 * width, width, 0.3 * width ** -0.5)}
        return p

    normal = lambda z: (z - z.mean(-1, keepdims=True)) / jnp.sqrt(z.var(-1, keepdims=True) + 1e-5)

    def run(p, x, n, key=None, **_):
        turns = x.shape[0]
        t = jnp.arange(turns)
        number = t
        if positions == "restart":
            count = jnp.sort(random.permutation(key, table)[:turns]) if key is not None else t
            number = jnp.where(t < n, count, jnp.where(t == n, table + 5, count[jnp.clip(t - n - 1, 0, turns - 1)]))
        z = apply(p["i"], x)
        if positions in ("ordinary", "restart"):
            angle = number.astype(float)[:, None] * jnp.exp(-jnp.log(10000.0) * jnp.arange(0, width, 2) / width)
            z = z + jnp.concatenate([jnp.sin(angle), jnp.cos(angle)], 1)
        for i in range(layers):
            block, u = p[f"l{i}"], normal(z)
            q, k, v = [apply(block[name], u).reshape(turns, heads, -1).transpose(1, 0, 2) for name in "qkv"]
            if positions == "rotary":
                angle = t[:, None] * jnp.exp(-jnp.log(10000.0) * jnp.arange(0, per_head, 2) / per_head)
                c, s, half = jnp.cos(angle), jnp.sin(angle), per_head // 2
                turn = lambda w: jnp.concatenate([w[..., :half] * c - w[..., half:] * s, w[..., :half] * s + w[..., half:] * c], -1)
                q, k = turn(q), turn(k)
            score = jnp.where(jnp.tril(jnp.ones((turns, turns), bool)), q @ k.transpose(0, 2, 1) / per_head ** 0.5, -1e9)
            z = z + apply(block["m"], (jax.nn.softmax(score) @ v).transpose(1, 0, 2).reshape(turns, width))
            z = z + apply(block["b"], jax.nn.gelu(apply(block["a"], normal(z))))
        return apply(p["o"], normal(z)), 0.0

    return start, run


# ---------- practising and testing ----------
def practise(run, task, steps, longest=10, batch=16, clip=10.0):
    """Adam, warm-up over 200 steps, rate falling over the last 30%, whole slope clipped at 10.
    A step whose slope is not a finite number is counted and its slope replaced by 0."""
    leaves, tree = jax.tree_util.tree_leaves, jax.tree_util.tree_map

    def loss(p, key):
        def one(key):
            a, b = random.split(key)
            x, y, asked, n = night(a, 1, longest, task)
            out, _ = run(p, x, n, key=b)
            cross = (jnp.maximum(out, 0) - out * y + jnp.log1p(jnp.exp(-jnp.abs(out)))).mean(1)
            return (cross * asked).sum() / n
        return jax.vmap(one)(random.split(key, batch)).mean()

    def step(carry, t, rate, key):
        p, m, v, bad = carry
        value, g = jax.value_and_grad(loss)(p, random.fold_in(key, t))
        size = jnp.sqrt(sum((q ** 2).sum() for q in leaves(g)))
        fine = jnp.isfinite(size)
        scale = jnp.where(fine, jnp.minimum(1.0, clip / (size + 1e-9)), 0.0)
        g = tree(lambda q: jnp.nan_to_num(q, nan=0.0, posinf=0.0, neginf=0.0) * scale, g)
        i = t + 1.0
        m = tree(lambda a, b: 0.9 * a + 0.1 * b, m, g)
        v = tree(lambda a, b: 0.99 * a + 0.01 * b * b, v, g)
        r = rate * jnp.minimum(1.0, i / 200) * jnp.clip((steps - t) / (0.3 * steps), 0.05, 1.0)
        p = tree(lambda q, a, b: q - r * (a / (1 - 0.9 ** i)) / (jnp.sqrt(b / (1 - 0.99 ** i)) + 1e-8), p, m, v)
        return (p, m, v, bad + ~fine), value

    @jax.jit
    def go(p, rate, key):
        zero = tree(jnp.zeros_like, p)
        (p, _, _, bad), losses = lax.scan(lambda c, t: step(c, t, rate, key), (p, zero, zero, 0), jnp.arange(steps))
        return p, bad, losses

    return go


def test(run, task, length, holes=64, nights=200):
    """For each of 200 nights with exactly `length` slips: the number of wrong ticks. Same nights for every machine."""
    @jax.jit
    def go(p):
        def one(key):
            x, y, asked, _ = night(key, length, length, task)
            out, _ = run(p, x, length, holes=holes)
            return (((out > 0) != (y > 0.5)) & asked[:, None]).sum()
        return jax.vmap(one)(random.split(random.PRNGKey(5000 + length), nights))
    return go
