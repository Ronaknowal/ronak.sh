from splat import *
P=torch.load("sp_16_30_1.pt")
with torch.no_grad():
    S=lambda q:round(psnr(draw(P,q)[0].reshape(-1,3),batch(q)[2]),2)
    for R in (3.,2.5,2.,1.7,4.,6.): print("held cameras at radius",R,S([cam(2*np.pi*(i+.37)/24,R) for i in range(24)]))
    o=torch.sigmoid(P[:,5]); s=P[:,2:4].exp(); print("splats",len(P),"opacity quartiles",np.percentile(o,[25,50,75]).round(2),"size",np.percentile(s,[5,50,95]).round(3),"numbers stored",P.numel(),"grid",4*64*64)
    ins=inside(P[:,:2].numpy()); print("centres inside a shape",ins.mean().round(3))
