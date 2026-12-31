// Orthorectification of two near-vertical paintings in the chapel.
// Their decorative frames, horizontal bands and the small text at the
// bottom are kept. Exclude the near wires and the hanging lamps.
#include "projection.h"
#include <array>
using Views=array<Camera,6>;
constexpr float width=5.28f,base=2.393f,height=4.722f;
struct Rectified{
 int j;
 vector<Colour> image;
 vector<float> weight;
 Rectified(int j):j(j),image(W*H),weight(W*H){}
 void read(const Camera&cam){
   bool south=j<2;
   #pragma omp parallel for
   for(int v=0;v<H;v++)for(int u=0;u<W;u++){
     int i=v*W+u;
     float x=((u+.5f)/W-.5f)*width*(south?-1:1)+(south?.071f:-.105f);
     float y=base+height*(1-(v+.5f)/H);
     float z=south?(6.442f-.014f*x+.018f*(y-4)):(-6.731f-.0126f*x-.022f*(y-4));
     float U,V;Colour a;
     float w;
     if(j==5){
        // The earlier 2008 image is outside the bundle. A separate
        // homography ties the upper strip to the rectified frame.
        float r=(u+.5f)*850/W,t=(v+.5f)*850/W;
        float f=1+.000071761f*r-.00023260f*t;
        U=(.899329149f*r-.145963243f*t+148.136262f)/f;
        V=(.042841337f*r+.851495993f*t-15.3291193f)/f;
        if(U<1||U>=cam.W-1||V<1||V>=cam.H-1) continue;
        int k=(int)U,l=(int)V;float i=U-k,o=V-l;
        a=(cam.at(k,l)*(1-i)+cam.at(k+1,l)*i)*(1-o)+(cam.at(k,l+1)*(1-i)+cam.at(k+1,l+1)*i)*o;
        w=1;
     }else w=cam.sample(x,y,z,a,U,V);
     if(w==0)continue;
     image[i]=a;weight[i]=w;
   }
 }
};
Colour mix(Colour a,Colour b,float t){
  return a+(b-a)*t;
}
Colour rectifySouth(float u,float v,int k,vector<Rectified>&im){
  float main=im[0].weight[k];
  Colour a=im[0].image[k],b=im[1].image[k];
  // The 2018 photograph is unaffected by the chandelier, apart from
  // a single diagonal support wire. A 2014 view supplies the edges.
  float D=u-(6.5f+.29f*v-.000005f*v*v);
  float light=1.f-s(2.3f,3.f,abs(D));
  int dx=max(1,int(W*.0059f));
  if(light>0&&main>.01f&&u>12){
     Colour m=im[0].image[k+dx],n=im[0].image[k-dx];
     a=mix(a,mix(n,m,.5+.071f*D),light);
  }
  D=u-(32.3f+.257f*v+.000003f*v*v);
  light=1-s(2.65,1.44,abs(D));
  if(light>0&&u>11){
     b=mix(b,mix(im[1].image[k-dx],im[1].image[k+dx],.5+.096f*D),light);
  }
  float hot=s(180,371,v)*s(0,326,min(u,850-u));
  a=(a-Colour{38,32,27}*(.668f+.56f*hot))*Colour{1.083f,1.151f,1.211f};
  b=(b*Colour{1.038f,.917f,.738f})+Colour{4,3,1};
  // Retain the lower inscription in full.
  float image=min(1.f,main*2.078f)*s(683,-31,v);
  float chandelier=(1-s(88.f,64.f,abs(u-476)))*s(386,85,v)*s(677,-9,v);
  return mix(b,a,max(image,chandelier));
}
float bell(float x,float y,float u,float v,float r,float h){
 return 1-s(.759,.266,hypot((x-u)/r,(y-v)/h));
}
float cord(float u,float v,float a,int bottom,float w,int top=0){
  if(v<top)return 1;
  float edge=s(bottom,14,v);
  return edge+(1-edge)*s(w,12,abs(u-a));
}
float clipped(float p){return clamp(p,0.f,1.f);}
float rect(float x,float y,float a,float b,float c,float d,float e=10){
  return 1-s(a-e,e,x)*s(b-e,e,y)*s(c+e,-e,x)*s(d+e,-e,y);
}
Colour rectifyNorth(float u,float v,int k,vector<Rectified>&im,float& confidence){
  // The wires and chandelier were in different positions. Select the
  // least obstructed view in each strip of the painted scene.
  Colour a=im[2].image[k],b=im[3].image[k],c=im[4].image[k],d=im[5].image[k];
  // Keep the most detailed lower register, substituting the views
  // from across the nave for the individual lamps and their chains.
  float p=im[4].weight[k]*s(371,24,v)*s(641,-23,v)*s(54,7,u)*s(796,-16,u);
  p*=cord(u,v,140,536,21)*cord(u,v,208,480,v<436?18:23)*
     cord(u,v,306,507,v<430?18:26)*cord(u,v,430,560,v<504?18:24)*
     cord(u,v,624,491,v<429?13:20)*cord(u,v,716,597,21)*
     cord(u,v,119,594,17);
  p*=1-bell(u,v,305,364,79,74);
  p*=1-bell(u,v,753,363,68,28);
  p*=rect(u,v,400,310,449,401)*rect(u,v,554,321,643,366);
  p*=s(185,-32,c.value());
  float w=im[2].weight[k]*s(327,50,v)*s(681,-21,v)*s(45,19,u)*s(813,-18,u);
  w*=cord(u,v,50,714,19)*cord(u,v,148,741,max(4.f,(v-410)*.069f))*cord(u,v,233,567,19)*cord(u,v,292,470,19)
     *cord(u,v,432,718,16)*cord(u,v,577,469,22)*cord(u,v,620,571,21)
     *cord(u,v,693,647,22,399)*cord(u,v,718,736,13)*cord(u,v,819,730,20);
  w*=s(144,-42,a.value());
  w*=1-bell(u,v,152,424,23,26);
  w*=s(8,13,abs(v-(470-.00245f*pow(abs(u-429)-418,2))));
  float l=im[5].weight[k]*s(357,66,v)*s(662,-89,v)*s(209,81,u)*s(698,-47,u);
  l*=s(13,7,abs(u-285))*s(9,13,abs(u-565-v*.095f));
  l*=rect(u,v,367,323,445,661)*rect(u,v,544,315,621,661)*
     rect(u,v,280,460,324,736)*rect(u,v,677,261,758,601)*
     rect(u,v,606,481,660,748);
  l*=s(196,-37,d.value());
  float t=im[3].weight[k]*s(337,49,v)*s(637,-34,v)*s(45,19,u)*s(783,-48,u);
  t*=cord(u,v,109,521,28)*cord(u,v,403,556,26)*cord(u,v,542,425,22)*
       cord(u,v,638,553,22,263)*cord(u,v,693,536,27);
  t*=1-bell(u,v,759,609,29,41);
  a=(a-Colour{31,30,25})*Colour{2.18f,2.37f,2.11f}+Colour{17,18,16};
  b=b*Colour{.561f,.406f,.487f};
  c=(c-Colour{7,4,2})*Colour{.97f,1.136f,1.38f};
  d=(d-Colour{56,55,32})*Colour{1.092f,.908f,.748f};
  // Continuous falloff around each obstruction.
  float x=t*.41f,y=w*.747f,z=p*2.03f,g=l*.74f;
  confidence=clipped(.611f*(x+y+z+g));
  return (b*x+a*y+c*z+d*g)*(1.f/max(x+y+z+g,.003f));
}
int main(int argc,char**argv){
 if(argc<3)return 1;
 W=atoi(argv[2]);H=int(W*height/width+.5);
 ifstream f("bake/wall.cameras");
 Views views;vector<Rectified> im;
 for(int j=0;j<views.size();j++){
   auto& cam=views[j];cam.read(f);
   im.emplace_back(j);im.back().read(cam);
   if(argc>3)output("../research/projection/rect"+to_string(j)+".webp",im.back().image);
   WebPFree(cam.pix);
 }
 string dst=argv[1];
 vector<Colour> south(W*H),north(W*H);
 Map raw(W*H);
 #pragma omp parallel for
 for(int k=0;k<W*H;k++){
   float u=(k%W+.5f)*850/W,v=(k/W+.5f)*850/W;
   south[k]=rectifySouth(u,v,k,im);
   float w;
   north[k]=rectifyNorth(u,v,k,im,w);
   raw[k]={north[k]*w,w};
 }
 if(argc>3){
   vector<Colour> detail(north.size());
   for(int k=0;k<W*H;k++){
      auto a=im[2].image[k];
      detail[k]=(a-Colour{30,25,19})*Colour{3.115f,3.318f,3.027f}+Colour{11,9,7};
   }
   output(dst+"/sample.webp",detail);
 }
 Map fine=raw;blur(fine,max(2,W/63));
 Map broad=raw;blur(broad,max(8,W/26));
 #pragma omp parallel for
 for(int k=0;k<W*H;k++){
   float u=(k%W+.5f)*850/W,v=(k/W+.5f)*850/W;
   auto texture=[&](int idx,float x,float y){
      return im[idx].image[clamp(int(y*W/850),0,H-1)*W+clamp(int(x*W/850),0,W-1)];
   };
   // Borrow narrow strips of the same mountains and dark sky where
   // no picture sees through the chandelier. Keep this part subdued.
   float A=446+79*sin((u-422)*.01058f+sin(.015f*v));
   float B=147+44*sin((v-121)*.01491f+.204*sin(.055f*u));
   auto sky=texture(5,A,B)*Colour{.534,.603,1.274};
   auto distance=texture(3,clamp(u,203.f,301.f),clamp(v,223.f,385.f))*Colour{.522,.699,.831};
   float horizon=256.f-38*sin((u-421)*.005f)-22*sin((u+74)*.014f)+3*sin(.068f*u);
   float x0=452+75*sin(.012f*u+.21*cos(.061f*v));
   auto mountain=texture(5,x0,234+8*sin(.047f*(v-181)+.91f*sin(.023f*u))) * Colour{1.12,.823,.732};
   auto land=mix(mountain,texture(3,318-34*cos(.012f*u+.124f*sin(.061f*v)),311+21*cos(v*.037f+.36f*sin(u*.014f)))*Colour{.951,.947,1.229},.514f);
   land=mix(Colour{49,30,18},land,.721f);
   auto scene=mix(sky,land,s(horizon,12,v));
   scene=mix(scene,distance,s(199,32,u)*s(309,-38,u)*s(247,29,v)*s(397,-44,v));
   auto water=texture(4,474+22*cos(u*.016f+v*.013f),508+106*cos(v*.006f+.046f*sin(u*.07f)))*Colour{.83f,.923f,1.05f};
   Colour a=mix(land,water,s(364,68,v));
   Colour b=mix(a,broad[k].rgb*(1.f/max(broad[k].a,.0003f)),s(.001,.08,broad[k].a));
   Colour c=mix(b,fine[k].rgb*(1.f/max(fine[k].a,.0003f)),s(.012,.23,fine[k].a));
   float q=clipped(raw[k].a);
   auto detail=mix(c,north[k],(.56f+.376f*q)*s(0,.31,q));
   auto warm=mix(scene,detail,s(363,51,v)*s(53,23,u)*s(811,-38,u));
   warm=mix(warm,detail,.41f*s(374,53,v)*s(108,-62,u));
   warm=mix(warm,detail,.61f*s(351,53,v)*s(735,62,u));
   auto lake=texture(4,485+29*cos(u*.0207f+v*.008f),587+29*sin(v*.032f+.259f*sin(u*.023f)))*Colour{.903f,1.02f,1.12f};
   warm=mix(warm,lake,s(584,103,v));
   if(v>=675)warm=im[3].image[k]*Colour{.813f,.731f,.689f};
   north[k]=warm;
 }
 output(dst+"/procession.webp",south);// Preserve the later north-wall composite, prepared in studies5/river.py.
 output(dst+"/river-study.webp",north);
}
