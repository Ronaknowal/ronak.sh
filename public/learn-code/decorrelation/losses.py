"""The two losses, for tables of outputs z1 and z2: one row per case, one column per output.

Row i of z1 and row i of z2 come from two photographs of the same case. Extra dimensions in front
are allowed, so that many networks can be trained side by side; every result has one number per network.
"""
import torch


def off_diagonal_squares(M):
    return (M ** 2).sum((-1, -2)) - (torch.diagonal(M, dim1=-2, dim2=-1) ** 2).sum(-1)


def vicreg_terms(z1, z2):
    """Agreement, variance, covariance: the three numbers that VICReg adds up with weights."""
    rows, width = z1.shape[-2:]
    agree = ((z1 - z2) ** 2).mean((-1, -2))
    vary = unlike = 0
    for z in (z1, z2):
        std = (z.var(-2) + 1e-4).sqrt()                               # down each column of the batch
        vary = vary + torch.relu(1 - std).mean(-1) / 2
        c = z - z.mean(-2, keepdim=True)
        covariance = c.mT @ c / (rows - 1)
        unlike = unlike + off_diagonal_squares(covariance) / width
    return agree, vary, unlike


def vicreg(z1, z2, agree=25., vary=25., unlike=1.):
    a, v, u = vicreg_terms(z1, z2)
    return agree * a + vary * v + unlike * u


def cross_correlation(z1, z2):
    """Entry (i, j): correlation of output i on photograph 1 with output j on photograph 2."""
    a, b = [(z - z.mean(-2, keepdim=True)) / (z.var(-2, keepdim=True, unbiased=False) + 1e-5).sqrt() for z in (z1, z2)]
    return a.mT @ b / z1.shape[-2]


def barlow_terms(z1, z2):
    """The diagonal should be 1, everything else 0. Both parts are divided by the width."""
    C = cross_correlation(z1, z2)
    width = C.shape[-1]
    return ((1 - torch.diagonal(C, dim1=-2, dim2=-1)) ** 2).sum(-1) / width, off_diagonal_squares(C) / width


def barlow_twins(z1, z2, off=.005):
    diagonal, rest = barlow_terms(z1, z2)
    return diagonal + off * rest


def infonce(z1, z2, tau=.1):
    """The outside reference: pick the partner out of the batch, both directions."""
    n = z1.shape[-2]
    z = torch.nn.functional.normalize(torch.cat([z1, z2], -2), dim=-1)
    S = z @ z.mT / tau
    S = S.masked_fill(torch.eye(2 * n, dtype=torch.bool, device=z.device), -1e9)
    partner = torch.cat([torch.arange(n) + n, torch.arange(n)]).to(z.device)
    return -(S.log_softmax(-1)[..., torch.arange(2 * n, device=z.device), partner]).mean(-1)
