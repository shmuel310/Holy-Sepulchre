"""Check the delivered surface grids and resolve all witness rays independently."""
from pathlib import Path
import argparse,json,numpy as np
from geometry import here,sha,load_cameras,witness_error,unpack

def verify(tour):
    inventory=json.loads((here/'edges.json').read_text())
    cameras=load_cameras(here/'cameras.txt')
    checks=json.loads((here/'witness.json').read_text())
    assert set(inventory)==set(cameras)==set(checks)
    samples=examined=size=0
    worst=0
    for key,item in inventory.items():
        assert cameras[key]==item['camera'] and item['file']==key+'-surface.bin'
        source=tour/'dist/rotunda'/item['file']
        content=source.read_bytes()
        assert sha(content)==item['sha']
        a,b=unpack(content)
        w,h=cameras[key][:2]
        assert a.shape==((h+1)//2,(w+1)//2) and b.shape==(h,w)
        assert sha(a.tobytes())==item['depth'] and sha(b.tobytes())==item['edges']
        assert np.count_nonzero(a)==a.size==item['valid']==item['rays']
        assert np.count_nonzero(b)==item['marks']
        assert len(checks[key])==item['checked']==96
        error=witness_error(cameras[key],2,np.array(checks[key]),a)
        assert abs(error-item['maxMetres'])<1.e-9
        worst=max(worst,error)
        samples+=a.size;examined+=len(checks[key]);size+=len(content)
    assert samples==6278400 and examined==1248
    print(samples,'model depths,',examined,'witnesses, max conversion error',round(worst*1000,6),'mm,',size,'bytes')
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tour',type=Path,default=here.parents[1]/'tour')
    verify(parser.parse_args().tour)
