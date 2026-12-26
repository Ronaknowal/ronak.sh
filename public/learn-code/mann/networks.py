"""Networks that read one day turn by turn. Needs JAX; everything runs on one processor thread.

At turn t a network sees the drawing on the table and the basket called for the piece BEFORE.

    slate   our memory network: an LSTM controller beside a slate of 25 lines
    lstm    no slate
    list    attention over a list on which every drawing was already joined with its basket by hand
"""
import os

os.environ.setdefault("XLA_FLAGS", "--xla_cpu_multi_thread_eigen=false intra_op_parallelism_threads=1")
import jax
import jax.numpy as jnp
from jax import lax, random
from jax.nn import log_softmax, one_hot, sigmoid, softmax, softplus

NUMBERS, BASKETS = 40, 5
UNITS, LSTM_UNITS = 64, 96                             # of the memory network's controller; of the LSTM alone
WIDTH, LINES, FADE = 24, 25, 0.99                      # numbers on one line, lines on the slate, fading of the usage


def _layer(key, n_in, n_out):
    return {"W": random.normal(key, (n_in, n_out)) * n_in ** -0.5, "b": jnp.zeros(n_out)}


def _apply(p, x):
    return x @ p["W"] + p["b"]


def _unit(x):
    return x / jnp.sqrt((x ** 2).sum(-1, keepdims=True) + 1e-8)


def start(kind, key):
    """Random starting weights."""
    if kind == "list":
        a, b = random.split(key)
        return {"query": _layer(a, NUMBERS, 40), "key": _layer(b, NUMBERS, 40), "loud": jnp.array(1.5), "new": jnp.array(0.3)}
    seen = NUMBERS + BASKETS
    if kind == "lstm":
        a, b = random.split(key)
        p, units = {"cell": _layer(a, seen + LSTM_UNITS, 4 * LSTM_UNITS), "out": _layer(b, LSTM_UNITS, BASKETS)}, LSTM_UNITS
    else:
        a, b, c, d, e = random.split(key, 5)
        units = UNITS
        p = {"cell": _layer(a, seen + WIDTH + units, 4 * units), "out": _layer(b, units + WIDTH, BASKETS),
             "look": _layer(c, units, WIDTH), "note": _layer(d, units, WIDTH), "gate": _layer(e, units, 2)}
    p["cell"]["b"] = p["cell"]["b"].at[units:2 * units].set(1.0)              # start by keeping the state
    return p


def lstm_step(p, x, state):
    h, c = state
    i, f, o, z = jnp.split(_apply(p, jnp.concatenate([x, h])), 4)
    c = sigmoid(f) * c + sigmoid(i) * jnp.tanh(z)
    return sigmoid(o) * jnp.tanh(c), c


def write_down(slate, usage, read, old_line, note):
    """The published rule. The least used line is wiped in EVERY turn, also when the note goes to the line read a turn ago."""
    least = one_hot(jnp.argmin(usage), len(usage))
    write = old_line * read + (1 - old_line) * least
    return slate * (1 - least)[:, None] + write[:, None] * note, write


def run(kind, p, drawing, called):
    """One day: drawing [T, 40], called [T, 5] (basket of the piece before; zeros at first) -> scores [T, 5], look inside."""
    T = len(drawing)
    if kind == "list":
        name = jnp.concatenate([called[1:], jnp.zeros((1, BASKETS))])         # joined by hand
        loud = jnp.exp(p["loud"])
        like = _unit(_apply(p["query"], drawing)) @ _unit(_apply(p["key"], drawing)).T
        votes = jnp.where(jnp.tril(jnp.ones((T, T), bool), -1), jnp.exp(loud * like), 0.0)
        return jnp.log(votes @ name + jnp.exp(loud * p["new"]) + 1e-9), None
    x = jnp.concatenate([drawing, 2 * called], 1)
    if kind == "lstm":
        def turn(state, seen):
            state = lstm_step(p["cell"], seen, state)
            return state, _apply(p["out"], state[0])
        return lax.scan(turn, (jnp.zeros(LSTM_UNITS),) * 2, x)[1], None

    def turn(state, seen):
        slate, usage, read, got, hc = state
        hc = lstm_step(p["cell"], jnp.concatenate([seen, got]), hc)
        look, note = jnp.tanh(_apply(p["look"], hc[0])), jnp.tanh(_apply(p["note"], hc[0]))
        old_line, sharp = _apply(p["gate"], hc[0])
        old_line = sigmoid(old_line)
        slate, write = write_down(slate, usage, read, old_line, note)
        read = softmax((1 + 5 * softplus(sharp)) * (_unit(slate) @ _unit(look)))
        got = read @ slate
        usage = FADE * usage + read + write
        return (slate, usage, read, got, hc), (_apply(p["out"], jnp.concatenate([hc[0], got])), (old_line, read, write))

    empty = (jnp.full((LINES, WIDTH), 1e-6), jnp.zeros(LINES), jnp.zeros(LINES), jnp.zeros(WIDTH), (jnp.zeros(UNITS),) * 2)
    return lax.scan(turn, empty, x)[1]


def trainer(kind, rate, steps):
    """Adam with a warm-up of 100 steps and a slow end; gradients longer than 5 are cut."""
    tree, leaves = jax.tree_util.tree_map, jax.tree_util.tree_leaves

    def loss(p, drawing, called, basket):
        scores = jax.vmap(lambda d, c: run(kind, p, d, c)[0])(drawing, called)
        return -jnp.take_along_axis(log_softmax(scores), basket[..., None], -1).mean()

    @jax.jit
    def step(p, m, v, i, drawing, called, basket):
        value, g = jax.value_and_grad(loss)(p, drawing, called, basket)
        size = jnp.sqrt(sum((q ** 2).sum() for q in leaves(g)))
        g = tree(lambda q: q * jnp.minimum(1.0, 5 / (size + 1e-9)), g)
        m, v = tree(lambda a, b: 0.9 * a + 0.1 * b, m, g), tree(lambda a, b: 0.99 * a + 0.01 * b * b, v, g)
        now = rate * jnp.minimum(1.0, i / 100) * jnp.clip((steps - i) / (0.3 * steps), 0.05, 1.0)
        p = tree(lambda q, a, b: q - now * a / (1 - 0.9 ** i) / (jnp.sqrt(b / (1 - 0.99 ** i)) + 1e-8), p, m, v)
        return p, m, v, value

    return step
