"""Check the archived pixels, camera math, all refits and the actual atlas packets."""
from pathlib import Path
from itertools import combinations
import gzip
import json
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

base=Path(__file__).resolve().parent
tour=base.parent.parent
atlas=tour.parent/'atlas'
def load(p):return json.loads(p.read_text())
register=load(atlas/'packed/register.json')
labels=load(atlas/'tracks/controls.json')
xyz=load(atlas/'tracks/checks.json')
records=load(base/'evidence.json')
catalogue=load(tour/'src/landmarks.json')
poses={v[0]:v[4] for v in load(base/'rt-cameras.json')}
lenses=load(base/'rt-radial.json')
counts=np.zeros(6,dtype=int)
maxShift=0
maxReprojection=0

def project(cam,X):
    f,u,v,k=cam['lens']
    d=np.asarray(cam['R'])@(X-cam['eye'])
    assert d[2]>0
    xy=d[:2]/d[2]
    return np.array([u,v])+f*xy*(1+k*np.dot(xy,xy))

def check_camera(cam):
    key=cam['source'][0]
    pose,q=poses[key],lenses[key]
    w,h=cam['size']
    f,u,v,k=cam['lens']
    assert [q[s] for s in ['width','height','f','cx','cy','k']]==[w,h,f,u,v,k]
    assert abs(pose['aspect']-w/h)<1e-10
    assert pose['eye']==cam['eye']
    R=Rotation.from_quat(pose['quat']).as_matrix()
    assert np.max(abs(R.T*np.array([[1],[-1],[-1]])-cam['R']))<1.e-6
    span=2*np.tan(np.radians(pose['fov'])/2)
    assert abs(f*span-h*q['scale'])<1.e-7
    # Trace a regular array of camera rays back to original distorted pixels.
    uv=np.stack(np.meshgrid(np.linspace(.25,w-.25,15),np.linspace(.25,h-.25,15)),axis=-1).reshape(-1,2)
    ab=(uv-[u,v])/f
    xy=ab.copy()
    for _ in range(40):xy=ab/(1+k*(xy*xy).sum(axis=1,keepdims=True))
    assert np.all(np.abs(xy)<[.5*w/h*span,.5*span])
    rays=np.column_stack([xy[:,0],-xy[:,1],-np.ones(len(xy))])@R.T
    target=np.array([project(cam,np.array(pose['eye'])+ray) for ray in rays])
    return np.linalg.norm(target-uv,axis=1).max()

for key,d in records.items():
    # Reverse the same delta coding used in the 3D point cloud.
    n=register[key]['count']
    directory=tour/'dist/atlas'
    packed=gzip.decompress((directory/('b_'+key+'0.bin')).read_bytes())
    ids=np.frombuffer(gzip.decompress((directory/('t_'+key+'.bin')).read_bytes()),'u1')
    flags=np.frombuffer(packed,'<u2')[-n:].cumsum(dtype='<u2')
    points=np.frombuffer(packed,'<i4',count=3*n).reshape(3,-1).cumsum(axis=1,dtype='<i4').T
    ends=np.cumsum(flags&1023,dtype=int)
    assert len(ids)==ends[-1]
    assert list(np.flatnonzero(flags&32768))==[m['id'] for m in d['marks']]
    cams=d['cameras']
    C=catalogue[key]
    assert len(d['marks'])==len(C['marks'])
    assert d['selection']==[v['id'] for v in C['views']]
    for view in C['views']:
        cam=cams[str(view['id'])]
        assert all(view[t]==cam[t] for t in ('eye','R','lens','size'))
        maxReprojection=max(maxReprojection,check_camera(cam))
    for i,(m,c) in enumerate(zip(d['marks'],C['marks'])):
        idx=m['id']
        assert labels[key][i]==[idx,m['name']]==[c['id'],c['name']]
        assert xyz[key][str(idx)]==m['xyz']
        ref=np.array(m['xyz'])
        assert np.allclose(c['p'],ref,rtol=0,atol=5.01e-7)
        assert np.array_equal(np.rint(ref*1000),points[idx])
        obs=m['observations']
        rays=[j for j,_,_ in obs]
        assert sorted(rays)==list(ids[ends[idx]-len(rays):ends[idx]])
        assert c['rays']==rays and c['support']==len(rays)==int(flags[idx]&1023)
        assert len(set(rays))==len(rays)
        for j,p,r in obs:
            cam=cams[str(j)]
            assert max(abs(project(cam,ref)-p-r))<.01
            assert max(abs(np.array(cam['eye'])-register[key]['cameras'][j][1:4]))<1e-5
            if j in d['selection']:
                assert list(p)==C['views'][d['selection'].index(j)]['obs'][str(i)]
        def residual(x,exclude=None):
            return np.concatenate([project(cams[str(j)],x)-p for j,p,r in obs if j!=exclude])
        assert abs(np.median(np.linalg.norm(residual(ref).reshape(-1,2),axis=1))-c['px'])<=.005001
        if len(rays)==1:
            assert c['fit'] is None and not c['leave']
            continue
        assert len(rays)>=3 and set(map(int,c['leave']))==set(rays)
        # Independent numerical solver with a finite-difference Jacobian.
        for leave in [None]+rays:
            sol=least_squares(residual,ref,args=(leave,),jac='3-point',xtol=1e-13,gtol=1e-13,ftol=1e-13)
            assert sol.success
            result=c['fit'] if leave is None else c['leave'][str(leave)]
            maxShift=max(maxShift,np.linalg.norm(sol.x-result))
            assert maxShift<1.1e-6,(key,i,leave,maxShift)
            counts[5]+=1
    pairs=[(x,y) for x,y in combinations(C['marks'],2) if min(x['support'],y['support'])>=2]
    counts[:5]+=[len(cams),len(d['marks']),sum(x['support'] for x in C['marks']),len(pairs),
                 sum(bool(x['model'] and y['model']) for x,y in pairs)]
assert list(counts)==[25,45,257,330,139,296],counts
assert maxReprojection<.002,maxReprojection
print('Cameras, marks, marked pixels, pairs, model spans, refits',counts)
print('Worst refit difference %.4g m, ray discrepancy %.4g pixels'%(maxShift,maxReprojection))
