import {western} from './western.mjs'
import {ethiopian} from './ethiopian.mjs'
import {city} from './city.mjs'
import {junctions} from './junctions.mjs'
import './materials.mjs'
import {writeRaw,withSeed} from './geom.mjs'
import {exterior} from './exterior.mjs'
import {rotunda} from './rotunda.mjs'
import {east} from './east.mjs'
import {lower} from "./lower.mjs"
import {north} from "./north.mjs"
import {choir} from "./choir.mjs"
import {south} from "./south.mjs"
import {court} from "./court.mjs"
import {edicule} from "./edicule.mjs"
// Stable weathering with independent random streams for each part.
;[exterior,rotunda,east,lower,north,choir,south,court,edicule,junctions,city,ethiopian,western].forEach((fn,i)=>withSeed(361+i*19387,fn))
writeRaw('bake/scene',process.argv.includes('--verify') ? (await import('../bake/repeat-model.mjs')).verifier() : undefined)
