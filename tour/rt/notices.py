"""Collect the browser runtime licence texts from the pinned source checkout.
Run in the build directory after writing licenses.txt via Cargo.
"""
from pathlib import Path
from collections import defaultdict
import argparse,os,re,tomllib
here=Path(__file__).resolve().parent
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('work',type=Path,help='The --work directory created by rebuild.py')
cli.add_argument('--cargo',type=Path,default=Path(os.getenv('CARGO_HOME',Path.home()/'.cargo')))
cli.add_argument('--output',type=Path,help='New text file to write. By default compare with the supplied notices.')
args=cli.parse_args()
src=args.work/'src'
dest=here/'THIRD-PARTY-RT.txt'
regs=sorted((args.cargo/'registry/src').glob('*'))
def checkout(k,v):
 for base in regs:
  p=base/(k+'-'+v)
  if (p/'Cargo.toml').exists():return p
 raise FileNotFoundError(k+' '+v+' in '+str(args.cargo))
doc=['ThreeRT renderer for the Church of the Holy Sepulchre',
 'Upstream https://github.com/meshy-dev/ThreeRT/tree/3f4a5dd6e12e7e0a2576d9bccf6988e701641ddd',
 'The browser host is adapted for an OffscreenCanvas and asynchronous frame completion. This integration is independent of the upstream authors.',
 (src/'LICENSE').read_text(),(src/'THIRD_PARTY_NOTICES.md').read_text(),
 'Three.js 0.188.0 · https://threejs.org/',(here.parent/'node_modules/three-rt/LICENSE').read_text(),
 'Rust dependencies for the wasm32-unknown-unknown browser target']
notices=defaultdict(list)
lic=(src/'renderer/third_party/wgpu/LICENSE.APACHE').read_text()
third=0
for row in sorted(set(l.rstrip().removesuffix(' (*)') for l in open(args.work/'licenses.txt'))):
 k,v,local,license=re.fullmatch(r'(.+?) v(\S+)( \(.+\))?\|(.+)',row).groups()
 p=Path(local.strip()[1:-1]) if local else checkout(k,v)
 package=tomllib.loads((p/'Cargo.toml').read_text())['package']
 slug=k+' '+v
 fs=[f for f in sorted(p.iterdir()) if f.is_file() and re.search(r'COPYING|LICEN[CS]E|NOTICE|COPYRIGHT',f.name,re.I)]
 if local and not fs:
   if 'third_party' not in p.parts:continue
   raise Exception('Missing '+slug)
 third+=1
 author=', '.join(package.get('authors',[]))
 repo=package.get('repository') or ('https://crates.io/crates/'+k+'/'+v)
 doc.append(slug+'  ·  '+license+'\n'+repo+('\n'+author if author else ''))
 for f in fs:
   contents=f.read_text().strip()
   if contents:notices[contents].append(slug+'  '+f.name)
 if not fs:
   # Some crates published under MIT OR Apache-2.0 omit licence text
   # in the crate download. Include the complete Apache terms explicitly.
   assert 'Apache-2.0' in license,slug
   notices[lic.strip()].append(slug+'  Apache-2.0')
doc.append('Rust standard library and tools · https://github.com/rust-lang/rust\nCopyright The Rust Project Developers. Licensed under Apache-2.0 or MIT.')
notices[lic.strip()].append('Rust standard library  Apache-2.0')
for text,entries in notices.items():
 doc.append('-'*68+'\n'+'\n'.join(entries)+'\n\n'+text)
value='\n\n'.join(doc)+'\n'
if args.output:
 with args.output.open('x')as stream:stream.write(value)
 print('Wrote',args.output,third,'packages',len(notices),'texts')
elif value!=dest.read_text():
 raise ValueError('Notices differ. Write --output into a fresh file to inspect the change.')
else:print('The supplied notices match',third,'packages and',len(notices),'texts.')
