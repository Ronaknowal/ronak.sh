import math
from statistics import NormalDist

def growth_statistics(initial,mu,sigma,time):
    if not (0.1 <= initial <= 3 and -0.5 <= mu <= 1 and (sigma == 0 or 0.05 <= sigma <= 1.2) and (time == 0 or 0.0625 <= time <= 4)):
        raise ValueError('Use the declared finite teaching ranges; exact zero noise/time is supported.')
    center = math.log(initial)+(mu-sigma**2/2)*time
    spread = sigma*math.sqrt(time)
    mean = initial*math.exp(mu*time)
    median = math.exp(center)
    variance = mean**2*math.expm1(sigma**2*time)
    quantiles = [math.exp(center+spread*NormalDist().inv_cdf(p))
                 for p in (0.05,0.95)]
    return mean,median,variance,quantiles

mean,median,variance,quantiles = growth_statistics(1,0.2,1,2)
print(f'mean={mean:.6f}; median={median:.6f}; variance={variance:.6f}')
print('pointwise 5th/95th percentiles:',[round(q,6) for q in quantiles])
print(f'almost-sure long-run log rate: {0.2-1/2:.3f}')
print(f'second-moment exponential rate: {2*0.2+1:.3f}')
