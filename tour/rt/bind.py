# Reapply the browser capture hooks to a fresh wasm-bindgen --target web build.
# Only this worker uses this copy of the generated bindings. Both APIs
# preserve the ordinary wgpu surface and device setup.
from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
for old,new in [
 ('arg0.configure(arg1);','surface(arg0, arg1);'),
 ('const ret = arg0.requestDevice(arg1);','const ret = observeDevice(arg0, arg1);')]:
 if s.count(old)!=1:raise ValueError('Unexpected wasm-bindgen source')
 s=s.replace(old,new)
p.write_text("import {surface,observeDevice} from '../../src/ray/readback.js'\n"+s)
