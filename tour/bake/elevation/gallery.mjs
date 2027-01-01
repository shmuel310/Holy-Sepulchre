// Produce a single-file offline reader. The GLB links are optional.
import {readFileSync as read,writeFileSync,renameSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {metalFiles} from './metal-pack.mjs'
import {guides} from '../../src/elevation/casting.mjs'
const tour=fileURLToPath(new URL('../../',import.meta.url))
const [dest,dir]=process.argv.slice(2)
if(!dest?.endsWith('.html'))throw Error('Specify an HTML file')
const get=path=>read(join(tour,path))
const sha=data=>createHash('sha256').update(data).digest('hex')
const files=await metalFiles(dir||join(tour,'dist/data/elevation'),!dir)
const script=(await build({entryPoints:[join(tour,'bake/elevation/metal-local.js')],bundle:true,
  write:false,format:'iife',minify:true,target:'es2020'})).outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const face=(key,name)=>`@font-face{font-family:"${name}";font-display:swap;src:url(data:font/woff2;base64,${get('dist/data/'+key+'.woff2').toString('base64')}) format('woff2')}`
const licences=JSON.parse(get('src/licenses.json'))
const logo='<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M3 41h42M6 41V25h36v16M4 25h40M9 24v-4a15 14 0 0 1 30 0v4M24 1v5m-3-3h6M12 41V30m24 11V30M17 41V24m14 17V24m-11 17v-7a4 4 0 0 1 8 0v7"/></svg>'
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<link rel="icon" href="data:,">
<title>The arch of lamps · Church of the Holy Sepulchre</title>
<style>
${face('display','Atlas')}
${face('sans','Sans')}
${get('bake/doorway/companion.css')}
${get('src/elevation/metal.css')}
@media(max-width:480px){header .brand{font-size:21px}.return{font-size:12px;padding:7px 10px}}
</style></head>
<body>
<header><div><a class="brand" href="church-3d.html">${logo}Holy Sepulchre</a>
<a class="return" href="church-3d.html#edicule">Visit the Edicule <span aria-hidden="true">↗</span></a></div></header>
<main>
 <div class="intro"><div><div class="eyebrow">Edicule · Jerusalem</div><h1>The arch of lamps</h1></div>
 <p>Turn the metalwork above the entrance to the tomb. Compare thirteen small paintings and nine hanging lamps with a photograph from July 2018.</p></div>
 <div id="relief"></div>
 <noscript>Enable JavaScript to inspect the metalwork.</noscript>
 <footer>Interpretive reconstruction · The Church of the Holy Sepulchre. This view works offline. To use the optional links, keep <a href="east-study.glb" download>east-study.glb</a>, <a href="east-study.md">east-study.md</a> and <a href="church-3d.html">church-3d.html</a> beside this file. The church viewer downloads its 3D data as you explore.
 <details><summary>Photograph, measurement sources and software</summary>
 <p>Painting textures and reference image adapted from Gary Todd, 2018. See Sources and limits for the original and licence. Camera records, source image references and registration are in studies/entrances/eastface. The 3D measurements, reprojection checks and code to build this file are in tour/bake/elevation.</p>
 <pre>${['meshoptimizer','DM Sans','Libre Caslon Display'].map(k=>k+'\n'+licences[k]).join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre></details></footer>
</main>
${Object.entries(files).map(([key,b])=>'<script type="application/octet-stream" id="'+key+'">'+b.toString('base64')+'</script>').join('\n')}
<script>${script}</script></body></html>
`
writeFileSync(dest+'.pending',html)
renameSync(dest+'.pending',dest)
console.log(dest,Buffer.byteLength(html),sha(html))
