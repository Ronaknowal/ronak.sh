import torch
from torch.autograd.functional import hessian, jacobian

def end_slope(support_loss, query_loss, phi, pull):
    """phi: end point, one vector. Returns the slope at the start."""
    H = hessian(support_loss, phi)
    v = jacobian(query_loss, phi)
    return torch.linalg.solve(torch.eye(len(phi)) + H / pull, v)
