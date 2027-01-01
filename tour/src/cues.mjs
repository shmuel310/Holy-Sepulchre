// Start times in seconds, set against the edited narration.
import {doorNote} from './timber.mjs'
import {passageStops} from './passageGuide.mjs'
import {vartanStops} from './vartanGuide.mjs'
import {narrated,stops} from './stops.mjs'
import {descentReadings} from './stops.mjs'
import {arcadeReadings} from './ringGuide.mjs'
import {inside,insideGuide} from './insideGuide.mjs'
import {northGuide} from './northGuide.mjs'
const times=[
 [0,2.72,5.94,10.08],
 [0,3.04,9,13.43],
 [0,3.49,6.9,10.09],
 [0,4.22,8.55],
 [0,3.19,8.37,11.55],
 [0,4.46,7.35],
 [0,3.86,9.01],
 [0,4.34,8.6],
 [0,5.99,9.92],
 [0,3.12,7.81,12.997],
 [0,5.65,11.09],
 [0,4.09,8.03,15.3],
 [0,4.48,8.48],
 [0,4.25,6.39,9.2],
 [0,2.72,8.53],
 [0,5.56,8.58],
 [0,6.18,9.56],
 [0,4.32,10.13,14.26],
 [0,3.74,10.98,13.34]
]
export const cues=Object.fromEntries([...narrated,...inside.filter(s=>s.reading),...arcadeReadings,...descentReadings,doorNote,...vartanStops,...passageStops,...stops.filter(s=>s.flight||s.western||s.fieldGuide)].map((s,i)=>{
 const starts=s.times||insideGuide[s.id]?.times||northGuide[s.id]?.times||times[i]
 const lines=s.lines||insideGuide[s.id]?.lines||(s.speech||s.text).split(/(?<=\.) /)
 if(lines.length!==starts?.length)throw Error('Check the captions for '+s.id)
 return [s.id,starts.map((time,j)=>({time,line:lines[j]}))]
}))
