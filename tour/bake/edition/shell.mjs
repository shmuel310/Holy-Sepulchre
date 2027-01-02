// Normal exports and the local updater must produce the same bytes.
import {archive} from '../inline.mjs'
import {groups,study} from '../../src/landmarkData.mjs'
import {keys as doorways} from '../../src/doorway/records.mjs'
import {surfacePath} from '../../src/landmarkSurface.mjs'
// All three packers must agree on the type of each file. In particular,
// a thumbnail strip needs a decodable WebP blob in the offline reader.
export const types={'.bin':'application/octet-stream','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json','.woff2':'font/woff2','.wasm':'application/wasm'}
export const sight=groups.flatMap(k=>study(k).views.map((_,view)=>surfacePath({k,view})))
const eastFiles=['reader','high','low','fac161','fac46','fac43','fac31','fac109','fac50','fac163'].map(id=>'data/elevation/'+id+'.bin')
 .concat('data/elevation/views.webp','atlas/b_eastface0.bin','atlas/b_eastface1.bin')
const metalFiles=['metal-reader.bin','metalwork.webp'].map(id=>'data/elevation/'+id)
const portalFiles=['reader','ties','details','front165','front91','front191','gate27','front58'].map(id=>'data/portals/'+id+'.bin')
 .concat('data/portals/views.webp',...[0,1,2,3,4].map(i=>'atlas/b_portico'+i+'.bin'))
const doorFiles=['detail',...doorways].map(id=>'data/doorway/'+id+'.bin').concat('data/doorway/views.webp')
export const additions=['data/rt/indirect.bin','data/rt/reflected.bin','data/inner-drum.bin','data/rt/print.bin','data/rt/studio.bin','data/landmarks.bin',...sight,'data/rt/architecture.bin','data/rt/lamplight.bin','data/elevation/mounted.bin','data/elevation/relief.webp','data/slices.bin',...metalFiles,...eastFiles,...doorFiles,'data/helena-reader.bin',...portalFiles]
export function shell(read){
 const text=p=>read(p).toString('utf8')
 const font=p=>'data:font/woff2;base64,'+read(p).toString('base64')
 const css=[text('tour.css'),text('pages.css')].join('\n').replaceAll(/url\('(.+?\.woff2)'\)/g,(_,url)=>'url("'+font(url)+'")')
 const script='<script>'+text('viewer.js').replaceAll(/<\/script/gi,'<\\/script')+'</script>\n'
 const parts=text('index.html')
   .replace(/<script data-arrival>[\s\S]*?<\/script>\s*/,'')
   .replace(/<link rel="preload" as="image"[^>]+>\s*/g,'')
   .replace(/<link rel="stylesheet" href="tour.css">[\s\S]*?<link rel="stylesheet" href="pages.css">/,()=>'<style>'+css+'</style>')
   .split('<script src="viewer.js"></script>')
 if(parts.length!==2)throw Error('Missing document marker')
 return {head:parts[0],script,foot:parts[1]}
}
export function directory(index){
 return '<script>window.book=('+archive.toString()+')('+JSON.stringify(index)+');document.currentScript.remove()</script>\n'
}
export function payload(write,n,buf){
 const block=3*192*1024
 for(let i=0;i<buf.length;i+=block){
   const end=i+block>=buf.length
   write('<script type="application/octet-stream">'+buf.toString('base64',i,i+block)+'</script><script>book.add('+n+(end?'':',false')+')</script>\n')
 }
}
