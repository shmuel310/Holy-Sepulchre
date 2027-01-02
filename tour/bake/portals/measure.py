"""Reproject the south entrance observations and form independent checks.
All modelling and registration inputs retain their existing scale and datum.
"""
from pathlib import Path
import argparse,csv,struct,gzip,json
import numpy as np
from cameras import here,archive,save,dump,read,titles
source=archive/'portico'
network=read(source/'metadata.json')
K=network['cameras']
external=read(archive/'photo/front91.json')
reference=network['ref']
selected=list(titles)
def ply(name):
    raw=(source/name).read_bytes().split(b'end_header\n',1)[1]
    return np.frombuffer(raw,dtype=[('xyz','<f4',3),('rgb','u1',3),('score','<f4')])
def uv(cam,P):
    h=(P-cam['centre'])@np.asarray(cam['R']).T
    assert h[...,2].min()>0
    norm=h[...,:2]/h[...,2,None]
    f,x,y,k=cam['params']
    return norm*(f*(1+k*np.sum(norm**2,axis=-1)))[...,None]+[x,y]
def ray(cam,U):
    f,x,y,k=cam['params']
    x,y=((U-[x,y])/f).T
    q=k*(x*x+y*y);m=np.ones_like(x)
    for i in range(10):m-=(m*(1+q*m*m)-1)/(1+3*q*m*m)
    assert np.max(abs(m*(1+q*m*m)-1))<1e-10
    return np.stack([x*m,y*m,np.ones_like(x)],-1)@np.asarray(cam['R'])
def stats(values):
    a=np.array(values)
    return dict(n=len(a),median=float(np.median(a)),p95=float(np.percentile(a,95)),
                rms=float(np.mean(a*a)**.5),maximum=float(a.max()))
def readTracks():
    raw=gzip.decompress((here/'observations.gz').read_bytes())
    magic,n=struct.unpack_from('<4sI',raw,0)
    assert magic==b'FPO1'and n==4306
    j=8;prev=-1;names=sorted(K)
    for i in range(n):
        id,l=struct.unpack_from('<IB',raw,j)
        assert prev<id and l>=3
        j+=5;row=[]
        for _ in range(l):
            camera,u,v=struct.unpack_from('<Bff',raw,j)
            j+=9;key=names[camera]
            assert 0<=u<=K[key]['width'] and 0<=v<=K[key]['height']
            row.append((key,np.array([u,v])))
        yield id,row
        prev=id
    assert j==len(raw)
def sparse():
    points=ply('south-features.ply')
    tracks=[];residual=[];seen=[];individual={k:[]for k in K};unique=set()
    estimates=[];removed=[]
    for i,(id,row) in enumerate(readTracks()):
        t=points[i]
        p=t['xyz'].astype(float)
        byId={};rays=[]
        for k,pix in row:
            d=float(np.linalg.norm(uv(K[k],p)-pix))
            residual.append(d);individual[k].append(d)
            if k not in byId or d<byId[k][1]:byId[k]=(pix,d)
        assert 'front165'in byId
        if len(byId)<3:continue
        # One ray per camera. Account for repeated observations of the
        # same feature in a view without overweighting that camera.
        for key,(xy,err) in byId.items():
            axis=ray(K[key],xy)
            axis/=np.linalg.norm(axis)
            projector=np.eye(3)-np.outer(axis,axis)
            rhs=projector@K[key]['centre']
            rays.append((key,projector,rhs))
        A=sum(t[1]for t in rays)
        b=sum(t[2]for t in rays)
        fit=np.linalg.solve(A,b)
        estimates.append(np.linalg.norm(fit-p)*1000)
        choices=[]
        for k,M,rhs in rays:
            if k not in selected:continue
            pix,d=byId[k]
            scale=.5 if k=='front165'else 1
            if np.linalg.cond(A-M)>1e6:continue
            omit=np.linalg.solve(A-M,b-rhs)
            change=float(np.linalg.norm(omit-p)*1000)
            seen.append(d*scale);removed.append(change)
            choices.append([selected.index(k),*(pix*scale).tolist(),d*scale,change])
        if len(choices)<2:continue
        key=tuple(p)
        unique.add(key)
        tracks.append(dict(index=i,id=id,xyz=p.tolist(),n=len(row),cameras=len(rays),
                      meanPx=float(t['score']),fit=float(np.linalg.norm(fit-p)*1000),views=choices))
    assert len(residual)==29424 and len(points)==4306
    shown=[v for t in tracks for v in t['views']]
    shifts=[v[4]for v in shown]
    result=dict(count=len(points),positions=len(set(map(tuple,points['xyz']))),
                observations=stats(residual),perCamera={k:stats(v)for k,v in individual.items()if v},
                fitsMm=stats(estimates),displayRays=stats(seen),omittedMm=stats(removed),
                shared=len(tracks),distinctShared=len(unique),visible=len(shown),
                shownPx=stats([v[3]for v in shown]),shownMm=stats(shifts),
                over100=sum(v>100 for v in shifts))
    return result,tracks
def verifyExternal():
    with (archive/'photo/projection.tsv').open()as f:
        rr=list(csv.reader(f,delimiter='\t'))[1:]
    marks=[]
    for row in rr:
        kind,name=row[:2]
        point=np.asarray(row[2:5],float)
        pix=np.asarray(row[5:7],float)
        measured=uv(external,point)
        err=measured-pix
        assert np.max(abs(err-np.array(row[7:9],float)))<.000051
        assert abs(float(row[9])-np.linalg.norm(err))<.000006
        marks.append(dict(name=name,set=kind,xyz=point.tolist(),pixel=pix.tolist(),
                     projected=measured.tolist(),error=float(np.linalg.norm(err))))
    for k in ['alignment','check']:
        v=stats([p['error']for p in marks if p['set']==k])
        assert max(abs(n-external[k][m])for m,n in v.items())<.000001
    return marks
def verifyElevation():
    with (source/'registration.tsv').open()as f:rows=list(csv.reader(f,delimiter='\t'))[1:]
    v=np.asarray(rows,dtype='f8')
    raw=v[:,:2]*[reference['width']/1280,reference['height']/1584]
    r=ray(reference,raw)
    c=reference['centre']
    points=c+r*((v[:,4]-c[2])/r[:,2])[:,None]
    assert np.max(abs(points[:,:2]-v[:,5:7]))<.000006
    offsets=points[:,:2]-v[:,2:4]
    errors=np.linalg.norm(offsets,axis=-1)
    assert abs(errors.mean()-network['scaleError'])<.000006
    assert abs(errors.max()-network['largestError'])<.000006
    return [dict(pixel=(u*.5).tolist(),printed=t[2:4].tolist(),xyz=p.tolist(),error=float(e))
            for u,t,p,e in zip(raw,v,points,errors,strict=True)]
def minimize(q):
    if isinstance(q,dict):return {k:minimize(v)for k,v in q.items()}
    if isinstance(q,(list,tuple)):return list(map(minimize,q))
    if isinstance(q,float):return round(q,7)
    return q
def main(args):
    refs=verifyElevation()
    outside=verifyExternal()
    print('External median (px)',external['check']['median'],flush=True)
    number,ties=sparse()
    for key,val in number.items():
        if key!='perCamera':print(key,val)
    report=dict(controls=refs,external=outside,counts=number)
    dump(args.target/'survey.json',minimize(report),args.check)
    block=json.dumps(minimize(ties),separators=(',',':'),allow_nan=False).encode()
    save(args.target/'links.bin',gzip.compress(block,compresslevel=9,mtime=0),args.check)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--check',action='store_true')
    ap.add_argument('--target',type=Path,default=here)
    main(ap.parse_args())
