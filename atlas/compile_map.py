"""Build the coverage map from the 5.1 delivery.
Use --tour to name the 'tour' directory from the editable ZIP and
--archives for the directory containing the supporting research ZIPs.
Run in this folder or use an absolute path to this file.
"""
from pathlib import Path
import argparse,gzip,hashlib,struct,csv,json,base64,html,sys,re,os
from zipfile import ZipFile
import numpy as np
from measure import read_ply,order
from PIL import Image
root=Path(__file__).resolve().parent
scanSets=['stereo','lidar']
denseSets=['portico','eastface','lowdoor']
def parse(p):
    return json.loads(p.read_text(encoding='utf8'))
def safe_json(obj):
    return json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def common(n,median,p95,rms,maximum,within10,within100,**other):
    return dict(n=n,median=median,p95=p95,rms=rms,maximum=maximum,within10=within10,within100=within100)
def rawstats(data):
    r=common(**data)
    for k in ('within10','within100'): r[k]/=r['n']
    return r
def fitstats(row):
    return common(row['pairs'],row['median'],row['p95'],row['rms'],row['max'],row['within10mm'],row['within10cm'])|{'total':row['total'],'missed':row['miss'],'signed':row['bias']}
def western(z):
    records={}
    for line in z.read('Photographs.md').decode().splitlines():
        if not line.startswith('| ') or '](<' not in line:continue
        _,key,name,who,year,rights,_,_=map(str.strip,line.split('|'))
        def link(part):
            m=re.fullmatch(r'\[(.*)\]\(<(https://[^>]+)>\)',part)
            if not m:raise ValueError(part)
            return m.group(1),m.group(2)
        title,url=link(name)
        if '](<' in rights:lic,terms=link(rights)
        else:lic,terms=rights,url
        records[key]=[key,title,who,year,url,lic,terms]
    return records
def camera(eye,R,index,support=0):
    return [index,*[round(float(x),5)for x in eye],*[round(float(x),6)for x in R[2]],int(support)]
def colour(rgb):
    c=rgb.astype(np.uint16)
    return ((c[:,0]>>3)<<11)|((c[:,1]>>2)<<5)|(c[:,2]>>3)
def raw_blocks(folder,site,archives,meta):
    zpath=archives/'photogrammetry.zip'
    depths=parse(site/'src/accuracy.json')
    with ZipFile(zpath)as z:
        for k,f in zip(denseSets,['south-entrance','edicule','low-door']):
            base='holy-sepulchre/'+k+'/'
            d=json.loads(z.read(base+'metadata.json'))
            pts=z.read(base+f+'.ply').split(b'end_header\n',1)[1]
            p=np.frombuffer(pts,dtype='3<f4,3u1,<f4')
            mat=np.array(d.get('studyToChurch',np.eye(3)))
            o=np.array(d['frameOriginInChurch'])
            q=p['f0']@mat.T+o
            hits=np.frombuffer(z.read(base+'hits.bin'),dtype=[('z','<f4'),('face','<i4')])
            mask=hits['face']>=0
            delta=hits['z']-p['f0'][:,2]
            a=depths[k]['rows']
            assert mask.sum()==a[0]['pairs'] and len(p)==a[0]['total']
            np.testing.assert_allclose(np.percentile(abs(delta[mask]),[50,95]),[a[0]['median'],a[0]['p95']],atol=1.e-6)
            assert np.isfinite(delta[mask]).all()
            flags=np.zeros(len(delta),dtype='u2')
            if k=='lowdoor':
                retained=np.frombuffer(z.read(base+'retained.u8'),dtype='u1')
                assert int(retained.sum())==159594
                flags[retained==0]=1
            refs=csv.reader(z.read(base+'sources.tsv').decode().splitlines(),delimiter='\t')
            next(refs)
            credit=[[r[0],r[1],r[2],r[3],r[6],r[4],r[5]or r[6]]for r in refs]
            ref=d['ref']
            E=np.array(ref['centre'])@mat.T+o
            R=np.array(ref['R'])@mat.T
            counts=[d['registered']]+([d['otherRegistered']] if d.get('otherRegistered')else [])
            info=dict(kind='depth',rows=[[v['region'],fitstats(v)]for v in a],summary=fitstats(a[0]),sources=credit,frames=counts,origin=o.tolist(),eye=camera(E,R,-1))
            meta[k]=info
            # Signed depth is stored with a precision of 0.1 mm in the map.
            t=np.where(mask,np.rint(delta*10000),-32768)
            assert np.max(np.abs(t[mask]))<32768
            yield k, np.rint((q-o)*1000),t,colour(p['f1']),flags
    with ZipFile(archives/'saint-helena-scans.zip')as z:
        report=json.loads(z.read('sepulchre-studies/research/scans/fifth-distances.json'))
        centre=json.loads(z.read('sepulchre-studies/research/scans/fifth.json'))['origin']
        assert centre==[68.328,-5.006,5.622]
    lib=parse(root/'positions.json')['references']
    for k in scanSets:
        ref=lib['photostudy' if k=='stereo'else 'helenastudy']
        citation=[k,ref[1],'Moshe Caine','2022'if k=='stereo'else '2021',ref[3],'CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']
        data=[]
        for a in ['preview','rest']:
            b=gzip.decompress((site/'dist/data/plans'/('helena-'+k+'-'+a+'.bin')).read_bytes())
            tag,n=struct.unpack('<4sI',b[:8])
            assert tag==b'CHP4' and len(b)==8+n*12
            d=np.cumsum(np.frombuffer(b[8:],'<i2').reshape(6,-1),1,dtype='<i2')
            data.append(d)
        q=np.concatenate(data,axis=1)
        del data,b,d
        r=report[k]['All']
        assert q.shape==(6,r['n']) and q[5].min()>=0
        np.testing.assert_allclose(np.percentile(q[5],[50,95])/1000,[r['median'],r['p95']],atol=.000502)
        meta[k]=dict(kind='scan',rows=[[name,common(**v) if v['n'] else {'n':0}]for name,v in report[k].items()],summary=common(**r),sources=[citation],frames=[],origin=centre)
        yield k,q[:3].T,q[5],q[3].view('<u2'),None
    W=dict(np.load(folder/'witness.npz',allow_pickle=False))
    records=parse(folder/'distances.json')
    checks=parse(folder/'verification.json')
    arr=np.fromfile(folder/'sparse.xyz',dtype='<f4').reshape(-1,3)
    assert list(W['names'])==order and len(arr)==164464
    meta['_faceAreas']=list(W['area'])
    with ZipFile(archives/'chapel-and-roof-studies.zip')as z:
        west=western(z)
        for i,k in enumerate(order):
            s=slice(*W['offsets'][i:i+2])
            pts=arr[s]
            refs=[];cams=[]
            n=len(pts);diag=checks['sets'][k]
            src=records['sets'][k];r=src['all']
            assert len(pts)==r['n']
            row=[[name,rawstats(t)]for name,t in sorted(src['areas'].items(),key=lambda a:-a[1]['n'])]
            ov=rawstats(r)
            out=None
            if k in order[-2:]:
                f=read_ply(z.read(k+'.ply'))
                np.testing.assert_array_equal(f['xyz'],pts)
                c=json.loads(z.read(k+'-cameras.json'))['cameras']
                refs=[west[p['asset']]for p in c]
                ix=np.loadtxt(z.open(k+'-tracks.csv'),dtype='i4',delimiter=',',skiprows=1,usecols=(0,1))
                seen=np.bincount(ix[:,1],minlength=len(c))
                frames=np.bincount(np.unique(ix,axis=0)[:,0],minlength=n)
                np.testing.assert_array_equal(frames,f['n'])
                cams=[camera(t['eye'],t['R'],j,seen[j])for j,t in enumerate(c)]
                support=frames;flag=(f['inside']==0)
                rms=float(np.median(f['e']))
                out=colour(f['rgb'])
                nobs=len(ix);manual=0
            else:
                with np.load(root/'sources'/(k+'.npz'),allow_pickle=False)as a:
                    np.testing.assert_array_equal(a['xyz'],pts)
                    refs=parse(root/'sources'/(k+'.json'))
                    pair=a['indices']
                    nobs=len(pair)
                    seen=np.bincount(pair[:,0],minlength=len(refs))
                    cams=[camera(u,v,j,seen[j]) for j,(u,v) in enumerate(zip(a['eye'],a['R']))]
                    support=np.bincount(np.unique(pair[:,1].astype('i8')*65536+pair[:,0])>>16,minlength=n)
                    flag=(a['manual']!=0);manual=int(flag.sum())
                    rms=float(np.median(np.linalg.norm(a['residual'].astype('f8'),axis=1)))
            assert nobs>=int(support.sum()) and len(cams)==len(refs) and support.max()<=len(refs)<1024
            count=diag['distinct']['n']
            meta[k]=dict(kind='sparse',rows=row,summary=ov,sources=refs,frames=[len(cams)],origin=[0,0,0],cameras=cams,distinct=count,manual=manual,flagged=int(flag.sum()),rays=nobs,distinctRays=int(support.sum()),pixels=round(rms,6),supports=[int((support>=t).sum())for t in [2,3,4,5,10]])
            labels=(W['areaId'][s].astype('i4')<<10)|support.astype('i4')|(flag.astype('i4')<<15)
            assert W['areaId'][s].max()<32
            yield k,np.rint(pts.astype('f8')*1000),np.rint(W['distance'][s]*1000),out,labels
def block_bytes(q,t,r,flags,sparse,take):
    # Store component deltas in fixed-width channels. The inverse uses
    # typed arrays with the same modular wrap. No position is discarded.
    dpi='<i4'if sparse else '<i2'
    pts=q[take].astype(dpi)
    assert np.array_equal(pts,q[take])
    size=len(pts)
    ch=np.empty((1+int(r is not None)+int(flags is not None),size),'<u2')
    ch[0]=np.asarray(t[take],dtype='<i2').view('<u2')
    assert np.array_equal(ch[0].view('<i2'),t[take])
    if r is not None:ch[1]=r[take]
    if flags is not None:ch[-1]=flags[take]
    a=np.diff(pts.T,axis=1,prepend=np.zeros((3,1),dtype=dpi)).astype(dpi)
    b=np.diff(ch,axis=1,prepend=np.zeros((len(ch),1),dtype='<u2')).astype('<u2')
    np.testing.assert_array_equal(pts,np.cumsum(a,1,dtype=dpi).T)
    np.testing.assert_array_equal(ch,np.cumsum(b,1,dtype='<u2'))
    return gzip.compress(a.tobytes()+b.tobytes(),compresslevel=4,mtime=0)
def collect(site,archives,to):
    meta={}
    out=to/'packed'
    out.mkdir(exist_ok=True,parents=True)
    observations=matches=manual=registered=total=front=0
    for k,q,t,r,flags in raw_blocks(root/'metrics',site,archives,meta):
        rec=meta[k];n=len(q);sparse=rec['kind']=='sparse'
        assert n==rec['summary'].get('total',rec['summary']['n'])
        # Spread first samples throughout the ordered array, keeping all
        # misses visible. All sparse and hand-marked points load first.
        target={'portico':54800,'eastface':29800,'lowdoor':38210,'stereo':119000,'lidar':121700}.get(k,n)
        if sparse:
            mask=np.ones(n,dtype=bool)
            observations+=rec['rays'];registered+=len(rec['cameras']);manual+=rec['manual']
        else:
            mask=np.zeros(n,dtype=bool)
            rng=np.random.default_rng(17120+n)
            bounds=(np.arange(target+1,dtype='i8')*n)//target
            mask[rng.integers(bounds[:-1],bounds[1:])]=True
            mask[t==-32768]=True
        front+=int(mask.sum())
        rec.update(count=n,low=int(mask.sum()),rgb=r is not None,flags=flags is not None,blocks=[],min=(q.min(0).astype('f8')/1000+rec['origin']).round(4).tolist(),max=(q.max(0).astype('f8')/1000+rec['origin']).round(4).tolist())
        for full,m in enumerate((mask,~mask)):
            chosen=np.flatnonzero(m)
            for begin in range(0,len(chosen),225000):
                sel=chosen[begin:begin+225000]
                b=block_bytes(q,t,r,flags,sparse,sel)
                name=k+str(len(rec['blocks']))
                rec['blocks'].append([name,len(sel),int(full),len(b)])
                (out/(name+'.bin')).write_bytes(b)
        total+=n;matches+=rec['summary']['n']
        print(k,n,rec['low'],len(rec['sources']),sum(a[-1] for a in rec['blocks']),round(1000*rec['summary']['median'],2),'mm',flush=True)
    assert total==7064568 and matches==7064314 and manual==45 and registered==853
    print('Map records',total,'matched',matches,'quick',front,'manual',manual,'camera entries',registered,'sparse observations',observations,flush=True)
    (out/'register.json').write_text(safe_json(meta))
    print('Total compressed bytes',sum(x.stat().st_size for x in out.glob('*.bin')),flush=True)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--tour',type=Path,required=True)
    ap.add_argument('--archives',type=Path,required=True)
    ap.add_argument('--store',type=Path,default=root)
    a=ap.parse_args()
    collect(a.tour,a.archives,a.store)
