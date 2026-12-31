// Rebuild either of the render workers used to prepare the nine images.
// The archived source files provide a small overlay on src/. Resolve each
// file under its usual path so esbuild emits the original module ordering.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve,join,relative,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
export const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const revisions={
 roofscape:'3adffd2e401b59e76c621d9a11f44d1ef166b1c8acf2eb07fbceaf5fbbbb24dd',
 standard:'048118821559f33ffe6cd603d87d16a9c05c68b031525af691b6a237795c0f57'
}
export async function archived(key){
 if(!Object.hasOwn(revisions,key))throw Error('Unknown archived worker')
 const folders=[resolve(here,'archive',key),resolve(here,'archive/standard')]
 const source=join(root,'src')
 const plugins=[{name:'archived',setup(b){
   b.onLoad({filter:/[/\\]src[/\\]ray[/\\]/},arg=>{
     const id=relative(source,arg.path)
     if(id.startsWith('..'))return
     for(const d of folders){
       const file=join(d,id)
       if(existsSync(file))return {contents:readFileSync(file),loader:id.endsWith('.wgsl')?'text':id.endsWith('.json')?'json':'js'}
     }
   })
 }}]
 const result=await build({absWorkingDir:root,entryPoints:['src/ray/render.js'],bundle:true,write:false,format:'iife',minify:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},define:{'import.meta.url':'self.location.href'},plugins})
 const content=result.outputFiles[0].contents
 if(hash(content)!==revisions[key])throw Error('Unexpected archived worker for '+key+', hash '+hash(content))
 return content
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 for(const name of Object.keys(revisions)){
   const script=await archived(name)
   console.log(name,hash(script),script.length)
   if(process.argv[2])writeFileSync(join(process.argv[2],name+'.bin'),gzipSync(script,{level:9}),{flag:'wx'})
 }
}
