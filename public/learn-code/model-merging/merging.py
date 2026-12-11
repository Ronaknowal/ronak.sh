"""Weight-space merging methods written from tensor operations.

Every function takes PyTorch state dicts (name -> tensor) with identical keys
and shapes, and returns a new state dict. Nothing here trains a model.
"""
import math
import torch


def check_compatible(*state_dicts):
    """Merging is element-wise, so every model must have the same names and shapes."""
    first = state_dicts[0]
    for other in state_dicts[1:]:
        if other.keys() != first.keys():
            raise ValueError("parameter names differ")
        for name in first:
            if other[name].shape != first[name].shape:
                raise ValueError(f"shape differs at {name}")


def task_vector(base, tuned):
    """tau = theta_tuned - theta_base, one tensor per parameter name."""
    return {k: tuned[k] - base[k] for k in base}


def add(base, delta, scale=1.0):
    return {k: base[k] + scale * delta[k] for k in base}


def flat(sd):
    return torch.cat([t.reshape(-1) for t in sd.values()])


def cosine(a, b):
    a, b = flat(a), flat(b)
    return float(a @ b / (a.norm() * b.norm()))


def linear(models, weights=None):
    """Weighted average of full weights; uniform when weights is None."""
    weights = weights or [1.0 / len(models)] * len(models)
    total = sum(weights)
    return {k: sum(w * m[k] for w, m in zip(weights, models)) / total for k in models[0]}


def task_arithmetic(base, tuned_models, lam):
    """theta = base + lam * sum_i tau_i  (Ilharco et al.)."""
    taus = [task_vector(base, m) for m in tuned_models]
    return {k: base[k] + lam * sum(t[k] for t in taus) for k in base}


def trim(tau, keep):
    """Keep the top `keep` fraction of entries by magnitude across the whole vector."""
    v = flat(tau).abs()
    n_keep = max(1, int(round(keep * v.numel())))
    threshold = v.kthvalue(v.numel() - n_keep + 1).values   # the n_keep-th largest magnitude
    return {k: torch.where(t.abs() >= threshold, t, torch.zeros_like(t)) for k, t in tau.items()}


def elect_and_merge(taus, sign_rule="mass"):
    """TIES steps 2 and 3 on (already trimmed) task vectors.

    sign_rule="mass": sign of the sum (the side with more total magnitude wins);
    sign_rule="count": the sign held by more nonzero entries (ties go to +).
    Disjoint mean: average only nonzero entries that agree with the elected sign.
    """
    merged = {}
    for k in taus[0]:
        stack = torch.stack([t[k] for t in taus])
        if sign_rule == "mass":
            sign = torch.sign(stack.sum(0))
        else:
            votes = torch.sign(stack).sum(0)
            sign = torch.where(votes >= 0, 1.0, -1.0)
        agree = (torch.sign(stack) == sign) & (stack != 0)
        count = agree.sum(0).clamp(min=1)
        merged[k] = (stack * agree).sum(0) / count
    return merged


def ties(base, tuned_models, keep=0.2, lam=1.0, sign_rule="mass"):
    """TIES-Merging (Yadav et al.): trim, elect sign, disjoint merge, then base + lam * tau_m."""
    taus = [trim(task_vector(base, m), keep) for m in tuned_models]
    return add(base, elect_and_merge(taus, sign_rule), lam)


def dare(tau, drop, generator):
    """DARE (Yu et al.): drop each delta with probability `drop`, rescale survivors by 1/(1-drop)."""
    out = {}
    for k, t in tau.items():
        keep_mask = torch.rand(t.shape, generator=generator) >= drop
        out[k] = t * keep_mask / (1.0 - drop)
    return out


def dare_ties(base, tuned_models, drop, lam=1.0, seed=0):
    g = torch.Generator().manual_seed(seed)
    taus = [dare(task_vector(base, m), drop, g) for m in tuned_models]
    return add(base, elect_and_merge(taus, "mass"), lam)


def dare_linear(base, tuned_models, drop, lam=1.0, seed=0):
    g = torch.Generator().manual_seed(seed)
    taus = [dare(task_vector(base, m), drop, g) for m in tuned_models]
    return {k: base[k] + lam * sum(t[k] for t in taus) for k in base}


def slerp_tensor(a, b, t, dot_threshold=0.9995):
    """Spherical interpolation of one tensor pair.

    The angle comes from the normalised vectors; the coefficients are then applied
    to the original tensors, so the result keeps the parents' norm only when the
    two norms are equal. Nearly parallel tensors fall back to linear interpolation.
    """
    va, vb = a.reshape(-1).double(), b.reshape(-1).double()
    dot = float((va / va.norm()) @ (vb / vb.norm()))
    if abs(dot) > dot_threshold:
        return (1 - t) * a + t * b
    omega = math.acos(max(-1.0, min(1.0, dot)))
    s = math.sin(omega)
    return (math.sin((1 - t) * omega) / s) * a + (math.sin(t * omega) / s) * b


def slerp(model_a, model_b, t):
    """Per-tensor SLERP between exactly two models, as merge tools apply it."""
    return {k: slerp_tensor(model_a[k], model_b[k], t).to(model_a[k].dtype) for k in model_a}
