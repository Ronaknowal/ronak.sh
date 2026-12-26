import numpy as np
from scipy import signal
import pilot_filter as p
for w,order in ((0.9,2),(0.6,2),(0.35,2)):
    t,y=p.template(w); pad=int(0.05*p.FS)
    x=np.concatenate([np.zeros(pad),y,np.zeros(pad)])
    c=signal.sosfilt(p.sections(300,6000,order),x); z=signal.sosfiltfilt(p.sections(300,6000,order),x)
    i0=np.argmin(x)
    for ms in (-0.6,-0.3,0,0.3,0.6,0.9,1.2,1.5,1.8,2.4,3.0):
        i=i0+int(ms*1e-3*p.FS); print(f"w{w} o{order} t{ms:+.1f}ms raw {x[i]:+.3f} causal {c[i]:+.3f} zero {z[i]:+.3f}")
    # local min near original trough
    win=slice(i0-int(3e-4*p.FS), i0+int(3e-4*p.FS)); print("near-trough causal min", c[win].min(), "global", c.min(), "max", c.max(), "zero max", z.max(), "raw max", x.max())
