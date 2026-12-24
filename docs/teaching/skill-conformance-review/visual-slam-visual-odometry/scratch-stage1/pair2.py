# real pair, right photograph turned by a known angle in software
import numpy as np, cv2, skimage.data as d
L,Rr,disp=d.stereo_motorcycle();disp=np.asarray(disp,float);g=lambda a:cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
f=994.978;K1=np.array([[f,0,311.193],[0,f,254.877],[0,0,1]]);K2=K1.copy();K2[0,2]+=31.086
from scipy.optimize import least_squares
Rtrue=cv2.Rodrigues(np.radians([2.,-5.,4.]))[0];M=K1@Rtrue@np.linalg.inv(K2);T=cv2.warpPerspective(g(Rr),M,(741,500),flags=cv2.INTER_LINEAR);ttrue=Rtrue@np.array([-1,0,0.])
cv2.imwrite('turned.png',T)
s=cv2.SIFT_create(2000);k1,a=s.detectAndCompute(g(L),None);k2,b=s.detectAndCompute(T,None);p1=np.array([k.pt for k in k1]);p2=np.array([k.pt for k in k2]);m=cv2.BFMatcher().knnMatch(a,b,k=2)
i=np.array([x[0].queryIdx for x in m]);j=np.array([x[0].trainIdx for x in m]);r=np.array([x[0].distance/x[1].distance for x in m]);P,Q=p1[i],p2[j]
dv=disp[np.rint(P[:,1]).astype(int).clip(0,499),np.rint(P[:,0]).astype(int).clip(0,740)];ok=np.isfinite(dv);q=np.c_[P[:,0]-dv,P[:,1],np.ones(len(P))]@M.T;q=q[:,:2]/q[:,2:];good=np.hypot(*(q-Q).T)<3
print('matches',len(P),'truth',ok.sum(),'right share',good[ok].mean())
for t in (.9,.8,.7,.6):
    z=ok&(r<t);print(t,'kept',z.sum(),'right',round(good[z].mean(),3),'of right kept',round(good[z].sum()/good[ok].sum(),3))
ra=lambda A,B:np.degrees(np.arccos(np.clip((np.trace(A.T@B)-1)/2,-1,1)));da=lambda x,y:np.degrees(np.arccos(np.clip(x.ravel()@y.ravel(),-1,1)))
for t in (9,.8):
    z=r<t;x,y=P[z],Q[z];gz,oz,dz=good[z],ok[z],dv[z]
    for seed in range(3):
        cv2.setRNGSeed(seed);E,mk=cv2.findEssentialMat(x,y,K1,cv2.RANSAC,.999,1.);n,R,tt,mm=cv2.recoverPose(E[:3],x,y,K1,mask=mk.copy());ii=mk.ravel()>0
        def res(w,full=False):
            RR=cv2.Rodrigues(w[:3])[0]@R;tv=tt.ravel()+w[3:];tv/=np.linalg.norm(tv);tx=np.array([[0,-tv[2],tv[1]],[tv[2],0,-tv[0]],[-tv[1],tv[0],0]]);F=np.linalg.inv(K1).T@tx@RR@np.linalg.inv(K1)
            h1=np.c_[x[ii],np.ones(ii.sum())];h2=np.c_[y[ii],np.ones(ii.sum())];l=h1@F.T;l1=h2@F
            return (RR,tv) if full else (h2*l).sum(1)/np.sqrt(l[:,0]**2+l[:,1]**2+l1[:,0]**2+l1[:,1]**2)
        sol=least_squares(res,np.zeros(6),loss='soft_l1',f_scale=.5);R3,t3=res(sol.x,True)
        def dep(R,t):
            X=cv2.triangulatePoints(K1@np.eye(3,4),K1@np.c_[R,t],x[ii].T,y[ii].T);Z=X[2]/X[3]*.193;Zt=f*.193/(dz[ii]+31.086);w=np.isfinite(Zt)&gz[ii];return round(np.median(abs(Z[w]/Zt[w]-1)),4),round(np.median(Z[w]/Zt[w]),4)
        print('ratio',t,'seed',seed,'inl',ii.sum(),'front',n,'wrong inl',round(1-gz[ii&oz].mean(),3),'R err %.2f dir %.1f'%(ra(R,Rtrue),da(tt,ttrue)),dep(R,tt.ravel()),'refined %.2f %.1f'%(ra(R3,Rtrue),da(t3,ttrue)),dep(R3,t3))
