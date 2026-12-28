// Small contact sheet for tour covers, nearby links and itinerary lists.
// Build after generating views, with every viewpoint in permanent order.
import {existsSync,mkdirSync,renameSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {stops,previewLayout as l} from '../src/stops.mjs'
const root=resolve(process.argv[2]||'assets'),file=join(root,'postcards.webp')
const views=stops.map(s=>join(root,'views',s.id+'.webp'))
for(const name of views)if(!existsSync(name))throw Error('Missing '+name)
const opts=['-background','#5d5146','-geometry',l.width+'x'+l.height+'!+0+0','-tile',l.columns+'x'+l.rows,'-strip','-quality','82','-define','webp:method=5']
const sheet=execFileSync('magick',['montage',...views,...opts,'webp:-'],{maxBuffer:16*1024*1024,env:{...process.env,MAGICK_THREAD_LIMIT:'1'}})
if(sheet.toString('ascii',8,12)!=='WEBP')throw Error('Failed to build contact sheet')
const dims=execFileSync('magick',['identify','-format','%wx%h','webp:-'],{input:sheet}).toString()
if(dims!==l.columns*l.width+'x'+l.rows*l.height)throw Error('Unexpected size '+dims)
mkdirSync(root,{recursive:true})
writeFileSync(file+'.part',sheet)
renameSync(file+'.part',file)
console.log(stops.length,'views in',dims,'contact sheet',Math.ceil(sheet.length/1024),'KiB')
