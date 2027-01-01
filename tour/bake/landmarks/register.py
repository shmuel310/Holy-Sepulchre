"""Prepare photo projections and structured evidence for the live 3D ruler."""
import hashlib,json,math
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
from PIL import Image
selection={
 'unction':['stoneT14','stoneT13','stoneT58'],
 'adam':['adamnew26','adamnew16','adamnew25'],
 'women':['women22','women14','women29']
}
def camera(name,c,R,lens,size,region):
    w,h=size
    f,cx,cy,k=lens
    R=Rotation.from_matrix(R).as_matrix()
    # The undistorted view must include the four source corners. For a
    # positive radial term a smaller radius can reach the largest offset.
    r2=(max(cx,w-cx)**2+max(cy,h-cy)**2)/f**2
    r=1.
    for _ in range(12):
        r-=(r*(1+k*r*r*r2)-1)/(1+3*k*r*r*r2)
    assert abs(r*(1+k*r*r*r2)-1)<1.e-9 and r>0 and 1+3*k*r*r*r2>.05
    scale=1.015*max(1,r)*max(2*max(cx,w-cx)/w,2*max(cy,h-cy)/h)
    q=Rotation.from_matrix(R.T@np.diag([1,-1,-1])).as_quat()
    args=dict(eye=c.tolist(),quat=q.tolist(),fov=math.degrees(2*math.atan(scale*h/(2*f))),
        ev=1.58 if region==4 else 1.334,walk=True,near=.045,region=region,context=True,
        onlyShrine=False,cut=200,crossCut=200,adjust=0,cleared=False,aspect=w/h)
    return [name,0,'Landmarks · '+name,'Photo registration',args],dict(f=f,cx=cx,cy=cy,k=k,width=w,height=h,scale=scale)
def read(p):
    return json.loads(p.read_text())
def out(p,d):
    p.write_text(json.dumps(d,ensure_ascii=False,indent=1,allow_nan=False)+'\n')
def build(atlas,source,photos,folder):
    labels=read(atlas/'tracks'/'controls.json')
    coords=read(atlas/'tracks'/'checks.json')
    result={};poses=[];lenses={}
    for k,names in selection.items():
        z=np.load(source/(k+'.npz'),allow_pickle=False)
        frames=read(source/(k+'.json'))
        index={r[0]:i for i,r in enumerate(frames)}
        c,p=z['indices'].T
        ids=np.flatnonzero(z['manual'])
        assert np.array_equal(ids,[item[0] for item in labels[k]])
        X=z['xyz'][ids].astype(float)
        C=z['eye'].astype(float)
        L=z['lens'].astype(float)
        R=z['R'].astype(float)
        marks=[]
        for n,(identifier,label) in enumerate(labels[k]):
            assert X[n].tolist()==coords[k][str(identifier)]
            indices=np.flatnonzero(p==identifier)
            obs=[]
            for j in indices:
                i=int(c[j])
                f,u,v,d=L[i]
                local=R[i]@(X[n]-C[i])
                assert local[2]>0
                xy=local[:2]/local[2]
                predicted=xy*(1+d*(xy@xy))*f+[u,v]
                residual=z['residual'][j].astype(float)
                observed=predicted-residual
                if frames[i][0] in names:
                    assert np.max(abs(observed-np.rint(observed)))<.01
                    observed=np.rint(observed)
                obs.append([i,observed.tolist(),residual.tolist()])
            assert len(obs)==len(set(c[indices]))
            marks.append(dict(id=identifier,name=label,xyz=X[n].tolist(),observations=obs))
        cameras={}
        for i in np.unique(c[z['manual'][p].astype(bool)]):
            key=frames[i][0]
            file=photos/(key+'.jpg')
            with Image.open(file)as im:
                size=im.size
                im.verify()
            if key in names:
                entry,lens=camera(key,C[i],R[i],L[i],size,4 if k=='adam' else 2)
                poses.append(entry);lenses[key]=lens
            cameras[int(i)]=dict(source=frames[i],size=size,eye=C[i].tolist(),R=R[i].tolist(),
                lens=L[i].tolist(),sha=hashlib.sha256(file.read_bytes()).hexdigest())
        result[k]=dict(marks=marks,cameras=cameras,selection=[index[s]for s in names])
    out(folder/'evidence.json',result)
    out(folder/'rt-cameras.json',poses)
    out(folder/'rt-radial.json',lenses)
if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--atlas',type=Path,required=True)
    p.add_argument('--source',type=Path,required=True)
    p.add_argument('--photos',type=Path,required=True)
    p.add_argument('--out',type=Path,default=Path('.'))
    a=p.parse_args()
    build(a.atlas,a.source,a.photos,a.out)
