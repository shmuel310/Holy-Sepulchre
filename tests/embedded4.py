"""Compare a self-contained tour with its website, checking every embedded resource.
Run this test from the extracted project directory. Pass --compact, --panoramas or --phone
and a cache folder for editions built with smaller photographs or panoramas.
"""
from pathlib import Path
import argparse, base64, hashlib, json, re
def digest(data):
 return hashlib.sha256(data).digest()
def verify(html,site,compact=None,phone=None,panoramas=None):
 assets={p.relative_to(site).as_posix():p for p in (site/'data').rglob('*') if p.is_file()}
 if not phone:
  # Unfiltered development sites may have extra files. Only expect the
  # allowlisted production manifest for the full and compact editions.
  import subprocess,os
  program=Path(__file__).resolve().parent.parent/'tour'
  if (program/'bake/standalone.mjs').exists():
   expected={k for k in json.loads(subprocess.check_output(['node','bake/standalone.mjs','--list'],cwd=program,env={**os.environ,'BUILD_DIR':str(site.resolve())}))if k.startswith('data/')}
  else:expected=set(assets)
 else:
  expected={'data/postcards.webp','data/quarter.json','data/sans.woff2','data/display.woff2'}
  expected.update(k for k in assets if k.startswith('data/panoramas/')and k.endswith('.webp'))
  expected.update(k.replace('data/panoramas/','data/voice/').replace('.webp','.mp3') for k in list(expected) if k.startswith('data/panoramas/') and k.replace('data/panoramas/','data/voice/').replace('.webp','.mp3') in assets)
 small=set(json.loads((compact/'files.json').read_text()))if compact else set()
 if compact:
    # A gallery image also used as a 3D material keeps its full resolution.
    import gzip
    with gzip.open(site/'data/stone.bin','rb') as source:
        header=json.loads(source.read(int.from_bytes(source.read(4),'little')))
    small.difference_update('data/'+k+'.webp' for k in header['names'])
 def reference(key):
    original=assets[key]
    if key in small:return compact/key
    if (phone or panoramas) and key.startswith('data/panoramas/'):
        mark=hashlib.sha256(original.read_bytes()).hexdigest()[:16]
        files=list((phone or panoramas).glob(original.stem+'-*-*-'+mark+'.webp'))
        assert len(files)==1,(key,files)
        return files[0]
    return original
 index=None
 seen=set()
 fonts={digest(p.read_bytes()):k for k,p in assets.items() if k.endswith('.woff2')}
 offset=0;data=hashlib.sha256();length=0;embedded=0
 prefix=b'<script type="application/octet-stream">'
 with html.open('rb') as stream:
    for line in stream:
      if index is None:
        for font in re.findall(rb'data:font/woff2;base64,([A-Za-z0-9/+=]+)',line):
          key=fonts[digest(base64.b64decode(font,validate=True))]
          assert key not in seen,key
          seen.add(key)
        if line.startswith(b'})([[["data/'):
          index=json.loads(line[3:].split(b');document.currentScript.remove()',1)[0])
        continue
      if not line.startswith(prefix):continue
      block,tag=line[len(prefix):].split(b'</script><script>book.add(',1)
      command=re.fullmatch(rb'([0-9]+)(,false)?\)</script>\s*',tag)
      assert command,tag[:100]
      num=int(command[1])
      more=command[2]
      assert num==offset,(num,offset)
      blob=base64.b64decode(block,validate=True)
      data.update(blob);length+=len(blob);embedded+=len(blob)
      if more:continue
      keys,mime=index[offset]
      assert keys and mime
      for key in keys:
        assert key in expected and key not in seen,key
        f=reference(key)
        assert f.stat().st_size==length and data.digest()==digest(f.read_bytes()),key
        seen.add(key)
      data=hashlib.sha256();length=0;offset+=1
 assert index and offset==len(index) and not length,(offset,length)
 assert seen==expected,(sorted(expected-seen)[:20],sorted(seen-expected)[:20])
 print(html,len(seen),'assets including fonts',offset,'payloads',embedded,'decoded bytes, all matched',flush=True)
if __name__=='__main__':
 args=argparse.ArgumentParser()
 args.add_argument('html',type=Path)
 args.add_argument('--site',type=Path,default=Path('tour/dist'))
 choice=args.add_mutually_exclusive_group()
 choice.add_argument('--compact',type=Path)
 choice.add_argument('--phone',type=Path)
 args.add_argument('--panoramas',type=Path,help='Phone cache used in the 3D edition')
 a=args.parse_args()
 if a.phone and a.panoramas:args.error('Use just --phone for the panorama-only viewer')
 verify(a.html,a.site,a.compact,a.phone,a.panoramas)
