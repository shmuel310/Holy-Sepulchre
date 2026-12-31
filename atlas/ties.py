"""Index unique point/camera pairs. Validate against every flag in the viewer."""
from pathlib import Path
import numpy as np,zipfile,sys,json,gzip
from collections import Counter
root=Path(__file__).resolve().parent
archive=Path(sys.argv[1])/'chapel-and-roof-studies.zip'
reg=json.load(open(root/'packed/register.json'))
tracks=root/'tracks';tracks.mkdir(exist_ok=True)
names={
 'unction':['Finial · '+n for n in ['NW','NE','SW','SE']]+['Foot · '+n for n in ['NW','NE','SW','SE']],
 'adam':['Gate post '+str(i)+' · head' for i in range(1,5)]+['Disk above the gate','Icon above the window','Window · upper left','Window · upper right','Window · lower left','Window · lower right','Altar · front north','Altar · front south','Altar · back north','Altar · back south']+['Gate post '+str(i)+' · base' for i in range(1,5)]+['Gate threshold','Gate cross · north','Gate cross · south'],
 'women':[t+' · '+n for t in ['Shaft foot','Scroll'] for n in ['NE','NW','SE','SW']]+['Lamp foot','East crest','North crest','Crown']+['Plinth · '+n for n in ['NE','NW','SE','SW']]
}
catalog={}
count=total=seen=0
for k,r in reg.items():
 if k.startswith('_')or r['kind']!='sparse':continue
 n=r['count'];count+=n
 assert len(r['blocks'])==1 and n==r['blocks'][0][1] and len(r['cameras'])<256
 if k in ('john','james'):
  with zipfile.ZipFile(archive)as z:
   p,c=np.loadtxt(z.open(k+'-tracks.csv'),delimiter=',',skiprows=1,usecols=(0,1),dtype='int64').T
 else:
  with np.load(root/'sources'/(k+'.npz'),allow_pickle=False)as z:
   c,p=z['indices'].astype('int64').T
   if k in names:
    controls=np.flatnonzero(z['manual'])
    assert len(controls)==len(names[k])
    catalog[k]=[[int(idx),s] for idx,s in zip(controls,names[k])]
 assert len(c)==r['rays']and min(c)>=0 and max(c)<len(r['cameras'])and max(p)<n
 seen+=len(c)
 ids=np.unique(p*256+c)
 b=gzip.decompress((root/'packed'/(k+'0.bin')).read_bytes())
 flags=np.frombuffer(b,'<u2')[-n:].cumsum(dtype='<u2')
 lengths=np.bincount(ids//256,minlength=n)
 assert np.array_equal(flags&1023,lengths)
 assert len(ids)==r['distinctRays'] and np.all(lengths>0)
 if k in names:
  assert np.array_equal(np.flatnonzero(flags&32768),[i for i,s in catalog[k]])
  expected=np.rint(np.load(root/'sources'/(k+'.npz'))['xyz'].astype('f8')*1000).astype('i4')
  packets=np.frombuffer(b,'<i4',count=3*n).reshape(3,-1).cumsum(axis=1,dtype='<i4').T
  for idx,s in catalog[k]:assert np.array_equal(expected[idx],packets[idx])
  print(k,[(s,int(t))for (i,s),t in zip(catalog[k],lengths[controls])if t<2],flush=True)
 u=(ids%256).astype('u1')
 packet=gzip.compress(u.tobytes(),compresslevel=9,mtime=0)
 assert np.array_equal(np.repeat(np.arange(n),lengths)*256+np.frombuffer(gzip.decompress(packet),'u1'),ids)
 (tracks/(k+'.bin')).write_bytes(packet);total+=len(ids)
(tracks/'controls.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=1)+'\n')
print(count,'points',seen,'observations',total,'unique pairs',sum(len(items)for items in catalog.values()),'manual')
