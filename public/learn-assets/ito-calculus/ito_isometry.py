import math
import numpy as np

def finite_isometry(first_time,second_time,coefficient):
    if not (1/8192 <= first_time <= 4 and 1/8192 <= second_time <= 4 and math.isfinite(coefficient) and abs(coefficient) <= 3):
        raise ValueError('Use intervals in [1/8192,4] and a finite coefficient in [-3,3].')
    points,weights = np.polynomial.hermite.hermgauss(5)
    points *= math.sqrt(2)
    weights /= math.sqrt(math.pi)
    mean = second = energy = 0.0
    for i,z1 in enumerate(points):
        for j,z2 in enumerate(points):
            weight = weights[i]*weights[j]
            first = math.sqrt(first_time)*z1
            later = math.sqrt(second_time)*z2
            integral = coefficient*first+(coefficient+first)*later
            mean += weight*integral
            second += weight*integral**2
            energy += weight*(coefficient**2*first_time
                              +(coefficient+first)**2*second_time)
    return mean,second,energy

mean,second,energy = finite_isometry(0.25,0.75,0.7)
print(f'mean (rounded): {0.0 if abs(mean)<1e-12 else mean:.6f}')
print(f'integral second moment: {second:.6f}')
print(f'expected coefficient energy: {energy:.6f}')
print(f'analytic value: {0.7**2+0.25*0.75:.6f}')
