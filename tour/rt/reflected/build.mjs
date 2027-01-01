// Keep the original registered plates reproducible. The reference worker is
// bundled from exactly the same sources without the optional transport pass.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const here=path.dirname(fileURLToPath(import.meta.url))
const root=path.resolve(here,'../..')
export function combine(base,functions){
 const line='incoming=z.base*(z.light.rgb*.472+sun+z.glow)+z.spark;'
 if(base.split(line).length!==2)throw Error('Unexpected ThreeRT shader revision')
 const extra=`
      if(!glossy&&!z.glass&&s.field==0u&&(z.flags&64u)==0u){
        let ambient=cache*s.base*(.833-.31*s.metal)*(1.-.83*smoothstep(.38,.785,s.metal));
        sum=max(sum-ambient*contact(h2.t,chance,ambient),vec3f(0.));
      }
      incoming=secondary(z,h2,bounce,incoming,seed);`
 return base.replace(line,line+extra)+'\n'+functions
}
const pass={
 name:'reflected-light',
 setup(build){
   build.onLoad({filter:/[/\\]compact\.wgsl$/},async({path:file})=>{
     const [base,functions]=await Promise.all([file,path.join(here,'transport.wgsl')].map(k=>readFile(k,'utf8')))
     return {contents:combine(base,functions),loader:'text'}
   })
 }
}
export async function publishReflection(dest){
 const out=path.join(dest,'data/rt')
 await mkdir(out,{recursive:true})
 const result=await build({absWorkingDir:root,entryPoints:['src/ray/render.js'],bundle:true,write:false,format:'iife',
  minify:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},
  define:{'import.meta.url':'self.location.href'},plugins:[pass]})
 const code=result.outputFiles[0]
 if(!code.text.includes('fn secondary('))throw Error('Missing reflected-light shader')
 const module=await readFile(path.join(root,'assets/rt/reflected.bin')).catch(()=>readFile(path.join(root,'dist/data/rt/reflected.bin')))
 if(module[0]||module.subarray(1,4).toString()!=='asm')throw Error('Missing portable transport')
 for(const [name,data]of [['indirect.bin',gzipSync(code.contents,{level:9})],['reflected.bin',module]]){
   const p=path.join(out,name)
   await writeFile(p+'.new',data)
   await rename(p+'.new',p)
 }
}
if(fileURLToPath(import.meta.url)===path.resolve(process.argv[1]||'.'))await publishReflection(process.env.BUILD_DIR||path.join(root,'dist'))
