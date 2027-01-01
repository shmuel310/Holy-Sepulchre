// Write in chunks. A rebuild does not require a second in-memory copy
// of the embedded scans. Optional last argument points to a test packet.
import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {join,resolve,dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {staticCredits} from '../../src/staticCredits.mjs'
import {openMesh} from '../../src/mesh.mjs'
import {chapelBase} from '../../src/surveyRoom/prefix.mjs'
import {decodeReader,roomFile} from '../../src/surveyRoom/bundle.mjs'
import {meta,methods,release} from '../../src/surveyRoom/geometry.mjs'
const tour=fileURLToPath(new URL('../../',import.meta.url))
const read=k=>fs.readFileSync(join(tour,k))
const text=k=>read(k).toString('utf8')
const sha=b=>createHash('sha256').update(b).digest('hex')
const output=process.argv[2]
if(!output||!output.endsWith('.html'))throw Error('Supply a destination HTML file')
const target=resolve(output),work=target+'.pending'
fs.mkdirSync(dirname(target),{recursive:true})
const lib=await build({entryPoints:[join(tour,'src/library.js')],bundle:true,format:'esm',platform:'node',write:false,logLevel:'silent'})
globalThis.window={}
const {credits}=await import('data:text/javascript;base64,'+Buffer.from(lib.outputFiles[0].contents).toString('base64'))
const register=staticCredits(credits())
const notes=JSON.parse(text('src/licenses.json'))
const licences=['meshoptimizer','DM Sans','Libre Caslon Display'].map(k=>k+'\n'+notes[k]).join('\n\n')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const fonts=['display','sans'].map((key,i)=>`@font-face{font-family:${i?'Sans':'Atlas'};src:url("data:font/woff2;base64,${read('dist/data/'+key+'.woff2').toString('base64')}") format('woff2');${i?'font-weight:100 1000;':''}font-display:swap}`).join('\n')
const result=await build({entryPoints:[join(tour,'bake/surveyRoom/companion.js')],bundle:true,write:false,target:'es2020',format:'iife',minify:true})
const script=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const logo='<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M3 41h42M6 41V25h36v16M4 25h40M9 24v-4a15 14 0 0 1 30 0v4M24 1v5m-3-3h6M12 41V30m24 11V30M18 41v-7a6 6 0 0 1 12 0v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
const style=text('bake/doorway/companion.css')
fs.writeFileSync(work,`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>St Helena · Church of the Holy Sepulchre</title>
<style>
${fonts}
${style}
${text('src/surveyRoom/room.css')}

footer .ico{width:16px;height:16px;stroke:currentColor;fill:none}
footer .prose{columns:2;column-gap:40px}
footer .attribution,footer .prose p{break-inside:avoid;overflow-wrap:anywhere}
footer a{overflow-wrap:anywhere}
footer h3{break-after:avoid}
@media(max-width:680px){footer .prose{columns:1}}
</style>
</head>
<body>
<header><div>
 <a class="brand" href="church-3d.html">${logo}Holy Sepulchre</a>
 <a class="return" href="church-3d.html#saint-helena">Visit the chapel <span aria-hidden="true">↗</span></a>
</div></header>
<main>
 <div class="intro">
  <div><div class="eyebrow">Church of the Holy Sepulchre · Jerusalem</div><h1>Chapel of St Helena</h1></div>
  <p>Look beneath the painted dome, follow the steps into the rock and compare the reconstruction with two scans of the chapel.</p>
 </div>
 <div id="st-helena"></div>
 <noscript>Enable JavaScript to inspect the chapel and its registered scans.</noscript>
 <footer>This study works offline. For optional links, keep <a href="church-3d.html">church-3d.html</a> and <a href="coverage-map.html">coverage-map.html</a> in the same folder. The linked tour streams its assets.
  <details><summary>Image credits and sources from the full church model</summary>${register}</details>
  <details><summary>Software and type licences</summary><pre>${escape(licences)}</pre></details>
 </footer>
</main>
`)
function asset(key,hash=release.digests[key]){
 const raw=read('dist/data/'+key)
 if(sha(raw)!==hash)throw Error('Unrecognised source '+key)
 return raw
}
function add(k,b){
 fs.appendFileSync(work,`<script type="application/octet-stream" id="data/${k}">${b.toString('base64')}</script>\n`)
}
const packet=process.argv[3]?fs.readFileSync(process.argv[3]):read('dist/'+roomFile)
decodeReader(packet)
add(roomFile.slice(5),packet)
const base=chapelBase(openMesh(gunzipSync(asset('stone.bin'))))
add('st-helena-base.bin',gzipSync(base,{level:9}))
for(const key of Object.keys(release.digests))if(key!=='stone.bin')add(key,asset(key))
for(const k of methods){
 const ref='atlas/skip_'+k+'.bin'
 const b=read('dist/'+ref)
 fs.appendFileSync(work,`<script type="application/octet-stream" id="${ref}">${b.toString('base64')}</script>\n`)
}
for(const k of methods)for(const part of ['preview','rest']){
 const info=meta[k][part],key='plans/'+info.key+'.bin'
 add(key,asset(key,info.sha256))
}
fs.appendFileSync(work,`<script>${script}</script>\n</body>\n</html>\n`)
fs.renameSync(work,target)
console.log(sha(fs.readFileSync(target)),fs.statSync(target).size,target)
