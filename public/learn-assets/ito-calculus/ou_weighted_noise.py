import math
from decimal import Decimal,localcontext

def ou_moments(theta,target,eta,mean0,variance0,time):
    if not ((theta == 0 or 0.05 <= theta <= 3) and (eta == 0 or 0.05 <= eta <= 1.2) and 0 <= variance0 <= 4 and (time == 0 or 1/8192 <= time <= 4) and abs(target) <= 2 and abs(mean0) <= 2):
        raise ValueError('Use the declared finite OU teaching ranges; exact zero rates/time are supported.')
    attenuation = math.exp(-theta*time)
    added = eta**2*time if theta == 0 else eta**2*(-math.expm1(-2*theta*time))/(2*theta)
    return target+(mean0-target)*attenuation, variance0*attenuation**2+added

def coupled_noise(theta,step):
    if not ((theta == 0 or 0.05 <= theta <= 3) and 1/8192 <= step <= 4):
        raise ValueError('Use a nonnegative reversion rate and positive step.')
    with localcontext() as context:
        context.prec = 70
        rate,h = Decimal(str(theta)),Decimal(str(step))
        covariance = h if rate == 0 else (1-(-rate*h).exp())/rate
        variance = h if rate == 0 else (1-(-2*rate*h).exp())/(2*rate)
        residual = variance-covariance**2/h
    return float(covariance),float(variance),float(residual)

mean,variance = ou_moments(1.3,-0.2,0.6,0.8,0.4,0.75)
print(f'mean={mean:.6f}; variance={variance:.6f}')
covariance,variance,residual = coupled_noise(1.3,0.25)
print(f'Cov(deltaW,J)={covariance:.6f}; Var(J)={variance:.6f}')
print(f'Var(J | deltaW)={residual:.9f}')
z1,z2 = 0.4,-0.7
delta_w = math.sqrt(0.25)*z1
weighted_noise = covariance/0.25*delta_w+math.sqrt(residual)*z2
print(f'deltaW={delta_w:.6f}; coupled J={weighted_noise:.6f}')
