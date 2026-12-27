"""The choir: twelve voices heard by a new singer (pilot, all numbers invented).

Voices (inputs x, notes per bar, clipped at 0):
  altos  0-3  mean 2, sd 1, correlation 0.6 among them (they follow one part)
  tenors 4-7  mean 2, sd 1, correlation 0.3 among them
  soloist 8   mean 2, sd 1.5, independent
  drone 9-11  mean 6, sd 0.3, independent (organ pedal, loud and steady)
The new singer sings y = w . x (linear rate neuron).
"""
import numpy as np

N_IN = 12
ALTO, TENOR, SOLO, DRONE = list(range(0, 4)), list(range(4, 8)), [8], [9, 10, 11]


def world(rho_a=0.6, rho_t=0.3, rho_x=0.0):
    mu = np.array([2.0] * 8 + [2.0] + [6.0] * 3)
    sd = np.array([1.0] * 8 + [1.5] + [0.3] * 3)
    R = np.eye(N_IN)
    for g, r in ((ALTO, rho_a), (TENOR, rho_t)):
        for i in g:
            for j in g:
                if i != j:
                    R[i, j] = r
    for i in ALTO:
        for j in TENOR:
            R[i, j] = R[j, i] = rho_x
    C = R * np.outer(sd, sd)
    return mu, C


def draw(rng, n, mu, C):
    L = np.linalg.cholesky(C)
    x = mu + rng.standard_normal((n, N_IN)) @ L.T
    return np.maximum(x, 0.0)


def top_eig(M):
    v, U = np.linalg.eigh(M)
    u = U[:, -1]
    return u * np.sign(u.sum()), v[::-1]


def cosang(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    return abs(float(a @ b))
