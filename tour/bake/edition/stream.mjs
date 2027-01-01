// node bake/edition/stream.mjs /output/church-3d.html
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join,resolve,extname} from 'node:path'
import {readFileSync,readdirSync,openSync,closeSync,writeFileSync,statSync} from 'node:fs'
import {shell,additions,payload} from './shell.mjs'
import {archive} from '../inline.mjs'
import {streamReader} from './streamReader.mjs'

const tour=fileURLToPath(new URL('../../',import.meta.url))
if(!process.argv[2])throw Error('Please provide the destination file.')
const output=resolve(process.argv[2])
const host='https://shmuel310.github.io/Holy-Sepulchre/'
const read=p=>readFileSync(join(tour,'dist',p))
const collect=dir=>readdirSync(join(tour,'dist',dir),{withFileTypes:true}).flatMap(d=>
 d.isDirectory()?collect(dir+'/'+d.name):[dir+'/'+d.name])
const files=collect('data').filter(p=>!p.endsWith('.woff2')).sort()
const fixed=new Set([...additions,...[
 'jerusalem.webp','vertical.webp','postcards.webp','views/courtyard.webp','voice/courtyard.mp3',
 'motion.wasm','light.webp','materials.webp','ridge.webp','sky.webp','plans/carving.wasm',
 'rt/tree.bin','rt/still.bin','rt/worker.bin','rt/processor.bin'
].map(p=>'data/'+p)])
const mime={'.webp':'image/webp','.bin':'application/octet-stream','.wasm':'application/wasm','.mp3':'audio/mpeg','.json':'application/json'}
const local=[],remote=[]
const checks=new Map(readFileSync(join(tour,'../SHA256SUMS'),'utf8').trim().split('\n').map(line=>[line.slice(66),line.slice(0,64)]))
for(const p of files){
 const type=mime[extname(p)]
 if(!type||!/^data\/[\w./-]+$/.test(p)||p.includes('..'))throw Error('Invalid file '+p)
 const data=read(p)
 const hash=createHash('sha256').update(data).digest()
 if(hash.toString('hex')!==checks.get('tour/dist/'+p))throw Error('Review the distribution checksums for '+p)
 if(fixed.has(p))local.push([[p],type])
 else remote.push([p,data.length,hash.toString('base64')])
}
if(fixed.size!==local.length||files.length!==new Set(files).size)throw Error('Check local assets')
const styles=`<meta name="referrer" content="no-referrer">
<style>
#loading{white-space:nowrap}
#stream-warning:not([hidden]){position:fixed;z-index:200;inset:auto auto var(--edge) 50%;transform:translateX(-50%);width:min(94vw,410px);padding:15px 19px;border:1px solid #fff2;border-radius:16px;color:var(--ivory);background:#191b1c;box-shadow:0 4px 28px #0006}
#stream-warning p{margin:0 0 10px;line-height:1.45}
#stream-warning button{min-height:40px;padding:0 14px;border-radius:24px}
#stream-warning [data-retry]{background:var(--gold);color:#1e1b19}
</style>`
const notice=`<aside role="alert" hidden id="stream-warning"><p></p><button data-retry>Retry</button><button data-hide>Dismiss</button></aside>\n`
const {head,script,foot}=shell(read)
const inner='('+archive.toString()+')('+JSON.stringify(local)+')'
const reader='('+streamReader.toString()+')('+inner+','+JSON.stringify(remote)+','+JSON.stringify(host)+')'
if(/<\/script/i.test(reader))throw Error('Invalid script')
const fd=openSync(output,'w')
const write=s=>writeFileSync(fd,s)
try{
 write(head.replace('</head>',()=>styles+'\n</head>'))
 write(notice)
 write('<script>window.book='+reader+';document.currentScript.remove()</script>\n')
 local.forEach(([[p]],i)=>payload(write,i,read(p)))
 write(script)
 write(foot)
}finally{closeSync(fd)}
console.log(output,statSync(output).size,'bytes ·',local.length,'embedded ·',remote.length,'on demand')
