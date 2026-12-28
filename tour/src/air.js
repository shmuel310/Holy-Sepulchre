import * as T from 'three'
// Distant photographic environment. Cylindrical direction relative to
// model north. The rendered mesh supplants the nearby scene in the photos.
// Source images, alignment and use terms are in the credits and bake files.
// Distance colour shared by the sky dome and the outlying buildings.
export const horizon=`
uniform sampler2D ridge;
vec3 horizonColor(vec3 d){
 float west=pow(max(dot(d,normalize(vec3(-.86,.23,.39))),0.),3.);
 return mix(vec3(.814,.839,.866),vec3(1.,.876,.719),min(1.,.219+west));
}
vec3 rooftop(vec3 dir){
 vec3 haze=horizonColor(dir);
 float y=dir.y/max(.07,length(dir.xz));
 // Parallax of the far ridge as the observer descends to the parvis.
 y+=clamp((cameraPosition.y-37.)*.00241,-.077,.616);
 float elevation=(y+.047)*1.123;
 float q=smoothstep(-.344,-.235,elevation)*(1.-smoothstep(.117,.192,elevation));
 if(q<.001)return haze;
 float u=.5+atan(dir.x,-dir.z)*.15915494;
 vec3 s=textureLod(ridge,vec2(u,clamp((.345+elevation)/.551,.005,.995)),.001).rgb;
 float Y=dot(s,vec3(.28,.61,.11));
 s=mix(vec3(Y),s,.908)*vec3(1.062,1.016,.957);
 s+=vec3(.026,.016,.013);
 float weight=(.362+.251*(1.-smoothstep(-.194,.056,elevation)))*q;
 return mix(haze,s,weight);
}
// Close buildings retain the colour of unbroken stone, with only a
// little sky light. In the distance the skyline masks the mesh boundary.
float distanceMist(float r,float hz){
 return clamp(.048+.427*smoothstep(37.,213.,r)+.056*hz+smoothstep(222.,352.,r)*.579,0.,1.);
}
vec3 farField(vec3 col,vec3 dir,float r,float hz,float landmark){
 float far=smoothstep(174.,324.,r);
 vec3 haze=horizonColor(dir);
 float tint=distanceMist(r,hz);
 if(landmark>1.5){
   tint=mix(.473,.611,hz);
   far=.253;
 }
 return mix(col,mix(haze,rooftop(dir),far),tint);
}`
export const air=`
float inscatter(vec3 d,float lengthD){
 // Optical depth inside the column of light below the oculus, with a
 // falloff near the floor. d runs from the camera to the visible surface.
 vec2 dir=vec2(.118,-.068);
 vec2 a=cameraPosition.xz-(34.68-cameraPosition.y)*dir;
 vec2 r=d.xz+dir*d.y;
 float k=dot(r,r)+.011;
 float t=clamp(-dot(a,r)/k,0.,lengthD);
 float y=cameraPosition.y+d.y*t;
 float w=1.47+(.016*abs(34.-y));
 float l=length(a+r*t);
 float cut=clamp((lengthD-t)*sqrt(k)/w,0.,1.);
 float f=smoothstep(.1,9.,y);
 float scatter=.118/(.53+sqrt(k))*f;
 float shaft=(1.-smoothstep(.48,1.42,l/w))*.52+.3*exp(-.36*l*l/(w*w));
 return scatter*shaft*(.28+.72*cut);
}`
export function createSky(scene,panorama,ridge){
 const geometry=new T.SphereGeometry(410,48,24)
 const material=new T.ShaderMaterial({vertexShader:`
  varying vec3 v;
  void main(){
    v=position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=vec4(p.xy,p.w*.999995,p.w);
  }`,fragmentShader:`
  varying vec3 v;
  uniform sampler2D panorama;
  ${horizon}
  void main(){
   vec3 q=normalize(v);
   float ht=asin(clamp(q.y,-1.,1.))+.412*pow(1.-max(0.,q.y),1.61);
   vec2 uv=vec2(.715-atan(q.x,q.z)*.159155,.5+ht*.31831);
   vec3 c=textureLod(panorama,uv,0.).rgb;
   c=mix(c,vec3(c.r*1.09,c.g*1.078,c.b*1.066),.64);
   c+=vec3(.08,.069,.022)*clamp(-q.x*.5+.12,0.,1.);
   c*=vec3(.947,1.03,1.084);
   c=mix(c,mix(vec3(.713,.823,.901),vec3(.296,.497,.762),sqrt(max(.0,q.y))),.389);
   vec3 blend=mix(rooftop(q),c,smoothstep(-.021,.107,q.y));
   gl_FragColor=vec4(blend,1.);
  }`,uniforms:{panorama:{value:panorama},ridge:{value:ridge}},depthWrite:false,side:T.BackSide})
 const sky=new T.Mesh(geometry,material)
 sky.renderOrder=30000;sky.frustumCulled=false;scene.add(sky)
 return sky
}
export function createGlows(scene,glows){
 const geo=new T.BufferGeometry(),p=[],c=[],s=[],u=[],idx=[]
 for(let [,x,y,z,r,R,G,B,a] of glows){
  let j=p.length/3
  for(let [du,dv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   p.push(x,y,z);c.push(R,G,B,a);s.push(r);u.push(du,dv)
  }
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('lampColor',new T.Float32BufferAttribute(c,4))
 geo.setAttribute('radius',new T.Float32BufferAttribute(s,1))
 geo.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 geo.setIndex(idx)
 const mat=new T.ShaderMaterial({vertexShader:`
 attribute float radius;attribute vec4 lampColor;
 varying vec2 U;varying vec4 L;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   p.xyz-=normalize(p.xyz)*min(.155,radius*.466);
   p.xy+=uv*radius*1.319;
   gl_Position=projectionMatrix*p; U=uv;L=lampColor;
 }`,fragmentShader:`
 varying vec2 U;varying vec4 L;
 void main(){
   float r=dot(U,U);
   float a=exp(-76.*r)*.71 + exp(-9.4*r)*.34 + exp(-3.*r)*.104;
   gl_FragColor=vec4(L.rgb,L.a*a*(1.-smoothstep(.75,1.,r)));
 }`,blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false})
 const halo=new T.Mesh(geo,mat)
 halo.renderOrder=30001;halo.frustumCulled=false;scene.add(halo)
 return halo
}
