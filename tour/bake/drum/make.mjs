import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const [project,out]=process.argv.slice(2)
const load=file=>import(pathToFileURL(path.resolve(project,'model',file)).href)
await load('materials.mjs')
const {writeRaw}=await load('geom.mjs')
const {makeInnerDrum}=await load('observedDrum.mjs')
assert.ok(out)
fs.mkdirSync(out,{recursive:true})
makeInnerDrum()
writeRaw(path.join(out,'drum'))
