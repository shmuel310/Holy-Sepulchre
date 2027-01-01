// Build a single-page edition of the same plan comparison. Retain all
// primary attributions and the exact images used to calculate lengths.
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const output=process.argv[2]
if(!output)throw Error('Supply an output HTML path')
const dir=fileURLToPath(new URL('./',import.meta.url))
const root=path.resolve(dir,'../..')
const read=f=>fs.readFileSync(path.join(root,f))
const text=f=>read(f).toString('utf8')
const sha=b=>createHash('sha256').update(b).digest('hex')
const section=read('dist/data/slices.bin')
const manifest=JSON.parse(text('bake/sections/catalogue.json'))
if(sha(section)!==manifest.sha256)throw Error('Check section data')
const webp=['survey120','survey130','study120','study130','ntua-floor','ntua-vault','openroof','openrooms','openroof-lit','openrooms-lit']
const packets=['data/slices.bin',...webp.map(k=>'data/plans/'+k+'.webp')].map(key=>
 `<script type="application/octet-stream" id="${key}">${read('dist/'+key).toString('base64')}</script>`)
const {outputFiles}=await build({
 entryPoints:[path.join(dir,'companion.js')],bundle:true,write:false,target:'es2020',
 format:'iife',minify:true,plugins:[{name:'offline-images',setup(b){
   b.onResolve({filter:/^\.\/engine\.js$/},()=>({path:path.join(dir,'local.js')}))
 }}]
})
const script=outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const fonts=['display','sans'].map((key,i)=>`@font-face{font-family:${i?'Sans':'Atlas'};src:url("data:font/woff2;base64,${read('dist/data/'+key+'.woff2').toString('base64')}") format('woff2');${i?'font-weight:100 1000;':''}font-display:swap}`).join('\n')
const styles=text('src/pages.css')
const a=styles.indexOf('.study-pair{'),b=styles.indexOf('\n#cut ',a)
if(a<0||b<a||b-a>17000)throw Error('Review study stylesheet')
const css=[fonts,styles.slice(a,b),text('src/sectionStudy.css'),text('bake/sections/companion.css')].join('\n')
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>Inside the Edicule · Plan ruler · Sacred Atlas</title>
<style>${css}</style>
</head>
<body>
<header><div><a class="brand" href="church-3d.html"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M3 41h42M6 41V25h36v16M4 25h40M9 24v-4a15 14 0 0 1 30 0v4M24 1v5m-3-3h6M12 41V30m24 11V30M18 41v-7a6 6 0 0 1 12 0v7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>Sacred Atlas</a><a class="return" href="church-3d.html#chapel-of-the-angel">Visit the chapel <span>→</span></a></div></header>
<main>
 <div class="intro">
   <div><div class="subtext">Church of the Holy Sepulchre · Jerusalem</div><h1>Inside the Edicule</h1></div>
   <p>Compare the published plans with the 3D reconstruction. Choose a distance or place two points of your own.</p>
 </div>
 <div id="modal" data-page="survey"></div>
 <noscript>This study uses JavaScript to display the drawings and ruler.</noscript>
</main>
<footer>All drawings and measurements work offline. For links to the church, save <a href="church-3d.html">church-3d.html</a> beside this file. Opening the 3D tour uses the internet.</footer>
${packets.join('\n')}
<script>${script}</script>
</body>
</html>
`
fs.mkdirSync(path.dirname(output),{recursive:true})
fs.writeFileSync(output+'.part',html)
fs.renameSync(output+'.part',output)
console.log(output,Buffer.byteLength(html),'bytes',sha(html))
