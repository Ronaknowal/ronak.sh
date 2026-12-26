"""The error of one past client under the three plans, written out. Checked against the program that did the training."""
import numpy as np
import painter

# Z: the eye's description of the client's 20 colours, one row each.  y: the 20 marks.
def one_answer(Z, y, usual):
    return np.mean((Z @ usual - y) ** 2)

def shared_plus_correction(Z, y, usual, correction):
    return np.mean((Z @ (usual + correction) - y) ** 2)

def practise(Z, y, usual, pull, K=10):
    seen, asked = Z[:K], Z[K:]
    push = np.linalg.solve(seen.T @ seen + pull * np.eye(Z.shape[1]), seen.T @ (y[:K] - seen @ usual))
    return np.mean((asked @ (usual + push) - y[K:]) ** 2)

if __name__ == "__main__":
    world, body = painter.World(905, 0.0, 200), painter.new_body(1)
    rng = np.random.default_rng(0)
    usual, correction, log_pull = rng.normal(size=33) / 9, rng.normal(size=33) / 9, np.array([1.0])
    x, y = world.x[:1].astype(float), world.y[:1].astype(float)
    Z = painter.describe(body, x[0])
    for name, value in (("one answer", one_answer(Z, y[0], usual)), ("shared plus correction", shared_plus_correction(Z, y[0], usual, correction)),
                        ("practise", practise(Z, y[0], usual, np.exp(1.0)))):
        trained = painter.loss_and_slopes(name, body, usual, log_pull, correction[None], x, y, 10)[0]
        print(f"{name:24s}{value:.6f}   training program {trained:.6f}")
