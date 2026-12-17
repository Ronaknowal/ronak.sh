"""An autoencoder written with NumPy alone: forward pass, backward pass and Adam updates.

64 pixels -> 32 tanh units -> 2-number code -> 32 tanh units -> 64 pixels (sigmoid).
The loss is the squared error averaged over pixels and over the images in a batch.
"""
import numpy as np

from ae_common import load_digit_splits, per_example_error

SIZES = [64, 32, 2, 32, 64]


def init_params(seed=1, sizes=SIZES):
    """Weights drawn with standard deviation 1/sqrt(fan_in); biases start at zero."""
    rng = np.random.default_rng(seed)
    params = {}
    for i, (n_in, n_out) in enumerate(zip(sizes[:-1], sizes[1:])):
        params[f"W{i}"] = rng.normal(0.0, 1.0 / np.sqrt(n_in), size=(n_in, n_out))
        params[f"b{i}"] = np.zeros(n_out)
    return params


def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))


def forward(params, x):
    """Return the reconstruction and every intermediate the backward pass needs."""
    a1 = np.tanh(x @ params["W0"] + params["b0"])       # encoder hidden layer
    h = a1 @ params["W1"] + params["b1"]                # the code: 2 numbers, no squashing
    a3 = np.tanh(h @ params["W2"] + params["b2"])       # decoder hidden layer
    r = sigmoid(a3 @ params["W3"] + params["b3"])       # reconstruction, each pixel in (0, 1)
    return r, (x, a1, h, a3, r)


def encode(params, x):
    return np.tanh(x @ params["W0"] + params["b0"]) @ params["W1"] + params["b1"]


def decode(params, h):
    return sigmoid(np.tanh(h @ params["W2"] + params["b2"]) @ params["W3"] + params["b3"])


def loss_and_grads(params, x):
    """Mean squared reconstruction error of the batch and its gradient for every parameter."""
    r, (x, a1, h, a3, r) = forward(params, x)
    n, d = x.shape
    loss = np.mean((r - x) ** 2)
    d_r = 2.0 * (r - x) / (n * d)                      # dL/dr
    d_z3 = d_r * r * (1.0 - r)                         # through the sigmoid
    d_a3 = d_z3 @ params["W3"].T
    d_z2 = d_a3 * (1.0 - a3 ** 2)                      # through tanh
    d_h = d_z2 @ params["W2"].T                        # the error signal arriving at the code
    d_z0 = (d_h @ params["W1"].T) * (1.0 - a1 ** 2)
    grads = {
        "W3": a3.T @ d_z3, "b3": d_z3.sum(axis=0),
        "W2": h.T @ d_z2, "b2": d_z2.sum(axis=0),
        "W1": a1.T @ d_h, "b1": d_h.sum(axis=0),
        "W0": x.T @ d_z0, "b0": d_z0.sum(axis=0),
    }
    return loss, grads


def train(params, x_train, steps=6000, batch=64, lr=0.005, seed=2, report=None):
    """Adam on random mini-batches; `report` is called with (step, params) every 1,500 steps."""
    rng = np.random.default_rng(seed)
    m = {k: np.zeros_like(p) for k, p in params.items()}
    s = {k: np.zeros_like(p) for k, p in params.items()}
    beta1, beta2, eps = 0.9, 0.999, 1e-8
    for t in range(1, steps + 1):
        rows = rng.choice(len(x_train), size=batch, replace=False)
        _, grads = loss_and_grads(params, x_train[rows])
        for k in params:
            m[k] = beta1 * m[k] + (1 - beta1) * grads[k]
            s[k] = beta2 * s[k] + (1 - beta2) * grads[k] ** 2
            m_hat, s_hat = m[k] / (1 - beta1 ** t), s[k] / (1 - beta2 ** t)
            params[k] -= lr * m_hat / (np.sqrt(s_hat) + eps)
        if report and t % 1500 == 0:
            report(t, params)
    return params


def check_one_gradient(params, x, key="W1", index=(3, 0), eps=1e-6):
    """Compare one entry of the analytic gradient with a central finite difference."""
    _, grads = loss_and_grads(params, x)
    plus = {k: p.copy() for k, p in params.items()}
    minus = {k: p.copy() for k, p in params.items()}
    plus[key][index] += eps
    minus[key][index] -= eps
    numeric = (loss_and_grads(plus, x)[0] - loss_and_grads(minus, x)[0]) / (2 * eps)
    return grads[key][index], numeric


if __name__ == "__main__":
    pixels, labels, train_rows, val_rows, test_rows = load_digit_splits()
    x_train, x_val, x_test = pixels[train_rows], pixels[val_rows], pixels[test_rows]
    print(f"images: train {len(x_train)}, validation {len(x_val)}, test {len(x_test)}")

    params = init_params()
    analytic, numeric = check_one_gradient(params, x_train[:20])
    print(f"gradient check on one code weight: analytic {analytic:.6e}, finite difference {numeric:.6e}")

    mean_image = x_train.mean(axis=0)
    print(f"baseline, predict the mean training image: validation error {np.mean((x_val - mean_image) ** 2):.4f}")

    def report(t, p):
        tr = np.mean((forward(p, x_train)[0] - x_train) ** 2)
        va = np.mean((forward(p, x_val)[0] - x_val) ** 2)
        print(f"step {t}: train error {tr:.4f}  validation error {va:.4f}")

    train(params, x_train, report=report)

    errors = per_example_error(x_test, forward(params, x_test)[0])
    print(f"test error, mean over {len(x_test)} images: {errors.mean():.4f}")
    order = np.argsort(errors)
    for name, rows in (("best", order[:3]), ("worst", order[-3:])):
        text = ", ".join(f"digit {labels[test_rows][i]} {errors[i]:.4f}" for i in rows)
        print(f"{name} three test images: {text}")
    for digit in range(10):
        chosen = labels[test_rows] == digit
        print(f"  digit {digit}: {chosen.sum():2d} test images, mean error {errors[chosen].mean():.4f}")
