"""Compare the retained triangulations to the entire decoded church.
Read sources beside this script and the two existing PLY files.
The closest surface can be any object, including portable furnishings.
The distance has no edge matching or semantic inference.
"""
from pathlib import Path
import os,sys,hashlib,struct,json,subprocess
import numpy as np
from zipfile import ZipFile
from collections import Counter

order=['calvary','unction','dome','ring','vault','adam','court','chapel','women','john','james']
def read_ply(data):
    head,b=data.split(b'end_header\n',1)
    assert b'format binary_little_endian 1.0'in head
    a=np.frombuffer(b,dtype=[('xyz','<f4',3),('rgb','u1',3),('n','u1'),('inside','u1'),('e','<f4')])
    assert str(len(a)).encode()==head.split(b'element vertex ')[1].splitlines()[0]
    return a
def points(folder,archives):
    for k in order[:-2]:
        with np.load(folder/(k+'.npz'),allow_pickle=False)as f:yield k,f['xyz']
    with ZipFile(archives/'chapel-and-roof-studies.zip')as z:
        for k in order[-2:]:yield k,read_ply(z.read(k+'.ply'))['xyz'].copy()
def stats(d):
    return dict(n=len(d),median=float(np.median(d)),p95=float(np.percentile(d,95)),rms=float(np.sqrt(np.mean(d.astype('f8')**2))),maximum=float(d.max()),within10=int((d<=.010).sum()),within100=int((d<=.100).sum()))
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def main():
    import argparse
    parse=argparse.ArgumentParser(description=__doc__)
    parse.add_argument('--model',type=Path,required=True,help='Prefix of browser .faces and .xyz files')
    parse.add_argument('--groups',type=Path,required=True,help='Rebuilt tour/bake/scene.json')
    parse.add_argument('--archives',type=Path,required=True)
    parse.add_argument('--out',type=Path,required=True)
    parse.add_argument('--query',type=Path,required=True)
    args=parse.parse_args()
    base=Path(__file__).resolve().parent
    out=args.out;out.mkdir(exist_ok=True,parents=True)
    sources=base/'sources'
    groups=json.loads(args.groups.read_text())['groups']
    meta=json.loads((args.model.with_suffix('.json')).read_text())
    record={k:digest(args.model.with_suffix('.'+k)) for k in ['xyz','faces','json']}
    areas=[g['area'] for g in groups]
    parts=[g['part'] for g in groups]
    faces=np.memmap(args.model.with_suffix('.faces'),dtype='<u4',mode='r').reshape(-1,3)
    verts=np.memmap(args.model.with_suffix('.xyz'),dtype='<f4',mode='r').reshape(-1,3)
    assert len(verts)==meta['all']['n']==13189409 and len(faces)==meta['all']['triangles']==16110299
    starts=np.array([g['i']//3 for g in groups],dtype='int64')
    assert np.array_equal(np.diff(np.r_[starts,len(faces)]),[g['ic']//3 for g in groups])
    src=dict(points(sources,args.archives))
    X=np.vstack(list(src.values())).astype('<f4')
    assert len(X)==164464 and np.isfinite(X).all(),len(X)
    path=out/'sparse.xyz'
    X.tofile(path)
    dest=out/'nearest.bin'
    subprocess.run([str(args.query.resolve()),str(args.model),str(path),str(dest)],check=True)
    b=np.fromfile(dest,dtype=[('q','<f4',3),('d','<f4'),('face','<u4')])
    assert len(b)==len(X)and np.all(b['d']>=0) and np.isfinite(b['d']).all()and b['face'].max()<len(faces)
    q=b['q'];d=b['d']
    np.testing.assert_allclose(np.linalg.norm(X.astype('float64')-q,axis=1),d,rtol=1.e-6,atol=.000003)
    group_id=np.searchsorted(starts,b['face'].astype('int64'),side='right')-1
    assert np.all((group_id>=0)&(group_id<len(groups)))
    tag=np.array(sorted(set(areas)))
    area=np.array([areas[i]for i in group_id])
    part=np.array([parts[i]for i in group_id])
    p=0;summary={}
    for k,V in src.items():
        j=slice(p,p+len(V));p+=len(V)
        print(k,len(V),stats(d[j]),Counter(area[j].tolist()).most_common(4),flush=True)
        a=[str(s) for s in tag if (area[j]==s).any()]
        summary[k]={'all':stats(d[j]),'areas':{s:stats(d[j][area[j]==s]) for s in a},
            'components':dict(Counter(part[j].tolist()))}
    assert p==len(X)
    # Retain the complete matched face for independent evaluation on a
    # computer without a locally rebuilt master. A single hit has no
    # bearing on the correctness of a particular architectural feature.
    ids,back=np.unique(b['face'],return_inverse=True)
    chosen=verts[faces[ids]]
    np.savez_compressed(out/'witness.npz',match=back.astype('u4'),worldFace=ids,triangle=chosen,point=q,distance=d,area=tag,areaId=np.searchsorted(tag,area).astype('u1'),offsets=np.cumsum([0]+[len(src[k]) for k in order]),names=np.array(order))
    result={'hashes':record,'uniqueFaces':len(ids),'count':p,'sets':summary}
    (out/'distances.json').write_text(json.dumps(result,indent=1)+'\n')
if __name__=='__main__':main()
