"""Export pinhole axes and radial camera records for the full mesh ray pass."""
from pathlib import Path
import json,math,sys
base=Path(__file__).resolve().parent

def read(name):return json.loads((base/name).read_text())

def records():
    settings={p[0]:p[4]for p in read('rt-cameras.json')}
    for d in read('evidence.json').values():
        for i in d['selection']:
            c=d['cameras'][str(i)]
            name=c['source'][0]
            assert name in settings
            # The existing C++ reader accepts lower-case camera IDs.
            k=name.lower()
            args=[*c['size'],*c['eye'],*sum(c['R'],[]),*c['lens'],settings[name]['ev']]
            assert len(args)==19 and all(map(math.isfinite,args))
            yield k+' '+' '.join(format(x,'.12g') for x in args)

if __name__=='__main__':
    dest=Path(sys.argv[1])
    dest.write_text(''.join(line+'\n' for line in records()))
    print(dest,len(dest.read_text().splitlines()),'views')
