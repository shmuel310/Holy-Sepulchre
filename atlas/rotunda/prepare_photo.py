"""Copy the archived source JPEGs without resampling and validate the render pairs."""
import json,gzip,os,shutil,hashlib,argparse
from pathlib import Path
from PIL import Image
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def collect(data,photos,plates,dest,link=False):
 dest.mkdir(exist_ok=True,parents=True)
 items=json.loads(gzip.decompress(data.read_bytes()))['photos']
 result={}
 for key,rec in items.items():
  assert key==rec['photo'][0] and key.isalnum()
  raw=photos/(key+'.jpg')
  model=plates/(key+'.webp')
  row=result[key]={}
  for file in [raw,model]:
   hash=digest(file)
   if file==raw:assert rec['sha']==hash
   with Image.open(file)as im:
    assert list(im.size)==rec['size']
    im.verify()
   target=dest/file.name
   if target.is_file():assert digest(target)==hash
   elif link and file!=raw:os.link(file,target)
   else:shutil.copyfile(file,target)
   row[file.name]=hash
 (dest/'assets.json').write_text(json.dumps(result,indent=1)+'\n')
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--photos',type=Path,required=True)
 p.add_argument('--plates',type=Path,required=True)
 p.add_argument('--out',type=Path,required=True)
 p.add_argument('--data',type=Path,default=Path('features.bin'))
 p.add_argument('--link',action='store_true')
 a=p.parse_args()
 collect(a.data,a.photos,a.plates,a.out,a.link)
