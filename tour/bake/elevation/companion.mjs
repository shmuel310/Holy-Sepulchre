// Write in chunks. A rebuild does not require a second in-memory copy
// of the two atlas blocks. Test inputs may be passed after the output.
import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {join,resolve,dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {staticCredits} from '../../src/staticCredits.mjs'
import {openMesh} from '../../src/mesh.mjs'
import {areaBase} from '../../src/surveyRoom/prefix.mjs'
import {decodeReader,roomFile} from '../../src/surveyRoom/bundle.mjs'
import {spec,siteFolder} from '../../src/elevation/field.mjs'
import {release} from '../../src/elevation/records.mjs'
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
const result=await build({entryPoints:[join(tour,'bake/elevation/companion.js')],bundle:true,write:false,target:'es2020',format:'iife',minify:true})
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
<title>The Edicule entrance · Church of the Holy Sepulchre</title>
<style>
${fonts}
${style}
${text('src/elevation/east.css')}
${text('src/elevation/metal.css')}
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
 <a class="return" href="church-3d.html#edicule">Visit the Edicule <span aria-hidden="true">↗</span></a>
</div></header>
<main>
 <div class="intro">
  <div><div class="eyebrow">Church of the Holy Sepulchre · Jerusalem</div><h1>The Edicule entrance</h1></div>
  <p>Study the marble around the entrance to the Tomb. Turn the stonework, compare seven photographs and trace the arch of lamps.</p>
 </div>
 <div id="east-reader"></div>
 <noscript>Enable JavaScript to inspect the Edicule and its registered photographs.</noscript>
 <footer>This study works offline. For optional links, keep <a href="church-3d.html">church-3d.html</a> and <a href="coverage-map.html">coverage-map.html</a> in the same folder. The linked tour streams its assets.
  <details><summary>Image credits and sources from the full church model</summary>${register}</details>
  <details><summary>Software and type licences</summary><pre>${escape(licences)}</pre></details>
 </footer>
</main>
`)
function add(key,b,hash){
 if(hash&&sha(b)!==hash)throw Error('Unrecognised source '+key)
 fs.appendFileSync(work,`<script type="application/octet-stream" id="${key}">${b.toString('base64')}</script>\n`)
}
const packet=process.argv[3]?fs.readFileSync(process.argv[3]):read('dist/'+roomFile)
decodeReader(packet)
add(roomFile,packet)
const base=areaBase(openMesh(gunzipSync(read('dist/data/stone.bin'))),'edicule')
if(sha(base)!==spec.prefix)throw Error('Wrong entrance geometry')
add('data/edicule-base.bin',gzipSync(base,{level:9}))
add('data/zones/shrine.bin',read('dist/data/zones/shrine.bin'),spec.zone)
for(const c of spec.clouds)add(c.path,read('dist/'+c.path),c.sha)
for(const [key,hash]of Object.entries(spec.textures)){
 const path='data/'+key+'.webp'
 add(path,read('dist/'+path),hash)
}
const folder=process.argv[4]||join(tour,'dist',siteFolder)
if(!release.threeRT&&!process.argv[4])throw Error('Finish the reflected light views first')
for(const [key,{sha}]of Object.entries(release.index))add(siteFolder+key,fs.readFileSync(join(folder,key)),sha)
fs.appendFileSync(work,`<script>${script}</script>\n</body>\n</html>\n`)
fs.renameSync(work,target)
console.log(sha(fs.readFileSync(target)),fs.statSync(target).size,target)
