import numpy as np

def covariance_rate(mixing):
    mixing=np.asarray(mixing,dtype=float)
    if (mixing.ndim != 2 or not all(1 <= size <= 4 for size in mixing.shape)
            or not np.isfinite(mixing).all() or np.max(np.abs(mixing)) > 3):
        raise ValueError('Use a finite matrix of noise coefficients.')
    return mixing@mixing.T

mixing=np.array([[1.0,0.0],[0.6,0.8]])
rate=covariance_rate(mixing)
time=1.5
difference=np.array([-1.0,1.0])
print('covariance rate:',rate.tolist())
print(f'E[X_T Y_T]={time*rate[0,1]:.6f}')
print(f'Var(Y_T-X_T)={time*difference@rate@difference:.6f}')
print('For f(x,y)=xy, the two symmetric Hessian entries cancel the one-half factor.')
