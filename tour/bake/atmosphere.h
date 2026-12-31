// Software counterpart of the WebGL sky, translated into screen space.
// One pass shades empty pixels and blends rendered surroundings to the
// distant skyline. There is no extra frame buffer. Texture rows point up.
// Coordinate axes = eye, tangent x, tangent y, principal ray, focal length.
struct SkyRGB{
 float r,g,b;
 SkyRGB operator+(SkyRGB a)const{return {r+a.r,g+a.g,b+a.b};}
 SkyRGB operator*(float k)const{return {r*k,g*k,b*k};}
 SkyRGB mix(SkyRGB a,float t)const{return *this*(1-t)+a*t;}
 U rgba()const{return byte(r)|(byte(g)<<8)|(byte(b)<<16)|0xff000000u;}
};
inline SkyRGB rgb(U c){return {float(c&255),float((c>>8)&255),float((c>>16)&255)};}
// Approximate atan2 in revolutions by reducing to the first octant.
inline float turns(float y,float x){
 float a=__builtin_fabsf(y),b=__builtin_fabsf(x);
 float t=min(a,b)*ifast(max(a,b)),u=t*t;
 float angle=t*(.159118f-u*(.05227f-u*(.02863f-u*(.01356f-.003106f*u))));
 if(a>b)angle=.25f-angle;
 if(x<0)angle=.5f-angle;
 return y<0?-angle:angle;
}
static inline SkyRGB horizon(float x,float y,float z){
 float v=sat((-.86f*x+.23f*y+.39f*z)*1.029f);
 float w=min(1.f,.219f+v*v*v);
 return {207.57f+47.43f*w,213.94f+9.43f*w,220.83f-37.49f*w};
}
inline SkyRGB tintAir(SkyRGB q,float x,float y,float z){
 if(!mood)return q;
 const float low=1.f-smooth((y+.046f)*1.769f);
 const float t=1.f-sat(-.871f*x+.297f*y+.392f*z);
 if(mood==1){
  const float sun=1.f/(1.f+t*19.f),a=1.f/(1.f+t*368.f);
  return {q.r*(.884f+.212f*low)+32.f*sun+108.f*a,q.g*(.796f-.042f*low)+19.f*sun+85.f*a,q.b*(.923f-.325f*low)+13.f*sun+51.f*a};
 }
 return {q.r*(.112f+.148f*low),q.g*(.166f+.134f*low),q.b*(.304f+.134f*low)};
}
static inline SkyRGB domeLight(U *sky,U *ridge,float x,float y,float z,float offset,float far,bool empty){
 SkyRGB air=horizon(x,y,z);
 if(!empty&&far<.0001f)return tintAir(air,x,y,z);
 if(y<-.729f)return tintAir(air,x,y,z);
 float hz=root(sq(x)+sq(z));
 float elevation=(y/max(.07f,hz)+offset)*1.123f;
 float u=turns(x,-z)+.5f;
 if(elevation>-.344f&&elevation<.192f){
   float weight=smooth((elevation+.344f)/.109f)*(1.f-smooth((elevation-.117f)/.075f));
   int i=int(u*4096)&4095,j=int(min(359.f,max(0.f,(.345f+elevation)*(360.f/.551f))));
   SkyRGB q=rgb(ridge[(j<<12)+i]);
   float L=q.r*.28f+q.g*.61f+q.b*.11f;
   q=q.mix({L,L,L},.092f);
   q={q.r*1.062f+6.63f,q.g*1.016f+4.08f,q.b*.957f+3.315f};
   air=air.mix(q,far*weight*(.362f+.251f*(1-smooth((elevation+.194f)*4.f))));
 }
 if(empty&&y>-.021f){
   float k=sat(-x*.5f+.12f),h=sat(y);
   float rise=turns(y,hz),f=1.f-h;
   float v=256.f+1024.f*rise+67.14f*f*(.39f*f+.61f*root(f));
   int i=int((.715f+u)*1024.f)&1023,j=int(min(511.f,v));
   SkyRGB q=rgb(sky[(j<<10)+i]);
   q={q.r*1.002f+19.32f*k,q.g*1.0814f+18.123f*k,q.b*1.1298f+6.082f*k};
   float t=root(h);
   q=q.mix({181.815f-106.335f*t,209.865f-83.13f*t,229.755f-35.445f*t},.389f);
   air=air.mix(q,smooth((y+.021f)/.128f));
 }
 return tintAir(air,x,y,z);
}
extern "C" void airPass(U *sky,U *ridge){
 const float offset=min(.616f,max(-.077f,(axis[1]-37.f)*.00241f))+.047f;
 float sx=2.f/W,sy=2.f/H;
 for(int j=0,i=0;j<H;j++){
  float v=1.f-(j+.5f)*sy,x=axis[9]+axis[6]*v,y=axis[10]+axis[7]*v,z=axis[11]+axis[8]*v;
  for(int k=0;k<W;k++,i++){
    U col=screen[i];
    if((col>>24)==255)continue;
    float u=(k+.5f)*sx-1;
    float a=x+axis[3]*u,b=y+axis[4]*u,c=z+axis[5]*u;
    float length=root(sq(a)+sq(b)+sq(c)),inv=ifast(length);
    if(!col){screen[i]=domeLight(sky,ridge,a*inv,b*inv,c*inv,offset,1,true).rgba();continue;}
    float distance=ifast(depth[i]);
    float range=root(sq(axis[0]-11+a*distance)+sq(axis[2]-7+c*distance));
    float reach=smooth((range-28.f)/123.f),hz=smooth((distance*length-57.f)/154.f);
    float fog=sat(.048f+.427f*smooth((range-37.f)/176.f)+.056f*hz+.579f*smooth((range-222.f)/130.f));
    float far=smooth((range-174.f)/150.f);
    if((col>>24)==192){fog=.473f+.138f*hz;far=.253f;}
    auto bg=domeLight(sky,ridge,a*inv,b*inv,c*inv,offset,far,false);
    auto q=rgb(col);float l=.299f*q.r+.587f*q.g+.114f*q.b;
    q=q.mix({l,l,l},.061f+reach*.11f);
    screen[i]=q.mix(bg,fog).rgba();
  }
 }
}
inline float glow(float x){float q=1.f/(1.f+.125f*x);return sq(sq(sq(q)));}
extern "C" void lamps(float *p,int count){
 if(cut<100.f||walk<.05f)return;
 for(int k=0;k<count;k++,p+=8){
  auto q=[&p](int i){return p[0]*matrix[i]+p[1]*matrix[i+4]+p[2]*matrix[i+8]+matrix[i+12];};
  float w=q(3);
  if(w<near||w>38.f)continue;
  float x=(q(0)/w+1)*W*.5f-.5f,y=(1.f-q(1)/w)*H*.5f-.5f;
  bool exterior=mood==2&&p[2]>26.4f&&p[2]<26.5f&&p[0]>15.8f&&p[0]<15.9f;
  float r=p[3]*axis[12]*H*.66f/w;
  if(exterior)r*=2.55f;
  if(r<.68f||x+r<0||x-r>=W||y+r<0||y-r>=H)continue;
  float t=ifast(w-min(.155f,p[3]*.466f)),scale=ifast(r);
  int right=min(W,ceilInt(x+r)),bottom=min(H,ceilInt(y+r));
  SkyRGB color={p[4]*255,p[5]*255,p[6]*255};
  int left=max(0,ceilInt(x-r));
  for(int j=max(0,ceilInt(y-r));j<bottom;j++)for(int i=left;i<right;i++){
    int l=j*W+i;
    if(t<depth[l]||!screen[l])continue;
    float dist=(sq(i-x)+sq(j-y))*scale*scale;
    if(dist>1.f)continue;
    float spot=.71f*glow(76.f*dist)+.34f*glow(9.4f*dist)+.104f*glow(3.f*dist);
    screen[l]=(rgb(screen[l])+color*(p[7]*spot*(exterior?4.24f:1.f))).rgba();
  }
 }
}
