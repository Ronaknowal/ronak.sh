import math
import random

def solve_from_increments(increments,horizon,mu,sigma,initial):
    if (not 1 <= len(increments) <= 512 or not 0.0625 <= horizon <= 4
            or not 0.1 <= initial <= 3 or not -0.5 <= mu <= 1 or not 0 <= sigma <= 1.2
            or not all(math.isfinite(dw) and abs(dw) <= 20 for dw in increments)):
        raise ValueError('Use increments, positive time and positive start.')
    step=horizon/len(increments)
    euler=milstein=initial
    for dw in increments:
        euler *= 1+mu*step+sigma*dw
        milstein *= 1+mu*step+sigma*dw+sigma**2/2*(dw**2-step)
    exact=initial*math.exp((mu-sigma**2/2)*horizon+sigma*math.fsum(increments))
    if not all(math.isfinite(value) for value in (euler,milstein,exact)) or exact == 0:
        raise ArithmeticError('The result is outside representable arithmetic.')
    return euler,milstein,exact

rng=random.Random(17)
fine=[rng.gauss(0,1)/8 for _ in range(64)]
for group in (16,4,1):
    coarse=[math.fsum(fine[start:start+group]) for start in range(0,64,group)]
    euler,milstein,exact=solve_from_increments(coarse,1,0.4,0.6,1)
    print(f'{len(coarse)} steps: EM={euler:.6f}, Milstein={milstein:.6f}, exact={exact:.6f}')
print('Every exact endpoint uses the same summed Brownian increments.')
print('negative EM step:',solve_from_increments([-2],1,0.4,1,1)[0])
