// The offline copy embeds each packet once. Optional links use neighbouring
// saved files. The inspection and all reading tools work without them.
import {readFileSync,mkdirSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {build} from 'esbuild'
import {dir,tour,data,sha,json as readJSON,publish} from './pack.mjs'
import {textures} from '../../src/doorway/packets.mjs'
import {keys} from '../../src/doorway/records.mjs'
const output=process.argv[2]
if(!output)throw Error('Specify a destination .html file')
const read=k=>readFileSync(join(tour,k))
const text=k=>read(k).toString('utf8')
const manifest=readJSON(join(dir,'pictures.json'))
const carving=readJSON(join(dir,'detail.json'))
const section=readJSON(join(dir,'../sections/catalogue.json'))
const packets=[]
function add(path,hash){
 const buffer=readFileSync(join(data,path))
 if(sha(buffer)!==hash)throw Error('Check '+path)
 packets.push(`<script id="data/${path}" type="application/octet-stream">${buffer.toString('base64')}</script>`)
}
add('doorway/detail.bin',carving.sha256)
add('doorway/views.webp',manifest.sha256)
add('slices.bin',section.sha256)
for(const key of keys)add('doorway/'+key+'.bin',manifest.images[key].sha256)
for(const key of textures)add(key+'.webp',carving.images[key])
const fonts=['display','sans'].map((key,i)=>`@font-face{font-family:${i?'Sans':'Atlas'};src:url("data:font/woff2;base64,${read('dist/data/'+key+'.woff2').toString('base64')}") format('woff2');${i?'font-weight:100 1000;':''}font-display:swap}`).join('\n')
const licences=readJSON(join(tour,'src/licenses.json'))
const notes=['meshoptimizer','DM Sans','Libre Caslon Display'].map(k=>k+'\n'+licences[k]).join('\n\n')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const result=await build({entryPoints:[join(dir,'companion.js')],bundle:true,write:false,target:'es2020',format:'iife',minify:true})
const script=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>The carved doorway · Church of the Holy Sepulchre</title>
<style>
${fonts}
${text('src/doorway/doorway.css')}
${text('bake/doorway/companion.css')}
</style>
</head>
<body>
<header><div><a class="brand" href="church-3d.html"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M3 41h42M6 41V25h36v16M4 25h40M9 24v-4a15 14 0 0 1 30 0v4M24 1v5m-3-3h6M12 41V30m24 11V30M18 41v-7a6 6 0 0 1 12 0v7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>Sacred Atlas</a><a class="return" href="edicule.html#survey">Edicule plans <span>→</span></a></div></header>
<main>
 <div class="intro">
  <div><div class="eyebrow">Church of the Holy Sepulchre · Jerusalem</div><h1>The carved doorway</h1></div>
  <p>Look west from the Chapel of the Angel into the Tomb. Turn the marble, check six photographs and measure the opening beneath the cross.</p>
 </div>
 <div id="doorway"></div>
 <noscript>Enable JavaScript to explore the carving and registered photographs.</noscript>
 <footer>This study works offline. For the optional links, keep <a href="edicule.html">edicule.html</a> and <a href="church-3d.html">church-3d.html</a> beside this file. The linked 3D tour streams its assets online.
  <details><summary>Software and type licences</summary><pre>${escape(notes)}</pre></details>
 </footer>
</main>
${packets.join('\n')}
<script>${script}</script>
</body>
</html>
`
mkdirSync(dirname(output),{recursive:true})
publish(output,Buffer.from(html))
console.log(output,Buffer.byteLength(html),'bytes',sha(html))
