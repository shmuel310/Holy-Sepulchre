// The additional HTML studies sit beside the hosted tour. A downloaded
// single-file tour (even one served over HTTP) has no such siblings.
export const atlasHere=()=>!window.book&&!window.LOCAL&&/^https?:$/.test(location.protocol)
export function drumDetail(bay,estimate=true){
 return 'drum.html#bay='+bay+(estimate?'':'&profile=original')+'&split=0.5'
}
