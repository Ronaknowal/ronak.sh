import math
import numpy as np

def conditional_transform(time,state,step):
    if not (0 <= time <= 4 and abs(state) <= 3 and 1/8192 <= step <= 4):
        raise ValueError('Use finite bounded time, state and positive step.')
    nodes,weights=np.polynomial.hermite.hermgauss(5)
    later=state+math.sqrt(2*step)*nodes
    future=later**3-3*(time+step)*later
    expectation=float(weights@future)/math.sqrt(math.pi)
    current=state**3-3*time*state
    return current,expectation

current,future=conditional_transform(0.4,-0.7,0.3)
print(f'current transformed value: {current:.9f}')
print(f'conditional future mean: {future:.9f}')
print('Ito drift: f_t + f_xx/2 = -3x + 3x = 0')
print('diffusion coefficient: f_x = 3x^2 - 3t')
print('For W0=0: E[(W_T^3-3*T*W_T)^2] = 6*T^3')
