"""Triangulate the visible lower corners and the five ladder rungs.

The 2018 check frame is excluded. Each rung is fitted to six views from
one visit on 5 March 2014. Other dates are comparisons only. The camera
geometry is fixed and no measured length enters the photographic fit.
"""
from pathlib import Path
import csv
import argparse
import numpy as np
from scipy.optimize import least_squares
from measure import K,network,uv,ray,stats,minimize,ply,readTracks
from cameras import here,dump

days={row[0]:row[3]for row in network['sources']}
def read(name):
    with (here/name).open()as stream:
        data=[row for row in csv.reader(stream,delimiter='\t')if row]
    rows={}
    for k,*values in data[1:]:
        p=np.array(values,float).reshape((-1,2))
        assert k!='front91' and k not in rows
        assert p.min()>0 and (p[:,0]<K[k]['width']).all()and(p[:,1]<K[k]['height']).all()
        rows[k]=p
    return rows

def projection(keys):
    C=np.array([K[k]['centre']for k in keys])
    R=np.array([K[k]['R']for k in keys])
    f,u,v,t=np.array([K[k]['params']for k in keys]).T
    def convert(p):
        x,y,z=np.einsum('kij,kj->ki',R,p-C).T
        g=(1+t*(x*x+y*y)/(z*z))*f/z
        return np.stack([u+g*x,v+g*y],axis=1)
    return convert

def solve(data):
    keys=list(data)
    rays=np.stack([ray(K[k],p)for k,p in data.items()])
    rays/=np.linalg.norm(rays,axis=-1,keepdims=True)
    c=np.array([K[k]['centre']for k in keys])
    M=np.eye(3)-np.einsum('kpi,kpj->kpij',rays,rays)
    L=M.sum(axis=0)
    # Reject reconstructions with poorly separated camera centres.
    assert np.linalg.cond(L).max()<400
    b=np.einsum('kpij,kj->pi',M,c)
    start=np.linalg.solve(L,b[...,None])[...,0]
    project=projection(keys)
    points=[]
    for p,marks in zip(start,np.stack(list(data.values())).transpose(1,0,2),strict=True):
        solution=least_squares(lambda x:(project(x)-marks).flatten(),p,loss='soft_l1',f_scale=1.5,
                               xtol=1e-12,gtol=1e-12,ftol=1e-12)
        assert solution.success
        points.append(solution.x)
    return np.array(points)

def dist(p):
    return np.linalg.norm(p[1::2]-p[::2],axis=-1)
def report(data):
    p=solve(data)
    links={};fit=[];width=dist(p)
    omitted=[];stability=[]
    for k in data:
        without=solve({key:v for key,v in data.items()if key!=k})
        changes=np.linalg.norm(p-without,axis=-1)*1000
        errors=np.linalg.norm(uv(K[k],p)-data[k],axis=-1)
        fit.extend(errors)
        omitted.extend(changes)
        stability.append(dist(without))
        links[k]=dict(errors=errors.tolist(),delta=changes.tolist(),pixels=data[k].tolist())
    return dict(points=p.tolist(),width=width.tolist(),images=links,
                shiftMm=stats(omitted),fitPx=stats(fit),
                minimum=np.min(stability,axis=0).tolist(),maximum=np.max(stability,axis=0).tolist())

def neighbours(keys):
    # Stationary masonry near the ladder. Mask out the visible rails and a
    # margin on both sides. These are network residuals, not held-out tests.
    pts=ply('south-features.ply')['xyz']
    lower=[1.304,9.24,-1.55]
    upper=[3.81,12.97,.89]
    mask=((pts>=lower)&(pts<=upper)).all(axis=1)
    mask&=~((pts[:,0]>=1.89)&(pts[:,0]<=3.14)&(pts[:,1]>=10.09)&(pts[:,1]<=12.2))
    rows=list(readTracks())
    result={}
    for key in keys:
        linked=[(i,xy)for i,(id,obs)in enumerate(rows)if mask[i]for k,xy in obs if k==key]
        duv=np.array([xy-uv(K[key],pts[i])for i,xy in linked])
        result[key]=dict(residual=stats(np.linalg.norm(duv,axis=1)),offset=np.median(duv,axis=0).tolist())
    return result

def build():
    corners=read('corners.tsv')
    ladder=read('rungs.tsv')
    assert len(corners)==13 and len(ladder)==11
    same={k:v for k,v in ladder.items()if days[k]=='5 March 2014'}
    assert len(same)==6
    cap=report(corners)
    rungs=report(same)
    # Several cameras were effectively at the same place. A second
    # sensitivity check drops the whole viewpoint where there are enough
    # other angles left to solve the geometry.
    batches=[['front160','front161','front162'],['front163','front164','front165'],
             ['front191','front192'],['gate14','gate15']]
    cap['groupChecks']=[]
    for batch in batches:
        other=solve({key:v for key,v in corners.items()if key not in batch})
        cap['groupChecks'].append(dict(removed=batch,width=dist(other).tolist(),
                shiftMm=(1000*np.linalg.norm(other-cap['points'],axis=-1)).tolist()))
    rungs['nearby']=neighbours(ladder)
    rungs['otherDates']={}
    pts=np.array(rungs['points'])
    for k,pix in ladder.items():
        if k not in same:
            diff=pix-uv(K[k],pts)
            errors=np.linalg.norm(diff,axis=-1)
            rungs['otherDates'][k]=dict(date=days[k],pixels=pix.tolist(),errors=errors.tolist(),
                    offset=np.median(diff,axis=0).tolist(),median=float(np.median(errors)))
    centre=(pts[::2]+pts[1::2])*.5
    rungs['rise']=np.diff(centre[:,1]).tolist()
    rungs['pitch']=np.linalg.norm(np.diff(centre,axis=0),axis=-1).tolist()
    rungs['height']=float(centre[-1,1]-centre[0,1])
    assert cap['fitPx']['median']<1.6 and rungs['fitPx']['median']<2
    return minimize(dict(capitals=cap,ladder=rungs))
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--check',action='store_true')
    args=ap.parse_args()
    result=build()
    for name,d in result.items():
        print(name,d['width'],d['fitPx'],d['shiftMm'])
    dump(here/'triangulated.json',result,args.check)
