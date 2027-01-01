import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync,renameSync,realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {guides} from '../../src/elevation/casting.mjs'

export async function metalFiles(dir,check=false){
 const sha=data=>createHash('sha256').update(data).digest('hex')
 const source=read(join(dir,'metalwork.webp'))
 assert.equal(sha(source),guides.sha)
 const module=check?read(join(dir,'metal-reader.bin')):null
 const program=check?module.subarray(12,12+module.readUInt32LE(4)):read(join(dir,'cast.wasm'))
 assert.ok(WebAssembly.validate(program))
 const {outputFiles}=await build({entryPoints:[fileURLToPath(new URL('../../src/elevation/artworker.js',import.meta.url))],
    bundle:true,write:false,format:'iife',minify:true,target:'es2020'})
 const script=gzipSync(outputFiles[0].contents,{level:9})
 const head=Buffer.alloc(12)
 head.write('ARC1','ascii')
 head.writeUInt32LE(program.length,4)
 head.writeUInt32LE(script.length,8)
 const packet=Buffer.concat([head,program,script])
 if(check)assert.deepEqual(sha(packet),sha(module))
 return {'metal-reader.bin':packet,'metalwork.webp':source}
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
 const check=process.argv[2]==='--check'
 const dir=check?process.argv[3]||fileURLToPath(new URL('../../dist/data/elevation/',import.meta.url)):process.argv[2]
 if(!dir)throw Error('Specify the directory with cast.wasm and metalwork.webp or --check')
 const files=await metalFiles(dir,check)
 if(!check){
    const target=join(dir,'metal-reader.bin')
    writeFileSync(target+'.pending',files['metal-reader.bin'])
    renameSync(target+'.pending',target)
 }
 console.log('Decorative study',files['metal-reader.bin'].length,files['metalwork.webp'].length)
}
