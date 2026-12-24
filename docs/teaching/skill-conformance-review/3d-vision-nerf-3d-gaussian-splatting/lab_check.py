import sys,json,numpy as np; sys.path.insert(0,'public/learn-code/nerf'); sys.dont_write_bytecode=True
import wrong_shape as w; from floor_plan import *; import one_ray, torch, fit_splats as fs
js=json.load(open(sys.argv[1])); 
worst=np.zeros(3); big=0
for v,rows in js['drum'].items():
    v=int(v); tr=training_angles(v); al=np.deg2rad(np.arange(360))
    t=[w.repaint(s,tr,al) for s in('true','drum')]; cp=take_pictures(1,[camera(x) for x in tr[gap(al,tr)[1]]])
    for a in range(360):
        T=t[0][1][a*64:a*64+64]; v3=[]
        for m in (t[0][0][a*64:a*64+64],t[1][0][a*64:a*64+64],cp[a]):
            e=np.mean((m-T)**2); v3.append(999 if e<1e-12 else -10*np.log10(e))
        d=np.abs(np.array(v3)-rows[a]); big+=(d>.05).any(); 
        if (d>.05).any(): print(v,a,np.round(v3,2),np.round(rows[a],2))
        worst=np.maximum(worst,d)
print('drum worst dB',worst,'cases off',big,'of',4*360)
lg=lambda x:np.log(np.array(x)/(1-np.array(x)))
P=torch.tensor([[*s['at'],*np.log(s['widths']),s['turn'],lg(s['peak']),*lg(s['colour'])] for s in js['S']]).float()
src=open('public/learn-code/nerf/fit_splats.py').read().replace(' + .3 ** 2  #',' #'); ns={'__name__':'x'}; exec(src,ns)
r=ns['draw'](P,[camera(np.deg2rad(a)) for a in range(0,360,5)])[0].numpy(); src2=src.replace('torch.argsort(Z, 1)','torch.argsort(-Z, 1)'); n2={'__name__':'x'}; exec(src2,n2); r2=n2['draw'](P,[camera(np.deg2rad(a)) for a in range(0,360,5)])[0].numpy()
J=np.array(js['splat']); print('splats',np.abs(J[:,0]-r).max(),np.abs(J[:,1]-r2).max())
e=np.zeros(4)
for m,p,pix,mean,med,left in js['ray']:
    k=4000; L=np.repeat(one_ray.length/k,k); d=np.repeat([m,0,p,6.],k); g=np.repeat(one_ray.grey,k); _,T,W,px,mn=one_ray.along_ray(L,d,g); edge=1+np.cumsum(L); md=edge[np.searchsorted(np.cumsum(W),W.sum()/2)]
    e=np.maximum(e,np.abs([px-pix,mn-mean,md-med,T[-1]-left]))
print('ray pixel, mean, median, left',e,'of',len(js['ray']))
