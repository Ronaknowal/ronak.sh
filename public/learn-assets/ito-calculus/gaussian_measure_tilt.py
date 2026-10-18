import math
import numpy as np

time,shift=0.7,0.4
nodes,weights=np.polynomial.hermite.hermgauss(48)
terminal=math.sqrt(2*time)*nodes
base=weights/math.sqrt(math.pi)
likelihood=np.exp(shift*terminal-shift**2*time/2)
weighted=base*likelihood
total=float(np.sum(weighted))
mean=float(np.sum(weighted*terminal))
variance=float(np.sum(weighted*(terminal-mean)**2))
print(f'total weight: {total:.9f}')
print(f'new mean: {mean:.9f}; target: {shift*time:.9f}')
print(f'new variance: {variance:.9f}; target: {time:.9f}')
print('This finite-horizon constant shift is normalized by the Gaussian moment formula.')
