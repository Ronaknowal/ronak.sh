from decimal import Decimal,localcontext

def exact_errors(mu,sigma,time,steps,method='euler'):
    if (type(steps) is not int or not 1 <= steps <= 1024 or method not in ('euler','milstein')
            or not -0.5 <= mu <= 1 or not (sigma == 0 or 0.05 <= sigma <= 1.2) or not 0.25 <= time <= 2):
        raise ValueError('Use a supported method and integer step count.')
    with localcontext() as context:
        context.prec=90
        m,s,t=map(lambda x:Decimal(str(x)),(mu,sigma,time))
        h=t/steps
        v=s*s*h
        extra=v*v/2 if method=='milstein' else Decimal(0)
        second_exact=((2*m+s*s)*t).exp()
        second_numeric=((1+m*h)**2+v+extra)**steps
        cross=(m*t).exp()*(1+m*h+v+extra)**steps
        squared=second_exact+second_numeric-2*cross
        bias=(1+m*h)**steps-(m*t).exp()
        if squared < 0:
            raise ArithmeticError('Insufficient working precision.')
        return float(squared.sqrt()),float(bias)

for steps in (4,16,64,256):
    for method in ('euler','milstein'):
        rms,bias=exact_errors(0.4,0.6,1,steps,method)
        print(f'{method}, n={steps}: RMS={rms:.8f}, mean bias={bias:.8f}')
rms,bias=exact_errors(0,0.05,0.25,512,'milstein')
print(f'small-error case: RMS={rms:.12e}, mean bias={bias:.1f}')
