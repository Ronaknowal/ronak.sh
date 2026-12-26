"""Design review N4, round 5: an independent fibre model (reviewer's own code).
Same physical constants as pilots/chain.py, different numerics: backward Euler
with a precomputed inverse for the passive part, exponential gate updates,
interpolated crossing times. Adds one thing chain.py cannot do: extra
capacitance at the node WITHOUT extra channels (a stand-in for the paranodal
membrane the chain leaves out)."""
import sys, time
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
T0 = time.process_time()
RHO=0.70; R_AX=4.7e4*1e-4; C_AX=1e-2; R_MY_L=800e-4; C_MY_L=0.6e-2; WRAP=15.4e-9
R_NODE=50e-4; E_NA=0.115; G_NA=1e4; V_HALF,K_M=0.030,0.006; V_HH,K_H=0.025,0.007
TAU_H=0.5e-3; V_MEAS=0.020

def vel(d_in, g, L, tau, node_len=1e-6, cap_load=1.0, n_int=12, seg=4, dt=2e-8, a=4, b=9):
    d_out=d_in/g; n_lam=max(1.0,(d_out-d_in)/2/WRAP)
    c_int=1/(1/C_AX+n_lam/C_MY_L); r_int=R_AX+R_MY_L*n_lam
    sl=(L-node_len)/seg
    lens=[];caps=[];gl=[];isn=[]
    for k in range(n_int+1):
        ar=np.pi*d_in*node_len
        lens.append(node_len);caps.append(C_AX*ar*cap_load);gl.append(ar/R_NODE);isn.append(True)
        if k<n_int:
            ar=np.pi*d_in*sl
            for _ in range(seg):
                lens.append(sl);caps.append(c_int*ar);gl.append(ar/r_int);isn.append(False)
    lens=np.array(lens);caps=np.array(caps);gl=np.array(gl);nodes=np.where(isn)[0]
    gax=(np.pi*d_in**2/4)/(RHO*(lens[:-1]+lens[1:])/2)
    n=len(caps)
    G=np.diag(gl)
    for i in range(n-1):
        G[i,i]+=gax[i];G[i+1,i+1]+=gax[i];G[i,i+1]-=gax[i];G[i+1,i]-=gax[i]
    A=np.diag(caps/dt)+G
    # clamp node 0 during the stimulus: solve with row 0 replaced
    Minv=np.linalg.inv(A)
    Ac=A.copy();Ac[nodes[0],:]=0;Ac[nodes[0],nodes[0]]=1.0
    Mc=np.linalg.inv(Ac)
    gmax=G_NA*np.pi*d_in*node_len
    V=np.zeros(n);m=np.zeros(nodes.size);h=np.ones(nodes.size)
    tc=np.full(nodes.size,np.nan)
    em=np.exp(-dt/tau);eh=np.exp(-dt/TAU_H)
    t=0.0;tmax=0.3e-3+12*L/2.0
    cd=caps/dt
    while t<tmax:
        vn=V[nodes]
        rhs=cd*V
        rhs[nodes]+=gmax*m**3*h*(E_NA-vn)
        if t<0.1e-3:
            rhs[nodes[0]]=E_NA
            Vn=Mc@rhs
        else:
            Vn=Minv@rhs
        vnn=Vn[nodes]
        new=np.isnan(tc)&(vnn>=V_MEAS)
        if new.any():
            idx=np.where(new)[0]
            tc[idx]=t+dt*(V_MEAS-vn[idx])/np.maximum(vnn[idx]-vn[idx],1e-12)
            if not np.isnan(tc[:b+1]).any(): break
        minf=1/(1+np.exp(-np.clip((vnn-V_HALF)/K_M,-50,50)))
        hinf=1/(1+np.exp(np.clip((vnn-V_HH)/K_H,-50,50)))
        m=minf+(m-minf)*em; h=hinf+(h-hinf)*eh
        V=Vn;t+=dt
        if t>0.6e-3 and np.isnan(tc[2]): break
    if np.isnan(tc[a]) or np.isnan(tc[b]) or tc[b]<=tc[a]: return np.nan
    return (b-a)*L/(tc[b]-tc[a])

def cpu(): return time.process_time()-T0
TAU=2.125e-6
mode=sys.argv[1]
if mode=="time":
    v=vel(10e-6,0.69,1150e-6,TAU); print(f"v(10um,1150)={v:.2f} (chain.py: 87.04) cpu {cpu():.2f}s")
    v=vel(10e-6,0.69,1150e-6,TAU,dt=1e-8); print(f"  dt halved: {v:.2f} cpu {cpu():.2f}s")
    v=vel(2.6e-6,0.62,329e-6,TAU); print(f"mouse 329: {v:.2f} (chain.py 27.43) cpu {cpu():.2f}s")
if mode=="A":
    print("A. reproduction, node 1 um, no extra load, tau 2.125 us")
    LS=[100,150,250,400,600,800,1150,1600,2500,4000]
    vs=[vel(10e-6,0.69,L*1e-6,TAU) for L in LS]
    print(" 10um L:",LS);print("      v:",[round(x,2) for x in vs])
    MS=[200,329,479,700]
    for nl in [1,8]:
        vm=[vel(2.6e-6,0.62,L*1e-6,TAU,node_len=nl*1e-6) for L in MS]
        print(f" mouse node {nl}um L:",MS,[round(x,2) for x in vm],f"v329/v479={vm[1]/vm[2]:.3f} v329/v700={vm[1]/vm[3]:.3f}")
    for d in [1,20]:
        v=vel(d*1e-6,0.69,100*d*1e-6,TAU);print(f" similarity d={d}: v={v:.2f}, hop {100*d/v:.2f} us")
    print(f" cpu {cpu():.1f}s")
if mode=="B":
    print("B. capacitance added at the node without channels (load x k), node 1 um")
    LS=[150,400,1150,2500]; MS=[200,329,479,700,1000]
    for tm in [1,8]:
        for k in [10,40]:
            vs=[vel(10e-6,0.69,L*1e-6,TAU*tm,cap_load=k) for L in LS]
            vm=[vel(2.6e-6,0.62,L*1e-6,TAU*tm,cap_load=k) for L in MS]
            print(f" tau x{tm} load x{k}: 10um",dict(zip(LS,[round(x,1) for x in vs])))
            print(f"      mouse",dict(zip(MS,[round(x,2) for x in vm])),f"v329/v479={vm[1]/vm[2]:.3f} v329/v700={vm[1]/vm[3]:.3f} v329/v1000={vm[1]/vm[4]:.3f}")
            print(f"      cpu {cpu():.1f}s",flush=True)
if mode=="C":
    print("C. sheath ratio at outer 14.5 um, L=100 d_in, load x1 and x20")
    for k in [1,20]:
        gs=[0.4,0.5,0.6,0.7,0.77]
        vs=[vel(14.5e-6*g,g,100*14.5e-6*g,TAU,cap_load=k) for g in gs]
        print(f" load x{k}:",dict(zip(gs,[round(x,1) for x in vs])))
    print(" tau x8, no load, mouse:")
    MS=[200,329,479,700]
    vm=[vel(2.6e-6,0.62,L*1e-6,TAU*8) for L in MS]
    print("  ",dict(zip(MS,[round(x,2) for x in vm])),f"v329/v479={vm[1]/vm[2]:.3f}")
    print(f" cpu {cpu():.1f}s")
