"""Fixed-camera sensitivity of the retained hand measurements.

The published coordinates are not replaced. An auxiliary least-squares
fit to the observed pixels uses equal weights and no architectural terms.
Deleting one camera at a time measures sensitivity, not survey uncertainty.
"""
import json
from pathlib import Path
import numpy as np

def project(X, cameras):
    eye, R, lens, pix = cameras
    V=(R@(X-eye)[...,None])[...,0]
    assert (V[:,2]>0).all()
    x=V[:,:2]/V[:,2,None]
    f,cx,cy,k=lens.T
    gain=f*(1+k*np.sum(x*x,axis=1))
    uv=x*gain[:,None]+lens[:,1:3]
    # Differentiate the centered radial camera in world coordinates.
    J=gain[:,None,None]*np.eye(2)[None]+(2*f*k)[:,None,None]*(x[:,:,None]*x[:,None,:])
    G=R[:,:2,:]-x[:,:,None]*R[:,2:3,:]
    return uv-pix,(J@G)/V[:,2,None,None]

def fit(x,cams):
    X=x.copy()
    for _ in range(48):
        r,J=project(X,cams)
        d,_,rank,s=np.linalg.lstsq(J.reshape(-1,3),r.ravel(),rcond=None)
        if rank<3:return None
        X-=d
        if np.linalg.norm(d)<1e-10:break
    else:raise RuntimeError('Optimizer did not converge')
    return X

def prepare(mark,cameras):
    obs=mark['observations']
    links=np.array([i for i,*_ in obs])
    arrays=[np.array([cameras[str(i)][k]for i in links])for k in ('eye','R','lens')]
    arrays.append(np.array([xy for _,xy,r in obs]))
    x=np.array(mark['xyz'])
    r,J=project(x,arrays)
    target=np.array([r for _,_,r in obs])
    assert np.abs(r-target).max()<.01
    for i in range(3):
        shift=np.eye(3)[i]*1.e-6
        derivative=(project(x+shift,arrays)[0]-project(x-shift,arrays)[0])/2.e-6
        assert np.allclose(derivative,J[...,i],rtol=.000001,atol=.00001)
    out=dict(support=len(links),median_px=np.median(np.linalg.norm(r,axis=1)),max_px=np.linalg.norm(r,axis=1).max())
    if len(links)<2:return out
    D=arrays[0]-x
    D/=np.linalg.norm(D,axis=1)[:,None]
    out['angle_deg']=np.rad2deg(np.arccos(np.clip(np.min(np.abs(D@D.T)),0.,1.)))
    y=fit(x,arrays)
    out.update(fit=y.tolist(),fit_shift_m=np.linalg.norm(y-x))
    trials={}
    if len(links)>2:
        for i in links:
            sel=links!=i
            point=fit(x,[a[sel]for a in arrays])
            if point is not None:
                trials[str(i)]=point.tolist()
    out['omitted']=trials
    return out

def distance(A,B):return np.linalg.norm(np.array(A)-B)
def examine(A,B,MA,MB):
    baseline=distance(A['xyz'],B['xyz'])
    if not all('fit'in q for q in (MA,MB)):return dict(distance=baseline)
    base=distance(MA['fit'],MB['fit'])
    delta={}
    for n in sorted(set(MA['omitted'])|set(MB['omitted']),key=int):
        a=MA['omitted'].get(n,MA['fit'])
        b=MB['omitted'].get(n,MB['fit'])
        delta[n]=distance(a,b)-base
    return dict(distance=baseline,refit=base,shifts=delta,max_shift=max(map(abs,delta.values())) if delta else None)

def analyse(d):
    return [prepare(p,d['cameras']) for p in d['marks']]

if __name__=='__main__':
    evidence=json.load(open('evidence.json'))
    report={k:analyse(d) for k,d in evidence.items()}
    Path('stability.json').write_text(json.dumps(report,indent=1,allow_nan=False)+'\n')
    for k,d in evidence.items():
        M=report[k]
        print(k,len(d['cameras']),'cameras')
        for i,j in dict(unction=[(0,1),(2,3),(0,2),(1,3),(6,7),(4,5),(0,3)],adam=[(0,3),(1,2),(0,1),(2,3),(15,1),(16,2),(14,0),(17,3),(10,11),(12,13),(19,20),(6,8),(7,9),(6,7),(8,9)],women=[(1,0),(3,2),(0,2),(1,3),(0,4),(1,5),(2,6),(3,7),(8,11),(4,6),(9,10),(12,14),(4,5)])[k]:
            x=examine(d['marks'][i],d['marks'][j],M[i],M[j])
            mm=lambda key:round(x.get(key,0)*1000)
            print(i,j,mm('distance'),mm('refit'),mm('max_shift'))
