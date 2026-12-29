"""Install measured depth comparisons and the matching, lossless colour keys.
Run after validate.py. Keep files shared with older previews immutable.
"""
from pathlib import Path
import json,os
from PIL import Image
base=Path(os.getenv('REPORT','bake/quality'))
profiles=json.loads((base/'compare.json').read_text())
assert set(profiles)=={'portico','eastface','lowdoor'}
for name,profile in profiles.items():
    image=Image.open(base/(name+'.png'))
    assert list(image.size)==profile['grid']
    assert profile['total']==profile['rows'][0]['total']
    path=Path('assets/plans/fit-'+name+'.webp')
    other=path.with_suffix('.new.webp')
    image.save(other,lossless=True,method=5)
    other.replace(path)
Path('src/accuracy.json').write_text(json.dumps(profiles,indent=1,ensure_ascii=False)+'\n')
