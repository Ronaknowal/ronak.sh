import importlib.util,sys,math
spec=importlib.util.spec_from_file_location('c',sys.argv[1]);c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)
H=lambda q:0 if q in(0,1) else -q*math.log2(q)-(1-q)*math.log2(1-q)
def inv(h):
    lo,hi=0,.5
    for _ in range(100):
        m=(lo+hi)/2
        if H(m)<h: lo=m
        else: hi=m
    return lo
for b in [1.5,1.55,1.56,1.5625,1.57,1.6,1.7,2,3,6,12]:
    r=c.converge(b,max_steps=400000,tol=1e-13)
    q=inv(1-r['rate']) if r['rate']<1 else 0
    t=1-H(.1*(1-q)+.9*q)
    print(b,r['steps'],round(r['rate'],6),round(r['relevance'],6),'family T at same R',round(t,6))
