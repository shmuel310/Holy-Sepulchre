// Warp source views onto two semicylinders and the inner conch. Piecewise
// curvature follows the robust median of the sparse point reconstruction.
// 2011 & 2019 views. Content and authors listed in src/photos.json.
#include "projection.h"
int main(int argc,char** argv){
  Camera view[5];ifstream cams("bake/finding.cameras");
  for(auto& v:view)v.read(cams);
  W=argc>1?atoi(argv[1]):2016;H=round(W*1.227);
  vector<Colour> wall(W*H);vector<float> quality(W*H);
  const float height=3.665+2.393;
  const Colour neutral{190.9,181.2,167.6};
  for(int k=0;k<5;k++){
    Map source(W*H);
    #pragma omp parallel for
    for(int i=0;i<W*H;i++){
      const float a=3.14159265*((i%W+.5)/W-.5),h=height*(1-(i/W+.5)/H);
      float y=.153+h,r=1.532;
      if(y>3.818){
        float f=(y-3.818)/2.393,b=1.5707963*f;
        r=cos(b)*1.491f;y=3.818+1.421*sin(b);
        r*=1-.081f*pow(f,1.8f);
      }
      float x=cos(a)*r,z=sin(a)*r+(y>3.83?-.013f:0.f);
      Colour c;float u,v,w=view[k].sample(x,y,z,c,u,v);
      if(!w)continue;
      auto band=[&](int l,int b,int r,int t){
         float d=min({u-l,r-u,v-b,t-v});
         return s(-11,13,d);
      };
      // Discard areas occupied by the table, stipes, cross and figure.
      if(k==0){
        w*=(1-max(band(406,1445,998,1920),band(233,1632,1144,1921)));
        w*=1-max({band(590,1057,777,1700),band(603,730,752,1070),band(609,681,812,789),band(450,1287,551,1441),band(816,1296,928,1445)});
      }else if(k==1){
        w*=s(1487,-25,v);
        w*=1-max({band(522,751,797,1577),band(542,241,775,798),band(551,170,878,353),band(263,1179,394,1393),band(843,1177,992,1384)});
        w*=.81;
      }else if(k==2){
        w*=1-max({band(496,810,722,969),band(552,501,714,612),band(548,547,679,826)});
        w*=1.3;
      }else if(k==3){
        w*=1-max({band(515,425,665,723),band(551,201,696,279),band(552,218,652,462),band(431,584,502,713),band(649,579,719,707)});
        w*=.48;
      }else{
        w*=s(1585,-98,v);
        w*=1-max(band(418,656,823,1645),band(433,601,1019,877));
        w*=.905;
      }
      w*=s(53,24,c.value());
      if(w<=.0002)continue;
      source[i]={c*w,w};
    }
    auto light=source;
    blur(light,max(9,W/28));
    #pragma omp parallel for
    for(int i=0;i<W*H;i++){
      float a=source[i].a;
      if(a<.0012f||light[i].a<.127f||source[i].rgb.value()<a*64.f)continue;
      Colour c=source[i].rgb*(1.f/a);
      Colour l=light[i].rgb*(1/max(light[i].a,.014f));
      Colour p=(c-l)*(1.225f*min(1.7f,180/max(38.f,l.value())))+neutral;
      p=p*.75f+(c*Colour{neutral.r/max(61.f,l.r),neutral.g/max(61.f,l.g),neutral.b/max(44.f,l.b)})*.25f;
      a=a*a*min(1.f,light[i].a*4);
      float fcol=(i%W+.5f)/W,frow=(i/W+.5f)/H;
      if(frow>.4f)a*=s(.964,-.094,fcol)*s(.019,.082,fcol);
      if(frow>.762f&&frow<.86f&&abs(abs(fcol-.5)-.19)<.066f)a=0;
      wall[i]=wall[i]+p*a;
      quality[i]+=a;
    }
    WebPFree(view[k].pix);
  }
  int n=0;
  for(int i=0;i<W*H;i++)if(quality[i]>.0009)wall[i]=wall[i]*(1/quality[i]);else n++;
  cerr<<"Infill "<<float(n)/wall.size()<<endl;
  // Preserve bedding height across the region hidden by the
  // sculpture. Fill the base from higher courses, behind the table.
  auto original=wall;
  auto at=[&](float x,float y){
    int u=clamp(int(x*W),0,W-1),v=clamp(int(y*H),0,H-1);
    int i=u+v*W;
    if(quality[i]<.002){
      for(float h:{.162f,-.184f,.264f,-.271f,.38f,-.38f}){
        int j=u+int(W*h);
        if(j>=0&&j<W&&quality[j+v*W]>.07)return original[j+v*W];
      }
      return neutral;
    }
    return original[i];
  };
  for(int i=0;i<W*H;i++){
     float u=(i%W+.5f)/W,t=(i/W+.5f)/H;
     float edge=min(u,1-u),o=abs(u-.5f);
     float b=(1-s(.054,.061,o))*s(.215,.071,t);
     float c=s(.809,.098,t);
     float f=s(.405,.059,t)*s(.178,-.079,edge);
     float r=t>.732?min(.739f,t-.234f):t;
     float j=(u>.5f?-.283:.283)+u;
     if(o>.18&&t>.46f)j=u>.5?u-.149:u+.149;
     if(edge<.181)j=u>.5?u-.226:u+.226;
     Colour replacement=at(j,r);
     if(t<.41f)replacement=at(.165f+abs(u-.485f)*.875f,t);
     if(t>.459f&&t<.751f&&o<.125f)replacement=at(u-.207,t);
     float a=s(.029,.47,quality[i])*(1-max({f,b,c}));
     if(t>.71&&t<.911f)a*=1-s(.731,.031,t)*s(.907,-.038,t)*s(.096,-.031,abs(o-.19f));
     if(t>.832){
        float v=t-.305f;
        float p=.13f+abs(fmod(u+.33f,.51f)-.25f);
        auto base=at(p,v);
        float weight=s(.835,.06,t);
        replacement=replacement*(1-weight)+base*weight;
     }
     wall[i]=original[i]*a+replacement*(1-a);
  }
  output(argc>1?"../research/projection/cavestudy.webp":"assets/caveApse.webp",wall);
}
