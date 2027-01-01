// Fine surfaces is opt-in for this tab. The lower memory tiers, quick
// previews and experimental upstream renderer keep their original settings.
export function canRefine(preset){
 return !!preset&&['fine','studio','detail','print'].includes(preset.key)&&preset.level.budget>=280000
}
export function automaticLevel(level,settings){
 // Use it for the full view only when the adapter already supports 400k
 // triangles. Keep the normal fast path on lower memory tiers.
 const fine=!!settings.fineSurfaces&&level.budget>=400000
 return renderingLevel({key:'detail',level},fine,!!settings.reflected)
}
export function renderingLevel(preset,fine,reflected){
 const level={...preset.level,reflected}
 if(!canRefine(preset)||!fine)return level
 level.architecture=true
 level.budget=Math.max(400000,level.budget)
 level.extra=Math.max(320000,level.extra)
 level.packets=Math.max(2,level.packets)
 if(level.mode==='cpu'){
   level.strips=true
   level.tilePixels??=1250000
 }
 return level
}
