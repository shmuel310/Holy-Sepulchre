// Run in the project root after npm run build.
// Input images and camera records are checked against the final render log.
import {build} from 'esbuild'
import {readFileSync as get,writeFileSync as put,renameSync as rename} from 'node:fs'
import {createHash} from 'node:crypto'
const read=k=>get(k,'utf8')
const parse=k=>JSON.parse(read(k))
const draft=process.argv.includes('--draft')
const output=process.argv.slice(2).find(x=>x.endsWith('.html'))||'threert.html'
if(draft&&!output.includes('.test.'))throw Error('Give test output a .test.html extension')
const list=parse('src/proofs.json')
const rows=draft?null:parse('rt/rendered-views.json')
const sha=b=>createHash('sha256').update(b).digest('hex')
const file=(b,mime)=>'data:'+mime+';base64,'+b.toString('base64')
const data={
 footprint:file(get('dist/data/quarter.json'),'application/json'),
 licenses:Object.entries(parse('src/licenses.json')).map(([name,v])=>name+'\n\n'+v).join('\n\n')+'\n\n'+parse('dist/data/rt/notices.json').text
}
if(!draft&&rows.length!==list.length)throw Error('Missing render log')
for(const [i,[id,mood,title,note,frame]]of list.entries()){
 if(!draft){
   const row=rows[i]
   if(row.id!==id||row.settings.count!==32||row.render.frames!==32||row.camera.mood!==mood)throw Error('Wrong render '+id)
   for(const key of ['eye','quat','aspect','fov','ev','near','context','cut','crossCut','onlyShrine','walk']){
     if(JSON.stringify(row.camera[key])!==JSON.stringify(frame[key]))throw Error('Mismatched camera '+id+' / '+key)
   }
 }
 for(const k of ['tour','rt','thumb']){
   const key=id+'-'+k,name=key+'.webp'
   const b=get('dist/data/rt/views/'+name)
   if(!draft&&sha(b)!==rows[i].assets[name])throw Error('Unverified image '+name)
   data[key]=file(b,'image/webp')
 }
}
const src=await build({bundle:true,write:false,format:'iife',platform:'browser',target:'es2022',minify:true,entryPoints:['src/plateBook.js']})
const js=src.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
const css=read('dist/tour.css').replaceAll(/data\/(display|sans)\.woff2/g,s=>file(get('dist/'+s),'font/woff2'))+'\n'+read('dist/pages.css')+'\n'+read('src/plateBook.css')
if(!css.includes('.proof-frame')||/url\(['"]?(?!data:|['"])/.test(css)||css.includes('</style>'))throw Error('Check offline styles')
const art=JSON.stringify(data).replaceAll('<','\\u003c')
const html=`<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#29221b">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>ThreeRT · Church of the Holy Sepulchre</title>
<style>${css}</style></head>
<body class="ready">
<main id="modal" data-page="proofs">
 <div class="sheet">
  <div class="modal-bar">
   <div class="bar-text">
    <div class="eyebrow">Church of the Holy Sepulchre</div>
    <h1>ThreeRT comparisons${draft?' · Test':''}</h1>
   </div>
   <div class="tools"><span id="tally"></span><button id="help" aria-label="How to compare views" title="How to compare views">?</button><button data-go="credits">Credits</button></div>
  </div>
  <noscript>Enable JavaScript to load the comparison viewer. The images are inside this file.</noscript>
 </div>
</main>
<dialog id="sources" aria-labelledby="source-title">
 <div><h2 id="source-title">Credits and licences</h2><button class="close" autofocus>Close</button></div>
 <article class="legal-list"></article>
</dialog>
<script type="application/json" id="art">${art}</script>
<script>${js}</script></body></html>\n`
put(output+'.tmp',html)
rename(output+'.tmp',output)
console.log('Standalone comparisons',list.length,Buffer.byteLength(html),sha(html))
