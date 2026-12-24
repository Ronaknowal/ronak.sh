from flat import *
def nearest(tr,te):
    ang=lambda q:np.arctan2(q[0][1],q[0][0]); out=[]
    for q in te:
        d=[abs((ang(q)-ang(z)+np.pi)%(2*np.pi)-np.pi) for z in tr]; out.append(batch([tr[int(np.argmin(d))]])[2])
    return psnr(torch.cat(out),batch(te)[2])
print("nearest",{n:round(nearest(ring(n),HELD),2) for n in (2,4,8,16,32,48)},"bg",round(psnr(torch.tensor(BG).float().expand(24*W,3),batch(HELD)[2]),2))
