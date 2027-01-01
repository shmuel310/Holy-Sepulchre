"""Check matched ThreeRT pictures from the plate renderer, including five-strip output."""
from pathlib import Path
import argparse,gzip,hashlib,json,sys
here=Path(__file__).resolve().parent
data=here.parents[1]/'dist/data/rt'
sys.path.insert(0,str(here.parent/'portable'))
from compare import compare,read

def check(ok,what):
    if not ok:raise ValueError(what)
def digest(data):
    return hashlib.sha256(data).hexdigest()

def summary(folder):
    worker=digest(gzip.decompress((data/'architecture.bin').read_bytes()))
    module=digest((data/'studio.bin').read_bytes())
    pairs=[]
    for view in ('courtyard','tomb','roofscape'):
        for use in (False,True):
            path=lambda n:folder/(view+'-'+n+('-more' if use else ''))
            cpu,gpu=path('cpu'),path('gpu')
            pair=compare(cpu,gpu)
            check(pair['id']==view and pair['triangles']==400000 and pair['passes']==4,view)
            a=read(cpu)[0];b=read(gpu)[0]
            check(a['portable']==module and a['script']==b['script']==worker,'Renderer revision')
            check(a['level']['architecture'] and a['level'].get('reflected',False)==use,'Wrong render options')
            check(pair['mean_absolute']<.15,'CPU/GPU disagreement')
            if view=='courtyard' and use:
                strips={'bands':5}
                for name,original in (('cpu',a),('gpu',b)):
                    block=read(path(name+'-test'))[0]
                    for key in ['script','id','camera','dimensions','outputHash','mode']:
                        check(original[key]==block[key],key)
                    check(block['level']==dict(original['level'],tilePixels=29300),name+' strip settings')
                    for key in ['phase','frames','faces','depth']:
                        check(original['result'][key]==block['result'][key],key)
                    check(original['result']['bands']==1 and block['result']['bands']==5,name+' bands')
                    strips[name]=block['outputHash']
            pairs.append(dict(reflected=use,**pair))
    return dict(worker=worker,module=module,pairs=pairs,strips=strips)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    result=summary(args.folder)
    print('Verified',len(result['pairs']),'CPU / GPU pairs and five-strip matches')
    for pair in result['pairs']:
        print(pair['id'],pair['reflected'],pair['mean_absolute'],pair['maximum'])
    if args.out:args.out.write_text(json.dumps(result,indent=1)+'\n')
