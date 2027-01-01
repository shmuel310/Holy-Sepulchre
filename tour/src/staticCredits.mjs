// The phone edition, model export and illustrated guide reuse the full
// register. Keep the source text and only expose locally supported actions.
export function staticCredits(html, actions={}){
 return html.replace(/<button\b([^>]*)>[\s\S]*?<\/button>/g,(_,attrs)=>{
   const action=/\bdata-go="([^"]+)"/.exec(attrs)?.[1]
   return Object.hasOwn(actions,action)?actions[action]:''
 })
}
