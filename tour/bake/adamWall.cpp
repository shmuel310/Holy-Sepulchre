// Curved coordinates for the masonry facing the visitor. Parallel ray
// tests in each registered photograph mask the lamp, gate and altar.
#include "projection.h"
#include <array>
constexpr float Y=2.2934f,Z=-.0145f,tau=6.283185307f;
array<Camera,14> view;
struct Layer {
  Colour rgb{};float w=0;
  void add(int j,float x,float y,float z,float a,Colour gain,float lift=0){
    float U,V;Colour q{};
    auto& cam=view[j];
    a*=cam.sample(x,y,z,q,U,V);
    if(a<=0)return;
    q=q*gain;
    if(lift>0)q=q*(1+lift/max(51.f,q.value()));
    rgb=rgb+q*a;w+=a;
  }
  Tone colour()const{
    if(w<=0.f)return {};
    return {rgb*(1.f/w),1.f};
  }
};
template<class F> void plate(string file,int w,int h,F colour){
  W=w;H=h;Map A(w*h);
  int missing=0;
  #pragma omp parallel for reduction(+:missing)
  for(int i=0;i<W*H;i++){
    A[i]=colour((i%W+.5f)/W,1.f-(i/W+.5f)/H);
    if(!A[i].a)missing++;
  }
  cerr<<file<<" merged "<<W*H-missing<<" of "<<W*H<<endl;
  if(missing)for(int n:{2,6,15,33,71,145}){
    auto C=A;blur(C,n);
    for(int i=0;i<W*H;i++)if(A[i].a==0&&C[i].a>.019)A[i]={C[i].rgb*(1.f/C[i].a),1.f};
  }
  vector<Colour> out(W*H);
  for(int i=0;i<W*H;i++)out[i]=A[i].rgb;
  output("assets/"+file+".webp",out);
}
Tone barrel(float u,float v){
  float a=tau*(v-.5f)*.5f,x=-1.685f+u*1.574f,y=Y+1.588f*cos(a),z=Z+1.517f*sin(a);
  Layer result;
  for(int j:{2,10,11,13}){
    if(j==2){result.add(j,x,y,z,4.56f,{1.034f,1.13f,1.31f},29.f);continue;}
    Camera& cam=view[j];
    float f=(-1.802f-cam.c[0])/(x-cam.c[0]);
    float Y1=cam.c[1]+f*(y-cam.c[1]), Z1=cam.c[2]+f*(z-cam.c[2]);
    float t=abs(Z1+(j==13?.089f:.078f));
    float mask=s(Y1<2.96?.138f:Y1<3.491f?.069f:.051f,.077f,t);
    if(j==10)result.add(j,x,y,z,1.2f*mask,{.778f,.812f,.983f},5.f);
    if(j==11)result.add(j,x,y,z,6.4f*mask,{1.f,1.072f,1.378f},14.f);
    if(j==13)result.add(j,x,y,z,3.65f*mask,{.99f,1.086f,1.282f},14.f);
  }
  return result.colour();
}
Tone wall(float u,float v){
  float a=tau*(u-.5f)*.5f,y=v*Y;
  // The lower part is behind the altar. Reuse stone on the same side
  // rather than projecting the altar back onto the wall.
  float open=max(.02f,min(1.f,(abs(a)-.78f)/.6f));
  float low=1.118f-.245f*open;
  float sourceY=max(y,low);
  float delta=low-y;
  float entrance=s(.13f,.55f,delta);
  if(y<low)sourceY+=max(0.f,delta*.945f-.027f*entrance*sin(a*8.2f)-max(0.f,delta-.742f)*1.897f);
  // Hidden behind the altar, continue the plaster from both jambs.
  float old=a;
  if(delta>0){
   a=-1.304f+.702f*(a+tau*.25f)/(tau*.5f)+.037f*sin(9.f*delta+2.972f*a);
   if(abs(old)>1.281f)a=-1.213f-.19f*s(1.281f,.19f,abs(old));
   sourceY+=.019f*sin(3.724f*a);
  }
  float r=1.488f-.069f*clamp((sourceY-1.07f)/1.2f,0.f,1.f);
  float x=.05f+r*cos(a),z=Z+r*sin(a);y=sourceY;
  Layer result;
  float main=s(.974f,.156f,y);
  result.add(0,x,y,z,6.92f,{.929f,.967f,1.066f},12.f);
  result.add(1,x,y,z,1.40f,{.997f,1.018f,1.114f},15.f);
  result.add(2,x,y,z,1.8f*main,{.978f,.99f,1.034f});
  result.add(3,x,y,z,.46f*main,{1.198f,1.17f,1.134f},6.f);
  result.add(13,x,y,z,2.54f,{.961f,.99f,1.063f},17.f);
  auto q=result.colour();
  if(delta>0.f){
    float f=s(.0f,.136f,delta)*s(-1.263f,.36f,a)*s(-1.287f,.36f,-a);
    q.rgb=q.rgb*(1.f-.186f*entrance);
    if(f>.001f){
      float t=.979f+.136f*cos(8.013f*(u-.5f)-delta*1.098f);
      float h=1.372f+.254f*sin((v+.019f*sin(u*19.24f))*9.973f);
      Layer detail;
      detail.add(0,.05f+1.467f*cos(t),h,Z+1.467f*sin(t),3.f,{.922f,.961f,1.f},9.f);
      q.rgb=q.rgb*(1-f*.284f)+detail.colour().rgb*(f*.244f);
    }
  }
  return q;
}
Tone corner(float u,float v){
  int f=u<.5f?-1:1;
  float a=u<.5f?1.f-u*2.f:2.f*u-1.f,x=-1.675f,y=v*2.36f,z=f*(1.512f+.795f*a)+Z;
  Layer result;
  result.add(0,x,y,z,3.9f,{1.32f,1.48f,1.662f},45.f);
  result.add(1,x,y,z,2.065f,{1.247f,1.41f,1.49f},46.f);
  result.add(10,x,y,z,f==1?1.2f:2.95f,{.922f,.976f,1.121f},1.f);
  result.add(11,x,y,z,1.54f,{1.05f,1.072f,1.246f},13.f);
  result.add(12,x,y,z,1.242f,{1.22f,1.142f,1.15f},36.f);
  return result.colour();
}
int main(){
  ifstream file("bake/adam.cameras");
  for(auto& q:view)q.read(file,"assets/");
  plate("adamBarrel",826,2048,barrel);
  plate("adamAshlar",2420,1190,wall);
  plate("adamCorner",936,1396,corner);
}
