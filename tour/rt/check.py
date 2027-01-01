#!/usr/bin/env python3
"""Check the ThreeRT release in place. Uses the Python standard library.
Run after restoring or building the site. Source checks don't contact
external services and never alter a release or activate a GPU.
"""
from pathlib import Path
import argparse,gzip,json,hashlib,math,struct,sys
sys.dont_write_bytecode=True
import rebuild

here=Path(__file__).resolve().parent
project=here.parent

def verify(condition,reason):
 if not condition:raise ValueError(reason)
def sha(b):return hashlib.sha256(b).hexdigest()
def fingerprint(p):
 with p.open('rb')as f:
  return hashlib.file_digest(f,'sha256').hexdigest()
def load(p):
 return json.loads(p.read_text())
def field(data):
 with gzip.open(data/'stone.bin','rb') as f:
   head=struct.unpack('<I',f.read(4))[0]
   verify(0<head<12000000,'Invalid mesh manifest')
   mesh=json.loads(f.read(head))
 groups=mesh['details']
 verify(mesh['version']==2 and len(groups)==2322,'Unexpected model revision')
 chunks={entry['packet']for entry in groups}
 for k in chunks:
   verify((data/'zones'/(k+'.bin')).is_file(),k)
 lamps=(data/'rt/lamps.bin').read_bytes()
 verify(len(lamps)==783*28,'Different lamp count')
 verify(all(math.isfinite(x)and r>0 for *a,r in struct.iter_unpack('<7f',lamps)for x in a),'Lamp record')
 light=gzip.decompress((data/'rt/lighting.bin').read_bytes())
 verify(light[:4]==b'VLT2','Lighting data header')
 total=early=pool=facades=0
 offset=4
 for part in groups:
   count,base=part['count'],part['initial']
   verify(0<=base<=count and offset<len(light),'Mesh/light order')
   local=light[offset]
   verify(local in (0,1),'Bad parvis light flag')
   size=base+(count if count!=base else 0)
   offset+=1+(1+2*local)*size
   total+=count
   early+=base
   pool+=local*size
   facades+=local
 verify(offset==len(light),'Unexpected light field length')
 verify([total,early,pool,facades,len(mesh['glows'])]==[13189409,3218064,3246476,356,621],'Light field dimensions')
 print('Lighting order checked for',total,'vertices in',len(groups),'groups and',len(chunks),'packets')
def webp(b):
 verify(b[:4]==b'RIFF' and b[8:12]==b'WEBP' and struct.unpack_from('<I',b,4)[0]+8==len(b),'WebP file length')
 tag=b[12:16]
 if tag==b'VP8 ':
  verify(b[23:26]==b'\x9d\x01\x2a','VP8 keyframe')
  return tuple(n&16383 for n in struct.unpack_from('<HH',b,26))
 if tag==b'VP8L':
  verify(b[20]==47,'Lossless header')
  size=struct.unpack_from('<I',b,21)[0]
  return (size&16383)+1,((size>>14)&16383)+1
 if tag==b'VP8X':
  return tuple(1+int.from_bytes(b[i:i+3],'little')for i in (24,27))
 raise ValueError('Unrecognised image codec')

def registration(data):
 matches=load(project/'src/parvisMatches.json')
 pose=load(here/'reference/pose.json')
 verify(len(matches['marks'])==pose['inliers']==matches['kept']==187,'Camera match count')
 verify(matches['positions']==175 and matches['landmarks']==173,'Camera positions')
 verify(abs(pose['median']-.844)<.0005 and abs(pose['p90']-2.332)<.0005,'Camera fit')
 for k in ('2006','0','1','2'):
  image=(data/'plans'/('parvis-'+k+'.webp')).read_bytes()
  expected=(1330,1800)if k=='2006'else (1010,round(1800*1010/1330))
  verify(webp(image)==expected,'Courtyard dimensions')
 print('Night photograph, three model lenses and 187 feature pairs present')
def images(data):
 views=load(project/'src/proofs.json')
 rendered=load(here/'rendered-views.json')
 verify(len(views)==len(rendered)==9,'Release must contain nine comparisons')
 verify(len({v[0]for v in views})==9,'Repeated viewpoint')
 workers=['3adffd2e401b59e76c621d9a11f44d1ef166b1c8acf2eb07fbceaf5fbbbb24dd',
          '048118821559f33ffe6cd603d87d16a9c05c68b031525af691b6a237795c0f57']
 for (key,mode,title,note,p),r in zip(views,rendered):
  verify(r['id']==key and r['camera']['id']==key and r['motionTriangles']>0,key+' record')
  verify(r['settings']['count']==r['render']['frames']==32 and 0<r['render']['faces']<=400000,key+' samples')
  verify(r['worker']==workers[int(key!='roofscape')],key+' worker')
  verify(r['camera']['mood']==mode and not r['camera']['adjust'],key+' light')
  for name,value in p.items():
    got=r['camera'].get(name,False if name=='cleared'else None)
    verify(value==got,(key,name,value,got))
  verify(len(set(r['assets'].values()))==3,key+' copies')
  for which in ['tour','rt','thumb']:
    filename=key+'-'+which+'.webp'
    b=(data/'rt/views'/filename).read_bytes()
    verify(sha(b)==r['assets'][filename],filename+' hash')
    verify(webp(b)==((318,212)if which=='thumb'else(1440,960)),filename+' size')
 print('Verified 27 images, 9 pairs of camera settings, 32 passes per view')
def paired_workers(data,reflected=False):
 d=(here/'reflected' if reflected else here)/'results'
 report=load(d/'processor-courtyard.json')
 cpu,gpu=[load(d/('matchCourt'+s+'.json'))for s in ('Cpu','Gpu')]
 verify(cpu['mode']=='cpu-match'and gpu['mode']=='preview','Pair must use the two matching presets')
 for key in ('id','dimensions','camera'):
  verify(cpu[key]==gpu[key],'Unequal '+key)
 verify(cpu['dimensions']==report['dimensions']==[450,300]and cpu['id']==report['id']=='courtyard','Unexpected reference view')
 verify(cpu['camera']['mood']==2 and cpu['camera']['adjust']==0,'Night reference')
 verify({k:v for k,v in cpu['level'].items()if k!='mode'}==gpu['level'],'Unequal material or selection settings')
 worker='indirect.bin' if reflected else 'worker.bin'
 verify(bool(gpu['level'].get('reflected'))==reflected,'Wrong transport mode')
 if reflected:
  verify(cpu['portable']==fingerprint(data/'rt/reflected.bin'),'Wrong processor module for second bounce')
  bands=load(d/'five-bands.json')
  for key in ('id','mode','script','dimensions','camera','outputHash','assets','bytes'):
   verify(bands[key]==gpu[key],'Tiled output differs in '+key)
  verify(bands['level']==dict(gpu['level'],tilePixels=29300),'Unexpected tiled options')
  verify(gpu['result']['bands']==1 and bands['result']==dict(gpu['result'],bands=5),'Unexpected band count')
  baseline=load(here/'results'/'matchCourtGpu.json')
  verify(gpu['camera']==baseline['camera'] and gpu['level']==dict(baseline['level'],reflected=True),'Baseline camera or quality changed')
  verify(gpu['outputHash']!=baseline['outputHash'],'Second bounce was inactive')
 for name,worker,view in [('Cpu','processor.bin',cpu),('Gpu',worker,gpu)]:
  png=d/('matchCourt'+name+'.png')
  key=name.lower()
  verify(view['result']['phase']=='complete'and view['result']['faces']==report['triangles']==400000,'Incomplete reference geometry')
  verify(view['result']['frames']==report['passes']==4 and view['result']['depth']==30,'Incomplete reference samples')
  verify(view['script']==report[key]==sha(gzip.decompress((data/'rt'/worker).read_bytes())),'Unexpected renderer')
  verify(fingerprint(png)==view['outputHash']==report[key+'_png'],'Unexpected reference image')
  verify(struct.unpack('>II',png.read_bytes()[16:24])==(450,300),'Unexpected PNG size')
 strips=load(d/'cpu-bands.json')
 verify(strips['level']==dict(cpu['level'],strips=True,tilePixels=29300),'CPU band settings')
 verify(strips['portable']==fingerprint(data/'rt/studio.bin'),'Unexpected print module')
 verify(strips['script']==sha(gzip.decompress((data/'rt/print.bin').read_bytes())),'Unexpected print worker')
 for field in ('id','mode','camera','dimensions','outputHash','assets'):
  verify(strips[field]==cpu[field],'CPU band test differs in '+field)
 r=strips['result']
 verify(r['bands']==5 and r['rows']==316 and r['capacity']==28800,'Incorrect row overlap')
 for field in ('phase','faces','frames','depth'):
  verify(r[field]==cpu['result'][field],'CPU band render differs in '+field)
 verify(r['bytes']<cpu['result']['bytes'],'History storage did not shrink')
 verify(report['mean_absolute']<.004 and report['percentiles']['99']==0 and report['maximum']==31,'Unexpected difference record')
 print('Second bounce and five bands' if reflected else 'Standard light','· CPU, print strips and WebGPU images, workers, cameras and four-pass settings verified')
def exhibit():
 d=here/'results'
 info=load(d/'upstream-courtyard.json')
 png=d/'upstream-courtyard.png'
 verify(info['level']['mode']=='full'and info['result']['frames']==12,'Experimental path tracer')
 verify(fingerprint(png)==info['result']['png'],'Full renderer image')
 verify(struct.unpack('>II',png.read_bytes()[16:24])==(384,256),'Test dimensions')
 print('Upstream renderer test frame verified')
def roofs(data,output=None):
 record=load(here/'results/domes-4k.json')
 key=record['id']
 entry=next(row for row in load(project/'src/proofs.json')if row[0]==key)
 verify(key=='roofscape' and record['mode']=='4k' and record['title']==entry[2],'4K reference location')
 verify(record['camera']==dict(entry[4],id=key,mood=entry[1]),'4K camera no longer matches the tour')
 verify(record['script']==sha(gzip.decompress((data/'rt/worker.bin').read_bytes())),'4K worker changed')
 verify(record['dimensions']==[3840,2560] and record['level']['count']==64,'4K output settings')
 d=record['result']
 verify(d['phase']=='complete'and d['frames']==64 and d['bands']==5 and d['faces']==590862,'Incomplete 4K run')
 print('4K record and camera checked, 64 passes over five sections')
 if output:
  raw=output.read_bytes()
  sent=record['distributed']
  verify(len(raw)==sent['bytes'] and sha(raw)==sent['sha256'],'The supplied roof image differs from the release')
  verify(raw[:8]==bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>II',raw[16:24])==(3840,2560),'PNG dimensions')
  p=33
  for field in ['Title','Description','Source','Software']:
   length=struct.unpack('>I',raw[p:p+4])[0]
   verify(raw[p+4:p+8]==b'iTXt' and raw[p+8:p+8+length].startswith(field.encode()+bytes(1)),'Missing '+field)
   p+=12+length
  verify(sha(raw[:33]+raw[p:])==record['outputHash'],'PNG differs from the render before annotation')
  print('Original render and delivered 4K PNG both verified')
def audit(data,base_only=False,output=None):
 rebuild.verify()
 for key,expected in {
   'stone.bin':'b00237c48bb2ec0e87e05c0269aed7827cf3e4eec1e197e430b90982f27d297e',
   'rt/reflected.bin':'e5f4a82a181612addfcaf738507f999c75f6ff9e3b587da07e3b0318035d8d0e',
   'rt/still.bin':'1e8cd5c95f46321a6349d142b3e8ed4af84b2ab73104bd1e604f8915cc4d6b9a',
   'rt/lamps.bin':'28a28b678bd06e734aba9ef50a3002be2bfc13fc9ee1be5fae8302267090ab6c',
   'motion.wasm':'4e66dfc4224f37680b7459f00e7da5208fe571cfcee2695d409ad818a48e953d'}.items():
   verify(fingerprint(data/key)==expected,'Unexpected '+key)
 for key,expected in {
   'path.bin':rebuild.manifest['wasm'],'tree.bin':rebuild.manifest['tree'],
   'lighting.bin':'119f3d44cee93865fa61d5c259c1220ab0084ea6489d1abde37935fbf8b0f5b7',
   'processor.bin':'80d7bb87c3c6b885688544df100980a96794b34e08e2b38faeff6f847cf16c22',
   'indirect.bin':'5ad494e5ab4c5f74139b455e63a8d5b934693f7716a18bdebdd5eaa6dd01a294',
   'worker.bin':'9104f1ecb9a7292c712b79029d8184c8877bcba8bd6e5e078ed7f608a9ba4711'}.items():
   raw=gzip.decompress((data/'rt'/key).read_bytes())
   verify(sha(raw)==expected,'Rebuild or check '+key)
 notice=load(data/'rt/notices.json')
 verify(notice['text']==(here/'THIRD-PARTY-RT.txt').read_text()and 'Meshy LLC'in notice['text'],'Renderer notices')
 verify('three-rt'in load(project/'package.json')['dependencies'],'Missing isolated Three.js release')
 field(data)
 registration(data)
 exhibit()
 paired_workers(data)
 paired_workers(data,True)
 roofs(data,output)
 if not base_only:images(data)
 else:print('Comparison plates explicitly skipped')
if __name__=='__main__':
 a=argparse.ArgumentParser(description=__doc__)
 a.add_argument('--site',type=Path,default=project/'dist')
 a.add_argument('--base-only',action='store_true',help='During development, before compositing the final pairs')
 a.add_argument('--roofs',type=Path,help='Check the separately supplied domes-4k.png')
 a.add_argument('--prints',type=Path,help='Also check the separate CPU 4K PNG files in this directory')
 opt=a.parse_args()
 audit(opt.site/'data',opt.base_only,opt.roofs)
 from plates.print_label import verify_prints
 verify_prints(opt.site/'data',opt.prints)
