"""Prediction errors as a teaching signal. A small network (4 inputs, 8 tanh hidden units, 2 outputs) with value
nodes for the hidden layer; the output is held at a target. After the errors settle, the local updates
(error x activity) are compared with the backprop gradient of 0.5 |target - output|^2 on the same input.
The error wires still use W_out transposed (weight transport is not removed here).
Seeds 3201-3220. Run: python -B backprop_link.py   (writes backprop_link.json)"""
import time
import numpy as np
from pclib import seeds, save

OFFSETS = [1.0, 0.1, 0.01]


def cos(a, b):
    return float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b)))


def compare(W_in, W_out, x, target, var_out=1.0, dt=0.05, steps=4000):
    h0 = np.tanh(W_in @ x)
    y0 = W_out @ h0
    # backprop
    dy = (target - y0)
    g_out = np.outer(dy, h0)
    g_in = np.outer((W_out.T @ dy) * (1 - h0 ** 2), x)
    # predictive coding: hidden value node h starts at its feedforward value
    h = h0.copy()
    for _ in range(steps):
        e_out = (target - W_out @ h) / var_out
        e_h = h - h0
        h = h + dt * (W_out.T @ e_out - e_h)
    e_out = (target - W_out @ h) / var_out
    e_h = h - h0
    p_out = np.outer(e_out, h)
    p_in = np.outer(e_h * (1 - h0 ** 2), x)
    moved = float(np.linalg.norm(dt * (W_out.T @ e_out - e_h)))
    return {'cos_in': cos(p_in, g_in), 'cos_out': cos(p_out, g_out),
            'ratio_in': float(np.linalg.norm(p_in) / np.linalg.norm(g_in)), 'ratio_out': float(np.linalg.norm(p_out) / np.linalg.norm(g_out)),
            'last_move': moved}


def check():
    """Run after the final runs (python -B backprop_link.py check): output variance 0.1 diverged at a step of 0.05;
    the same twenty networks at a step of 0.005 (40,000 steps), to test whether the step was the cause."""
    out = {'runs': []}
    for s in seeds():
        rng = np.random.default_rng(s)
        W_in, W_out = rng.normal(0, 0.5, (8, 4)), rng.normal(0, 0.5, (2, 8))
        x = rng.normal(0, 1, 4)
        direction = rng.normal(0, 1, 2)
        y0 = W_out @ np.tanh(W_in @ x)
        for off in OFFSETS:
            r = compare(W_in, W_out, x, y0 + off * direction, var_out=0.1, dt=0.005, steps=40000)
            r.update({'seed': s, 'offset': off, 'var_out': 0.1})
            out['runs'].append(r)
    for off in OFFSETS:
        rows = [r for r in out['runs'] if r['offset'] == off]
        print(f"check, output variance 0.1, step 0.005, target offset {off}: cosine first layer median "
              f"{np.median([r['cos_in'] for r in rows]):.4f} (min {np.min([r['cos_in'] for r in rows]):.4f}); second layer median "
              f"{np.median([r['cos_out'] for r in rows]):.4f}; size ratio first {np.median([r['ratio_in'] for r in rows]):.3f}; "
              f"largest last step {max(r['last_move'] for r in rows):.1e}")
    save('backprop_check', out)


def main():
    t0 = time.process_time()
    out = {'runs': []}
    for s in seeds():
        rng = np.random.default_rng(s)
        W_in, W_out = rng.normal(0, 0.5, (8, 4)), rng.normal(0, 0.5, (2, 8))
        x = rng.normal(0, 1, 4)
        direction = rng.normal(0, 1, 2)
        y0 = W_out @ np.tanh(W_in @ x)
        for off in OFFSETS:
            for var_out in [1.0, 0.1]:
                r = compare(W_in, W_out, x, y0 + off * direction, var_out=var_out)
                r.update({'seed': s, 'offset': off, 'var_out': var_out})
                out['runs'].append(r)
    for var_out in [1.0, 0.1]:
        for off in OFFSETS:
            rows = [r for r in out['runs'] if r['offset'] == off and r['var_out'] == var_out]
            q = lambda k: (float(np.median([r[k] for r in rows])), float(np.min([r[k] for r in rows])), float(np.max([r[k] for r in rows])))
            ci, co, ri, ro = q('cos_in'), q('cos_out'), q('ratio_in'), q('ratio_out')
            print(f"output variance {var_out}, target offset {off}: cosine first layer median {ci[0]:.4f} (min {ci[1]:.4f}), "
                  f"second layer {co[0]:.4f} (min {co[1]:.4f}); size ratio first {ri[0]:.3f} ({ri[1]:.3f}-{ri[2]:.3f}), "
                  f"second {ro[0]:.3f}; largest last step {max(r['last_move'] for r in rows):.1e}")
    out['cpu_s'] = time.process_time() - t0
    save('backprop_link', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    import sys
    check() if sys.argv[1:] == ['check'] else main()
