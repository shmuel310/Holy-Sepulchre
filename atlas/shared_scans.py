"""Check that the tour's two native St Helena records yield the exact atlas blocks."""
from pathlib import Path
import numpy as np
import hashlib,gzip,struct,json,sys
here=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
def labels(n,amount):
    # Same stratified sample as in compile_map.collect. Store the one omitted
    # offset per interval so the JS reader need not reproduce NumPy's PRNG.
    bounds=np.arange(amount+1,dtype='i8')*n//amount
    rng=np.random.default_rng(17120+n)
    indices=rng.integers(bounds[:-1],bounds[1:])
    offsets=(indices-bounds[:-1]).astype('u1')
    assert np.array_equal(indices,offsets+bounds[:-1])
    return indices,offsets

def inspect(directory,meta,k,export=None):
    pieces=[]
    parts=[]
    for part in ['preview','rest']:
        path='data/plans/helena-'+k+'-'+part+'.bin'
        z=(directory/path).read_bytes()
        b=gzip.decompress(z)
        tag,n=struct.unpack('<4sI',b[:8])
        assert tag==b'CHP4' and len(b)==8+n*12
        raw=np.frombuffer(b,offset=8,dtype='<i2').reshape(6,n)
        data=raw[[0,1,2,5,3]].cumsum(axis=1,dtype='<i2')
        parts.append(dict(src=path,sha=sha(z),bytes=len(z),n=n))
        pieces.append(data)
    q=np.concatenate(pieces,axis=1)
    n=meta[k]['count']
    assert q.shape==(5,n)
    assert q[3].min()>=0
    idx,offsets=labels(n,meta[k]['low'])
    mask=np.ones(n,dtype=bool)
    mask[idx]=False
    selected=np.r_[idx,np.flatnonzero(mask)]
    start=0;chunks={}
    for name,length,large,size in meta[k]['blocks']:
        ref=(export or here/'packed')/(name+'.bin')
        if not ref.exists():ref=directory/'atlas'/('b_'+name+'.bin')
        buf=ref.read_bytes()
        assert len(buf)==size
        expected=np.frombuffer(gzip.decompress(buf),dtype='<i2').reshape(5,length).cumsum(axis=1,dtype='<i2')
        actual=q[:,selected[start:start+length]]
        assert np.array_equal(actual,expected),(name,int(np.sum(expected!=actual)))
        chunks[name]=[length,sha(actual.tobytes())]
        start+=length
    assert start==n
    mask=gzip.compress(offsets.tobytes(),compresslevel=8,mtime=0)
    print(k,n,len(chunks),'identical blocks, sample map',len(mask),'B',flush=True)
    return dict(parts=parts,total=n,low=len(idx),chunks=chunks,sha=sha(mask),bytes=len(mask)),mask

def generate(tour,meta,export=None):
    for k in ('stereo','lidar'):
        config,mask=inspect(tour/'dist',meta,k,export)
        yield k,config,mask

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tour',type=Path,required=True)
    parser.add_argument('--out',type=Path)
    args=parser.parse_args()
    meta=json.loads((here/'packed/register.json').read_text())
    manifest={}
    for k,conf,m in generate(args.tour,meta):
        manifest[k]=conf
        if args.out:
            args.out.mkdir(parents=True,exist_ok=True)
            (args.out/(k+'.bin')).write_bytes(m)
    if args.out:(args.out/'scans.json').write_text(json.dumps(manifest,indent=1)+'\n')
