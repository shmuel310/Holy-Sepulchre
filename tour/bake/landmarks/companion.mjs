// node bake/landmarks/companion.mjs images.bin measurements.html
import fs from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {sight} from '../edition/shell.mjs'
import {openArchive} from '../../src/landmarkView.js'
const root=dirname(fileURLToPath(import.meta.url))
const tour=resolve(root,'../..')
const file=process.argv[2],out=process.argv[3]
if(!file||!out)throw Error('Supply a picture archive and the output file')
const data=fs.readFileSync(file)
const installed=resolve(file)===join(tour,'dist/data/landmarks.bin')
const manifest=JSON.parse(fs.readFileSync(installed?join(root,'images.json'):file+'.json','utf8'))
const sha=b=>createHash('sha256').update(b).digest('hex')
if(sha(data)!==manifest.sha)throw Error('Review the picture catalogue')
const full=manifest.size==='original'
const map=openArchive(data)
for(const [id,pair]of map)for(const [i,image] of pair.entries()){
 const hash=sha(Buffer.from(await image.arrayBuffer()))
 if(hash!==manifest.reports[id].output[i]||full&&i===0&&hash!==manifest.reports[id].source)throw Error(id)
}
const grids=JSON.parse(fs.readFileSync(join(root,'surfaces.json'),'utf8'))
const surfaceTags=sight.map(path=>{
 const buf=fs.readFileSync(join(tour,'dist',path))
 const key=path.split('/').at(-1).slice(0,-4)
 if(sha(buf)!==grids[key].sha)throw Error('Unverified projection '+key)
 return '<script type="application/octet-stream" id="surface-'+key+'">'+buf.toString('base64')+'</script>'
}).join('\n')
const code=await build({entryPoints:[join(root,'companion.js')],bundle:true,minify:true,write:false,target:'es2020',format:'iife'})
const css=fs.readFileSync(join(tour,'src/landmarks.css'),'utf8')
const font=id=>'data:font/woff2;base64,'+fs.readFileSync(join(tour,'dist/data',id+'.woff2')).toString('base64')
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Measured in photographs · Church of the Holy Sepulchre</title>
<style>
@font-face{font-family:Atlas;src:url('${font('display')}') format('woff2');font-display:swap}
@font-face{font-family:Sans;src:url('${font('sans')}') format('woff2');font-weight:100 1000;font-display:swap}
:root{--font:Sans,Arial,sans-serif;--serif:Atlas,Georgia,serif;--panel-pad:clamp(16px,2.55vw,34px)}
*{box-sizing:border-box}
body,p,h1,h3{margin:0}
body{font:400 14px/1.5 var(--font);color:#332c21;background:#faf7ef}
button,a{color:inherit;font:inherit;cursor:pointer;text-decoration:none;touch-action:manipulation}
button{display:inline-flex;align-items:center;justify-content:center;background:none;border:0;padding:0;gap:8px}
button:disabled{opacity:.36;cursor:default}
h1,h3{font:400 1em/1.05 var(--serif)}
[hidden]{display:none!important}
.ico{width:20px;height:20px;display:block;flex:none}
:focus-visible{outline:2px solid #975c14;outline-offset:2px}
.mast,.page{max-width:1276px;padding-inline:clamp(14px,4vw,46px);margin:auto}
.mast,.brand,.return a{display:flex;align-items:center}
.mast{color:#fff9ef;justify-content:space-between;gap:8px;padding-block:14px}
header.top{background:#29261f}
.top :focus-visible{outline-color:#f7d99e}
.brand{gap:11px;font:400 23px/1.2 var(--serif)}
.logo .ico{width:30px;height:30px;color:#f4dfb1;stroke-width:1.4}
.return a{border-radius:30px;border:1px solid #ffffff4f;gap:9px;font-size:13px;padding:8px 16px;font-weight:530}
.return .ico{width:17px;height:17px}
.return a:hover{background:#fff2}
.intro{margin-top:clamp(21px,3.5vh,43px);display:flex;align-items:flex-end;justify-content:space-between;gap:12px 36px}
.intro p{font-size:11px;font-weight:630;color:#845728;text-transform:uppercase;letter-spacing:.139em;line-height:1.4;margin-bottom:9px}
.intro h1{font-size:clamp(35px,4vw,53px);letter-spacing:-.24px;line-height:1.02}
.intro .explain{max-width:390px;font-size:14px;line-height:1.55;color:#615444}
main{margin-top:23px}
footer{display:flex;flex-wrap:wrap;gap:7px 22px;justify-content:space-between;padding:9px 0 30px;color:#6f614d;font-size:12px}
footer a{text-decoration:underline}
${css}
.page .lm-field{height:clamp(296px,min(42vw,calc(100dvh - 386px)),560px)}
.page .lm-picking .lm-field{height:clamp(264px,min(42vw,calc(100dvh - 418px)),528px)}
.page .lm-left{top:16px}
@media(max-width:805px){
 .intro{display:block}
 .intro .explain{margin-top:13px;max-width:630px;font-size:13px}
 .page .lm-field,.page .lm-picking .lm-field{height:clamp(230px,62vw,422px)}
 .brand{font-size:20px;gap:8px}
 .logo .ico{height:26px;width:26px}
 .return a{font-size:12px;padding:7px 13px}
 .intro h1{font-size:clamp(31px,7.7vw,37px)}
 .intro p{font-size:10px}
 main{margin-top:15px}
 .page .lm-left{top:0}
}
@media(max-height:594px) and (orientation:landscape){
 .intro h1{font-size:30px}
 .intro .explain{display:none}
 .page .lm-field,.page .lm-picking .lm-field{height:clamp(171px,44vh,278px)}
 .page .lm-left{top:5px}
}
</style>
</head>
<body${full?' data-original':''}>
<header class="top"><div class="mast">
<div class="brand"><span class="logo" aria-hidden="true"></span>Sacred Atlas</div>
<div class="return"><a href="church-3d.html">Explore in 3D</a></div>
</div></header>
<div class="page">
<div class="intro">
 <div><p>Church of the Holy Sepulchre · Jerusalem</p><h1>Measured in photographs</h1></div>
 <div class="explain">Drag to compare a photograph with the model. Choose two landmarks or use the surface ruler to measure the model from this view.</div>
</div>
<main></main>
<footer>Keep church-3d.html and coverage-map.html in the same folder to open linked views. Photo sources open online.<a href="coverage-map.html">Evidence atlas</a></footer>
</div>
${surfaceTags}
<script type="application/octet-stream" id="images">${data.toString('base64')}</script>
<script>${code.outputFiles[0].text.replaceAll(/<\/script/ig,'<\\/script')}</script>
</body>
</html>\n`
fs.writeFileSync(out+'.part',html,{flag:'wx'})
fs.renameSync(out+'.part',out)
console.log(out,Buffer.byteLength(html),'bytes',sha(html))
