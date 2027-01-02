// A sharp fold can swing the smooth normal behind one of its adjacent
// triangles. Split only those faces so that each gets a front-facing
// set of normals. Keep the winding, material, paint and every position.
export function hardEdges(vertices,tri){
 let length=vertices.length
 let extra=[]
 const {hypot}=Math
 for(let j=0;j<tri.length;j+=3){
   const a=tri[j]*12,b=tri[j+1]*12,c=tri[j+2]*12
   const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2]
   const u=vertices[c]-vertices[a],v=vertices[c+1]-vertices[a+1],w=vertices[c+2]-vertices[a+2]
   const r=y*w-z*v,s=z*u-x*w,t=x*v-y*u
   const mag=hypot(r,s,t)
   if(mag<=3e-13)throw Error('Zero original face')
   const dot=k=>r*vertices[k+3]+s*vertices[k+4]+t*vertices[k+5]
   if(dot(a)+dot(b)+dot(c)>mag*.41)continue
   for(let k=0;k<3;k++){
      const i=tri[j+k]*12
      tri[j+k]=(length+extra.length)/12
      for(let n=0;n<12;n++)extra.push(n===3?r/mag:n===4?s/mag:n===5?t/mag:vertices[i+n])
   }
 }
 const out=new Float32Array(length+extra.length)
 out.set(vertices)
 out.set(extra,length)
 return out
}
