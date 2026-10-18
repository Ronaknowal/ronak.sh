import math

initial,w,time = 1.0,0.3,2.0
written_drift,sigma = 0.1,0.8
for name,ito_drift in [('written Ito',written_drift),
                        ('written Stratonovich',written_drift+sigma**2/2),
                        ('converted Ito',0.42)]:
    log_drift = ito_drift-sigma**2/2
    value = initial*math.exp(log_drift*time+sigma*w)
    mean = initial*math.exp(ito_drift*time)
    print(f'{name}: log drift={log_drift:.3f}, selected value={value:.6f}, mean={mean:.6f}')
