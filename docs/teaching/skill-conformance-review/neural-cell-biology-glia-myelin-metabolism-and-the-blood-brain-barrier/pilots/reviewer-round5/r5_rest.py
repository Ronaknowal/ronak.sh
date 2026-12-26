"""Design review N4, round 5: heat, barrier and the unit-loss world (reviewer's own code)."""
import sys, time
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
T0=time.process_time()
# ---------------- heat (Pennes, steady state)
K=0.528; RB,CB=1060.0,3840.0; RT=1041.0; OMS=(0.0154,0.003); QH=10383.0
sinkM=1.05e6*3.9*9.3e-9
print(f"sink (Marblestone's three) {sinkM*1e3:.3f} mW/g/K ; 11.6 mW/g -> {0.0116/sinkM:.4f} K")
for om in OMS:
    l=np.sqrt(K/(RB*CB*om)); sinkH=RB*CB*om/RT/1e3
    print(f"omega {om}: blood length {l*1e3:.3f} mm ; sink from Hong's inputs {sinkH*1e3:.1f} mW/g/K ;"
          f" own heat rise {QH/(RB*CB*om):.3f} K (Hong Q) / {0.0116/sinkH:.3f} K (11.6 mW/g) ; 1 K = {sinkH/0.0116:.2f} x own power")
    for a in [1e-4,5e-4,1e-2,4.55e-3]:
        p=4*np.pi*K*a*(1+a/l)
        print(f"   a={a*1e3:.2f} mm: {p*1e3:.3f} mW/K with blood, {4*np.pi*K*a*1e3:.3f} without; rival temp too high x{1+a/l:.3f}; power low by {100*a/(a+l):.1f} %")
    print(f"   rival temp within 10 %: a < {0.1*l*1e3:.3f} mm ; rival power within 10 %: a < {l/9*1e3:.3f} mm ; within 20 % temp: a < {0.2*l*1e3:.2f} mm")
    print(f"   flat face 40 mW/cm2 one side: {400*l/K:.2f} K")
omM=9.3e-9*RT*1e3
print(f"Marblestone flow as omega {omM:.5f} 1/s -> blood length {np.sqrt(K/(RB*CB*omM))*1e3:.2f} mm, sink {RB*CB*omM/RT:.1f} mW/g/K")
# ---------------- barrier
F=800/1500
for P in [1e-8,1e-7,1.1e-6,1e-5,1e-4]:
    print(f"P={P:.1e}: E = {100*(1-np.exp(-P*100*60/F)):.4f} % to {100*(1-np.exp(-P*200*60/F)):.4f} %")
LV=600e6/1.2e6
S=2*(0.1*8)+2*(0.05*8)+2*(0.05*0.1)
print(f"LV {LV:.0f} mm/mm3; broad face 0.8 mm2 -> {LV/2*0.8:.0f}; whole shank surface {S:.2f} mm2 -> LV*S/4 = {LV*S/4:.0f}; "
      f"40 um lattice -> {1/0.04**2:.0f} per mm2 if parallel")
print(f"[cpu {time.process_time()-T0:.2f}s]")
# ---------------- unit loss
DENS=300000.0; A50=60.0; THR=120.0; R_OUT,R_IN=0.150,0.005; KEEP=11/72; NEL=32
def gen(seed,alpha,sig):
    rng=np.random.default_rng(seed)
    n=rng.poisson(DENS*4/3*np.pi*(R_OUT**3-R_IN**3),NEL)
    el=np.repeat(np.arange(NEL),n); N=n.sum()
    r=(R_IN**3+rng.random(N)*(R_OUT**3-R_IN**3))**(1/3)
    A=A50*(0.050/r)**alpha*np.exp(sig*rng.standard_normal(N))
    u=rng.random(N)
    return el,r,A,u
def apply(cells,mech,x,nel=NEL):
    el,r,A,u=cells
    keep=el<nel; thr=THR
    if mech=="dead zone": keep&=r>x
    elif mech=="thinned 50um": keep&=~((r<0.050)&(u<x))
    elif mech=="weaker": A=A*x
    elif mech=="floor": thr=THR*x
    elif mech=="random": keep&=u<x
    m=keep&(A>=thr)
    a=A[m]; e=el[m]
    tops=np.array([a[e==i].max() for i in np.unique(e)]) if a.size else np.array([np.nan])
    return a.size,(np.median(a) if a.size else np.nan),tops.mean(),thr
RANGE={"dead zone":(0.005,0.15,+1),"thinned 50um":(0,1,+1),"weaker":(0.01,1,-1),"floor":(1,60,+1),"random":(0,1,-1)}
def tune(mech,tun):
    lo,hi,sgn=RANGE[mech]
    base=sum(apply(c,"day",0)[0] for c in tun)
    for _ in range(30):
        mid=(lo+hi)/2
        k=sum(apply(c,mech,mid)[0] for c in tun)/base
        # sgn +1: larger x loses more
        if (k>KEEP)==(sgn>0): lo=mid
        else: hi=mid
    return (lo+hi)/2
def tint(d):
    d=np.asarray(d); n=d.size; t=2.093 if n==20 else 2.262
    return d.mean(), d.mean()-t*d.std(ddof=1)/np.sqrt(n), d.mean()+t*d.std(ddof=1)/np.sqrt(n)
MECHS=["dead zone","thinned 50um","weaker","floor","random"]
for alpha,sig in [(2,0.3),(2,0.6),(1,0.3),(3,0.3)]:
    tun=[gen(s,alpha,sig) for s in range(5000,5005)]
    fin=[gen(s,alpha,sig) for s in range(5100,5120)]
    dial={m:tune(m,tun) for m in MECHS}
    print(f"\nworld alpha={alpha} sigma={sig}: listening radius {50*(A50/THR)**(1/alpha):.1f} um; dials "+", ".join(f"{m} {dial[m]:.4g}" for m in MECHS))
    for nel in [32,4]:
        res={}
        day=np.array([apply(c,"day",0,nel) for c in fin])
        res["day one"]=day
        for m in MECHS: res[m]=np.array([apply(c,m,dial[m],nel) for c in fin])
        print(f"  {nel} electrodes, 20 fresh arrays: MEDIAN over arrays [min, max]")
        print("   mechanism      kept share        median/threshold     median uV   largest/day-one largest   threshold uV")
        for m in ["day one"]+MECHS:
            x=res[m]; kept=x[:,0]/day[:,0]; mt=x[:,1]/x[:,3]; lg=x[:,2]/day[:,2]
            print(f"   {m:13s} {np.median(kept):.3f} [{kept.min():.3f},{kept.max():.3f}]  {np.nanmedian(mt):.3f} [{np.nanmin(mt):.3f},{np.nanmax(mt):.3f}]"
                  f"  {np.nanmedian(x[:,1]):7.1f}   {np.nanmedian(lg):.3f} [{np.nanmin(lg):.3f},{np.nanmax(lg):.3f}]   {x[0,3]:.0f}")
        mt={m:res[m][:,1]/res[m][:,3] for m in res}; lg={m:res[m][:,2]/day[:,2] for m in res}
        others=["thinned 50um","weaker","floor","random"]
        sep_m=sum(all(mt["dead zone"][i]<mt[o][i] for o in others) for i in range(20))
        sep_l=sum(all(lg["dead zone"][i]<lg[o][i] for o in ["weaker","random","thinned 50um"]) for i in range(20))
        gap=min(np.nanmin(mt[o]) for o in others)-np.nanmax(mt["dead zone"])
        print(f"   dead zone has the lowest median/threshold in {sep_m} of 20 arrays (gap between worst cases {gap:+.3f}); lowest largest spike in {sep_l} of 20")
        for a,b in [("weaker","random"),("weaker","thinned 50um"),("dead zone","weaker")]:
            d1=tint(mt[a]-mt[b]); d2=tint(lg[a]-lg[b])
            print(f"   paired {a} minus {b}: median/threshold {d1[0]:+.3f} [{d1[1]:+.3f},{d1[2]:+.3f}] ; largest ratio {d2[0]:+.3f} [{d2[1]:+.3f},{d2[2]:+.3f}]")
    print(f"  [cpu {time.process_time()-T0:.1f}s]",flush=True)
