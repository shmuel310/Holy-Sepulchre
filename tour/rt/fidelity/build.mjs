// Keep the workers used to create the original reference plates byte stable.
// Specialise selection, texture allocation and shading in the opt-in worker.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {combine} from '../reflected/build.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
const root=path.resolve(here,'../..')
const ray=path.join(root,'src','ray')
const architecture={
 name:'architectural-detail',
 setup(builder){
   builder.onResolve({filter:/^\.\/(choose|batches)\.js$/},({importer})=>{
     if(importer===path.join(ray,'processor.js'))return {path:path.join(ray,'architecture.mjs')}
   })
   builder.onLoad({filter:/[/\\]surfaces\.js$/},async({path:file})=>{
     if(file!==path.join(ray,'surfaces.js'))return
     const src=await readFile(file,'utf8')
     const rank='e.pixels+=it.weight;rank.set(key,e)'
     const a=src.indexOf('for(const {key,mat,pixels} of sorted){')
     const b=src.indexOf('const i=names.indexOf(key)',a)
     if(a<0||b<=a||src.indexOf(rank)<0||src.indexOf(rank)>a)throw Error('Unexpected texture loader')
     // Retain the shared decoder, tinting, normalisation and tile fallback.
     const contents="import {collectDensity,texturePlan} from './texels.mjs'\n"+
       src.slice(0,a).replace(rank,rank+';collectDensity(e,it)')+
       `for(const {key,mat,side,normal} of texturePlan(sorted,chosen,palette,limit)){
          if(side){
            try{
              await upgrade(key,mat,side)
              if(normal)try{await upgrade(key+'N',mat,normal,true)}catch{}
              continue
            }catch{}
          }
          `+src.slice(b)
     return {contents,loader:'js'}
   })
   builder.onLoad({filter:/[/\\]compact\.wgsl$/},async({path:file})=>{
     const [base,functions]=await Promise.all([file,path.join(here,'../reflected/transport.wgsl')].map(k=>readFile(k,'utf8')))
     if(base.includes('P.eye.w'))throw Error('Unexpected use of uniform component')
     const first='if(!glossy&&!z.glass&&s.field==0u'
     const last='incoming=secondary(z,h2,bounce,incoming,seed);'
     const text=combine(base,functions)
     const a=text.indexOf(first),b=text.indexOf(last,a)+last.length
     if(a<0||b<=a||text.lastIndexOf(first)!==a||!text.includes(last))throw Error('Unexpected secondary shader')
     return {contents:text.slice(0,a)+'if(P.eye.w>.5){\n'+text.slice(a,b)+'\n}'+text.slice(b),loader:'text'}
   })
 }
}
// Keep the reference worker byte-stable. The optional fitted lamps are
// the only material outside the original map register. This specialised
// worker includes the photograph in the same screen-space texel budget.
const fitted={
 name:'lamp-archive',
 setup(builder){
   builder.onLoad({filter:/[/\\]mapSizes\.json$/},async({path:file})=>{
     const maps=JSON.parse(await readFile(file,'utf8'))
     maps['elevation/metalwork']=[4210,1910]
     return {contents:JSON.stringify(maps),loader:'json'}
   })
 }
}
export async function publishArchitecture(dest){
 await emit(dest,'architecture')
 await emit(dest,'lamplight')
}
async function emit(dest,id){
 const out=path.join(dest,'data/rt')
 await mkdir(out,{recursive:true})
 const result=await build({absWorkingDir:root,entryPoints:['rt/fidelity/worker.js'],bundle:true,write:false,format:'iife',
   minify:true,metafile:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},
   define:{'import.meta.url':'self.location.href'},plugins:id==='lamplight'?[fitted,architecture]:[architecture]})
 const code=result.outputFiles[0]
 const modules=Object.values(result.metafile.outputs)[0].inputs
 if(!modules['src/ray/texels.mjs']||!modules['src/ray/architecture.mjs']||!code.text.includes('P.eye.w>.5')||
    !code.text.includes('data/rt/studio.bin'))throw Error('Incomplete architectural renderer')
 if(code.text.includes('elevation/metalwork')!==(id==='lamplight'))throw Error('Incorrect source register')
 const file=path.join(out,id+'.bin')
 await writeFile(file+'.new',gzipSync(code.contents,{level:9}))
 await rename(file+'.new',file)
}
if(fileURLToPath(import.meta.url)===path.resolve(process.argv[1]||'.'))await publishArchitecture(process.env.BUILD_DIR||path.join(root,'dist'))
