#!/usr/bin/env python3
"""Rebuild or verify the optional ThreeRT module. No network access in check mode.
Use a clean pinned ThreeRT checkout or a freshly extracted upstream archive.
The input checkout is always read-only. Run from any directory.
"""
import argparse
import gzip
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
here=Path(__file__).resolve().parent
base=here.parent
manifest=json.loads((here/'runtime.json').read_text())
binary=base/'assets/rt/path.bin'
javascript=here/'vendor/threert_web.js'
target='wasm32-unknown-unknown'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def check(data,expected,message):
    actual=sha(data)
    if actual!=expected:
        raise RuntimeError(f'{message}  expected {expected}, got {actual}')

tree=base/'assets/rt/tree.bin'

def read_module(filename):
    # The downloadable project stores a shared module once under dist/data.
    # Once source assets have been restored, check them independently.
    path=filename if filename.is_file() else base/'dist/data/rt'/filename.name
    return gzip.decompress(path.read_bytes())

def check_tree():
    data=read_module(tree)
    if not data.startswith(b'\0asm\1\0\0\0'):
        raise RuntimeError('Tree builder has no WASM header')
    check(data,manifest['tree'],'Unexpected ThreeRT triangle builder')
    check((here/'compact/Cargo.lock').read_bytes(),manifest['tree_lock'],'Unexpected compact Cargo.lock')
    print('Verified ThreeRT triangle builder',sha(data))

def compile_tree(work,offline,strict,apply):
    work.mkdir(parents=True)
    env={**os.environ,'CARGO_TARGET_DIR':str(work)}
    env.setdefault('CARGO_BUILD_JOBS','2')
    actual=subprocess.check_output(['rustc','--version'],text=True,env=env).strip()
    if actual.split()[1]!=manifest['rust']:
        raise RuntimeError(f"Expected rustc {manifest['rust']}. Found {actual}")
    check((here/'vendor/renderer/src/bvh.rs').read_bytes(),manifest['vendor']['renderer/src/bvh.rs'],'Unexpected BVH source')
    args=['--target',target,'--locked','--manifest-path',str(here/'compact/Cargo.toml')]
    if offline:args+=['--offline']
    subprocess.run(['cargo','build','--release',*args],env=env,cwd=work,check=True)
    mod=(work/target/'release/sepulchre_bvh.wasm').read_bytes()
    if not mod.startswith(b'\0asm\1\0\0\0'):
        raise RuntimeError('Invalid tree builder')
    print('Rebuilt triangle builder',sha(mod))
    if strict:
        check(mod,manifest['tree'],'Unexpected tree builder. Compare release flags, dependencies and compiler version.')
    if apply:
        replace(tree,gzip.compress(mod,compresslevel=9,mtime=0))
        manifest.update(tree=sha(mod),tree_lock=sha((here/'compact/Cargo.lock').read_bytes()))
        replace(here/'runtime.json',(json.dumps(manifest,indent=2)+'\n').encode())
        check_tree()
    else:print('Use --install to refresh the release module.')

def verify():
    check_tree()
    wasmb=read_module(binary)
    check(wasmb,manifest['wasm'],'Unexpected ThreeRT WebAssembly')
    if not wasmb.startswith(b'\0asm\1\0\0\0'):
        raise RuntimeError('WASM header missing')
    check(javascript.read_bytes(),manifest['bindings'],'Unexpected browser bindings')
    for name,digest in manifest['vendor'].items():
        check((here/'vendor'/name).read_bytes(),digest,'Unexpected file '+name)
    print('Verified renderer, browser bindings and',len(manifest['vendor']),'pinned upstream files')
    print('WebAssembly SHA-256',sha(wasmb))

def replace(dest,data):
    dest.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as w:
        w.write(data)
    os.replace(w.name,dest)

def prepare(source,root):
    # Verify all three integration points in adapt.py plus the browser
    # manifest and bundled TS inputs. A local build never changes source.
    lock='renderer/web/Cargo.lock'
    check((source/lock).read_bytes(),manifest['lock'],'Unexpected Cargo.lock')
    for name,digest in manifest['vendor'].items():
        check((source/name).read_bytes(),digest,'Use the pinned revision for '+name)
    for path in ['gpu','packages/three','presets','runtime','renderer','webgpu']:
        dest=root/path
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copytree(source/path,dest,ignore=shutil.ignore_patterns('target','node_modules','.git','dist','__pycache__'))
    for p in ['LICENSE','THIRD_PARTY_NOTICES.md']:
        shutil.copyfile(source/p,root/p)
    subprocess.run([sys.executable,str(here/'adapt.py'),str(root)],check=True)
    print('Prepared local copy of',manifest['revision'],flush=True)

def install(pkg,apply,strict):
    wasm=(pkg/'threert_web_bg.wasm').read_bytes()
    if not wasm.startswith(b'\0asm\1\0\0\0'):
        raise RuntimeError('Malformed module')
    with tempfile.TemporaryDirectory() as out:
        binding=Path(out)/'bindings.js'
        shutil.copyfile(pkg/'threert_web.js',binding)
        subprocess.run([sys.executable,str(here/'bind.py'),str(binding)],check=True)
        js=binding.read_bytes()
    print('Rebuilt WASM SHA-256',sha(wasm))
    print('Rebuilt bindings SHA-256',sha(js))
    if strict:
        check(wasm,manifest['wasm'],'Toolchain, build path or inputs differ from the release')
        check(js,manifest['bindings'],'Generated bindings differ from the release')
    if apply:
        replace(binary,gzip.compress(wasm,compresslevel=9,mtime=0))
        replace(javascript,js)
        manifest.update(wasm=sha(wasm),bindings=sha(js))
        replace(here/'runtime.json',(json.dumps(manifest,indent=2)+'\n').encode())
        verify()
        print('Run npm run build from the project root to refresh dist/.')
    else:
        print('Release unchanged. Add --install to replace the two runtime assets.')

def build(source,work,offline):
    src=work/'src'
    prepare(source,src)
    config=work/'src/renderer/web/Cargo.toml'
    env={**os.environ,**manifest['profile'],'CARGO_TARGET_DIR':str(work/'build')}
    env.setdefault('CARGO_BUILD_JOBS','2')
    def run(*args):
        return subprocess.run(args,cwd=work,env=env,check=True)
    for arg,version in [('rustc',manifest['rust']),('wasm-bindgen',manifest['bindgen'])]:
        got=subprocess.check_output([arg,'--version'],text=True,env=env).strip()
        if got.split()[1]!=version:
            raise RuntimeError(f'Expected {arg} {version}. Found {got}')
    args=['--locked','--manifest-path',str(config),'--target',target]
    if offline:args+=['--offline']
    run('cargo','build','--release',*args)
    run('wasm-bindgen',str(work/'build'/target/'release'/'threert_web.wasm'),'--target','web','--out-dir',str(work/'pkg'))
    text=subprocess.check_output(['cargo','tree',*args,'-e','normal,no-proc-macro','--prefix','none','--format','{p}|{l}'],cwd=work,env=env)
    (work/'licenses.txt').write_bytes(text)
    print('Dependency list saved in',work/'licenses.txt')
    return work/'pkg'

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--compact',action='store_true',help='Compile the compact ThreeRT tree builder using the included sources')
    mode.add_argument('--source',type=Path,help='Pristine ThreeRT tree to build')
    mode.add_argument('--pkg',type=Path,help='Use a fresh wasm-bindgen --target web output directory')
    parser.add_argument('--work',type=Path,help='A new output directory to keep the build files in')
    parser.add_argument('--offline',action='store_true',help='Use cached Rust crates only')
    parser.add_argument('--strict',action='store_true',help='Require identical bytes on a rebuild')
    parser.add_argument('--install',action='store_true',help='Replace the chosen local module and associated bindings')
    a=parser.parse_args()
    if a.compact:
        if a.work:compile_tree(a.work.resolve(),a.offline,a.strict,a.install)
        else:
            with tempfile.TemporaryDirectory() as d:
                compile_tree(Path(d)/'build',a.offline,a.strict,a.install)
        return
    if not a.source and not a.pkg:
        if a.install or a.work or a.offline or a.strict:
            parser.error('Supply --source or --pkg to rebuild')
        verify()
        return
    if a.pkg:pkg=a.pkg.resolve()
    else:
        if not a.work:parser.error('--source needs a new --work directory')
        work=a.work.resolve()
        if work.is_relative_to(a.source.resolve()):parser.error('Keep the build separate from the checkout')
        work.mkdir(parents=True)
        pkg=build(a.source.resolve(),work,a.offline)
    install(pkg,a.install,a.strict)
if __name__=='__main__':main()
