"""Re-identify shared Rotunda features using the saved observations from both camera networks.

Run in rotunda/ with Python 3.11+, NumPy, Pillow and SciPy.
No parameters are estimated against the church mesh. The five-fold fit is
a diagnostic of the two coordinate systems, never applied to displayed points.
"""
from pathlib import Path
from collections import defaultdict
from hashlib import sha256
import json, gzip, argparse
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation

order=['onion17','onion18','onion19','onion20','onion21','onion22','onion23','fac31','onion9','edc10','onion11','onion12','onion13']
tol=.01

def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def camera_points(network,index):
    """Reconstruct raw keypoints at the common 1280 px image width."""
    observations=network['indices']
    rows=observations[:,0]==index
    ids=observations[rows,1]
    eye,R,lens=(network[q][index].astype('f8') for q in ['eye','R','lens'])
    np.testing.assert_allclose(R@R.T,np.eye(3),atol=2e-7)
    pos=(network['xyz'][ids].astype('f8')-eye)@R.T
    assert np.all(pos[:,2]>0)
    f,x,y,d=lens
    uv=pos[:,:2]/pos[:,2:]
    predicted=uv*f*(1+d*(uv**2).sum(axis=1,keepdims=True))+[x,y]
    return ids,predicted-network['residual'][rows]

def correspondences(a,b):
    # Mutual image matches, not 3D nearest neighbours. Only count one vote per photograph.
    left,uv=a
    right,xy=b
    dist,i=cKDTree(uv).query(xy)
    _,j=cKDTree(xy).query(uv)
    for t in np.flatnonzero((dist<tol)&(j[i]==np.arange(len(xy)))):
        yield (int(left[i[t]]),int(right[t])),xy[t],dist[t]

def similarity(x,y):
    a=x.mean(axis=0)
    b=y.mean(axis=0)
    u,s,vt=np.linalg.svd((x-a).T@(y-b))
    sign=np.sign(np.linalg.det(u@vt))
    u[:,2]*=sign
    r=u@vt
    scale=(s[0]+s[1]+s[2]*sign)/np.sum((x-a)**2)
    return r,scale,b-scale*(a@r)

def stats(z):
    return [float(v)for v in np.percentile(z,[5,50,95,100])]

def diagnose(x,y,shared):
    # Split on pair index only. Shared lenses make these checks correlated.
    folds=np.random.default_rng(354087).permutation(len(x))%5
    deviations=np.empty(len(x))
    scales=[]
    for f in range(5):
        test=folds==f
        r,scale,t=similarity(x[~test],y[~test])
        scales.append(float(scale))
        deviations[test]=np.linalg.norm(x[test]@r*scale+t-y[test],axis=1)
    r,a,t=similarity(x,y)
    raw=np.linalg.norm(x-y,axis=1)
    q=Rotation.from_matrix(r.T).as_rotvec(degrees=True)
    summary=dict(pairs=len(raw),shared=shared,raw=stats(raw),rotation=q.tolist(),scale=a,translation=t.tolist(),
                 cv=stats(deviations),scales=scales,regions=[])
    for name,mask in [('Below 12 m',y[:,1]<12),('12 to 21 m',(y[:,1]>=12)&(y[:,1]<21)),('Above 21 m',y[:,1]>=21)]:
        summary['regions'].append([name,int(mask.sum()),stats(raw[mask]),stats(deviations[mask])])
    return summary,raw,deviations

def measure(source,photos,dest):
    dest.mkdir(exist_ok=True,parents=True)
    source=source.resolve()
    inputs=[np.load(source/'sources'/(k+'.npz'))for k in ('ring','vault')]
    refs=[load(source/'sources'/(k+'.json'))for k in ('ring','vault')]
    names=[[r[0]for r in ls]for ls in refs]
    assert set(names[0])&set(names[1])==set(order)
    info={}
    observations=defaultdict(dict)
    errors=[]
    prepared=[]
    for name in order:
        i,j=(names[k].index(name)for k in range(2))
        provenance=refs[1][j]
        assert refs[0][i][4]==provenance[4]
        path=photos/(name+'.jpg')
        with Image.open(path)as im:
            w,h=im.size
            assert w==1280 and im.getexif().get(274,1)==1 and im.mode=='RGB'
        a=camera_points(inputs[0],i)
        b=camera_points(inputs[1],j)
        for p,pt,error in correspondences(a,b):
            if name not in observations[p]or error<observations[p][name][1]:
                observations[p][name]=(pt,error)
            errors.append(error)
        eye=[v['eye'][idx].astype('f8')for v,idx in zip(inputs,[i,j])]
        rotation=[v['R'][idx].astype('f8')for v,idx in zip(inputs,[i,j])]
        angle=np.degrees(np.arccos(np.clip((np.trace(rotation[0]@rotation[1].T)-1.)/2.,-1.,1.)))
        lenses=[v['lens'][idx].astype('f8')for v,idx in zip(inputs,[i,j])]
        info[name]=dict(photo=provenance,size=[w,h],camera=[i,j],counts=[len(a[0]),len(b[0])],
                        shift=float(np.linalg.norm(eye[0]-eye[1])),angle=float(angle),
                        f=[float(c[0])for c in lenses],k=[float(c[3])for c in lenses],
                        sha=sha256(path.read_bytes()).hexdigest(),matches=[])
        prepared.append(' '.join(map(str,[name,w,h,*inputs[1]['eye'][j],*inputs[1]['R'][j].ravel(),*inputs[1]['lens'][j],1.334])))
    ids=sorted(pair for pair,obs in observations.items()if len(obs)>=3)
    assert len(ids)==len(set(a for a,b in ids))==len(set(b for a,b in ids))
    assert len(ids)==1986
    ix=np.array(ids)
    x,y=(data['xyz'][ix[:,i]].astype('f8')for i,data in enumerate(inputs))
    report,raw,cv=diagnose(x,y,sum(len(observations[t])for t in ids))
    report['threshold']=tol
    report['maxDisagreement']=max(errors)
    surface=np.load(source/'metrics/witness.npz')
    gaps=[]
    for k,col in enumerate(['ring','vault']):
        offset=surface['offsets'][list(surface['names']).index(col)]
        gaps.append(surface['distance'][offset+ix[:,k]])
    records=[]
    for n,pair in enumerate(ids):
        for key,(uv,_)in observations[pair].items():
            assert np.all(uv>=0)and np.all(uv<=info[key]['size'])
            info[key]['matches'].append([n,*np.round(uv,3).tolist()])
        records.append([*pair,*np.rint(1000*x[n]).astype(int).tolist(),*np.rint(1000*y[n]).astype(int).tolist(),
                        round(1000*raw[n]),round(1000*cv[n]),*[round(float(v[n])*1000)for v in gaps]])
    dataset=dict(version=1,summary=report,points=records,photos=info)
    coded=json.dumps(dataset,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
    (dest/'features.bin').write_bytes(gzip.compress(coded,compresslevel=9,mtime=0))
    (dest/'analysis.json').write_text(json.dumps(report,indent=2)+'\n')
    (dest/'cameras.txt').write_text('\n'.join(prepared)+'\n')
    print('matched pairs',report['pairs'],'marks',report['shared'],'largest pixel disagreement',report['maxDisagreement'])
    print('median and p95',report['raw'][1:3],report['cv'][1:3])
    print('counts',[(k,len(v['matches']))for k,v in info.items()])
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--coverage',type=Path,required=True)
    ap.add_argument('--photos',type=Path,required=True)
    ap.add_argument('--out',type=Path,default=Path('.'))
    args=ap.parse_args()
    measure(args.coverage,args.photos,args.out)
