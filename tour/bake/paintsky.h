// The envelopes mapped here carry the painted inscriptions, clouds
// and cherubs photographed above the Calvary screen. In uncovered
// areas a geometric pattern of six- and eight-pointed stars continues
// the field of blue. It is an interpretation, not a fresco transfer.
const float PI=3.14159265358979f;
float hash2(int a,int b,int seed=18){
 unsigned x=(unsigned)a*58786537u+(unsigned)b*45356573u+(unsigned)seed*15283117u;
 x^=x>>17;x*=134735143u;x^=x>>13;x*=173314163u;x^=x>>16;
 return (x>>8)*(1.f/16777216.f);
}
float lerp(float a,float b,float t){return a+t*(b-a);}
float clamp01(float a){return clamp(a,0.f,1.f);}
C blend(C a,C b,float t){return a+(b-a)*clamp01(t);}
float fade(float a,float b,float x){return s(a,b-a,x);}
float noise(float x,float y){
 int a=floorf(x),b=floorf(y);
 float u=s(0,1,x-a),v=s(0,1,y-b);
 return lerp(lerp(hash2(a,b),hash2(a+1,b),u),lerp(hash2(a,b+1),hash2(a+1,b+1),u),v)-.5f;
}
float grain(float u,float v){
 return .34f*noise(u*9,v*9)+.24f*noise(u*24,v*24)+.19f*noise(u*60,v*60)+.21f*noise(u*159,v*159)+.28f*noise(u*414,v*414)+.35f*noise(u*934,v*934);
}
C patch(const string &name,float x,float y,float k=1){
 C c={};sources.at(name).point(c,x,y);return c*k;
}
// The surrounding paint and lower gold lines follow the local xy
// texture. The small physical ornaments on the arch are separate meshes.
C star(C old,float dx,float dy,float r,float theta,int n,float f,float g){
 float d=hypotf(dx,dy)/r;
 if(d>1.138)return old;
 float a=atan2f(dy,dx)+theta;
 float p=PI/n;
 float b=abs(fmodf(a+7*PI+p,2*p)-p);
 float q=(.281f+.044f*f);
 float z=atan2f(sinf(p)*q,1-q*cosf(p));
 float w=sinf(z)/sinf(z+b);
 float h=fade(.126f,-.022f,d-w-.045f*g);
 auto bg=blend(old,{14,26,33},h*.766f);
 C light={202+27*f,146+42*f,72+18*f};
 C fill=light*(.96f+.357f*g+.064f*noise(6*dx/r,6*dy/r));
 auto c=blend(bg,fill,fade(.012f,-.041f,d-w-.051f*g));
 float edge=fade(.039f,-.043f,d-w+.07f);
 return blend(c,{250,218,136},edge*.241f*fade(.06f,.7f,d));
}
C canvas(float u,float v,Point p,float g){
 float x=p.x-35.204,z=p.z-14.234;
 x+=.354f*powf(x/2.244f,5.f);
 z+=.29f*powf(z/2.179f,5.f);
 C paint=blend({31,43,58},{46,69,92},.6+.62*noise(x*2.03,z*2.23)+g*.63);
 paint=paint*(1+.486f*g);
 // A varied spacing, centred star and clusters at the ridge.
 float q=.213f;
 int i=round(x/q),j=round(z/q);
 for(int a=i-1;a<=i+1;a++)for(int b=j-1;b<=j+1;b++){
    float dx=x-q*(a+.301f*(hash2(a,b,2)-.5f)),dy=z-q*(b+.741f*(hash2(a,b,6)-.5f)+.218f*(a%2));
    if(dx*dx+dy*dy>.0268f)continue;
    float f=hash2(a,b,3);
    float r=.029f+.063f*(f*f);
    if(a==0&&b==0){dx=x;dy=z;r=.15f;}
    int n=(a==0&&b==0)?12:(hash2(a,b,4)<.266f?8:6);
    paint=star(paint,dx,dy,r,hash2(a,b)*1.343f,n,f,g);
 }
 return paint;
}
// A single clear detail at the left of the Crucifixion allows
// the fold in the blue mantle below the book to remain legible.
C northern(C c,float u,float v,Point p,float g){
 if(u<.556||v>.813)return c;
 float a,b;C d={};float e=sources.at("Circlet").sample(p.x,p.y,p.z,d,a,b);
 if(e<=0)return c;
 float alpha=fade(3.f,26.f,b)*fade(68.f,165.f,a);
 if(v<.391f){
    alpha*=fade(.573f+.237f*v,.65f+.137f*v,u);
    // The dark arc in this exposure lies beyond the edge of
    // the blue web, on a separately modelled curved fillet.
    float lim=.847f+.034f*fade(.322,.067,v);
    alpha*=fade(lim+.035f,lim,u);
 }else alpha*=fade(.878f,.849f,u)*fade(.694f,.643f,v);
 float al=fade(8.f,37.f,d.value())*fade(.392f,.241f,v);
 if(u>.684f&&u<.859f&&a>119.f&&a<402.f&&b>83.f&&b<282.f){
    alpha=max(alpha,al*fade(108.f,163.f,a)*fade(312.f,262.f,b));
 }
 float br=1.435f+1.166f*fade(277,127,a)+.394f*fade(.165f,.013f,v);
 if(a<165)br*=1.f+.351f*fade(160.f,81.f,a);
 if(a>334&&v<.3&&d.value()>151)br*=.92f;
 d=d*C{1.02f,1.f,.951f}*br;
 // Hide a suspended ornament in front of the cherub, where it
 // overlaps the edge of the field of view.
 if(a>461.f&&a<612.f&&b<116.f)alpha*=fade(47.f,61.f,hypotf(a-532.f,b-37.f));
 if(a>636.f&&a<768.f&&b<122)alpha*=fade(9.f,17.f,abs(a-694.f-.36f*(b-45)));
 if(v>.328f)alpha*=fade(0.f,28.f,b);
 // Use the eastern edge of the next image for the full disk on the north.
 if(a<602.f&&a>251.f)alpha*=fade(.044f,.072f,hypotf(u-.7f,v-.358f));
 return blend(c,d,alpha);
}
struct V{
 float x,y;
 V operator+(const V& b)const{return{x+b.x,y+b.y};}
 V operator-(const V& b)const{return{x-b.x,y-b.y};}
 V operator*(float a)const{return{x*a,y*a};}
 float cross(V b)const{return x*b.y-y*b.x;}
};
V bilinear(V a,V b,V c,V d,float u,float v){return (a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v;}
V inverse(V p,V a,V b,V c,V d){
 float x=.5f,y=.5f;
 V r=(c-d)-(b-a);
 for(int i=0;i<5;i++){
   V dx=b-a+r*y,dy=d-a+r*x;
   V f=p-bilinear(a,b,c,d,x,y);
   float z=dx.cross(dy);
   if(abs(z)<1e-7f)return {3,3};
   x+=f.cross(dy)/z;y+=dx.cross(f)/z;
 }
 return {x,y};
}

float edge(V s,float e=.099f){
 return fade(-e,.017,min(min(s.x,1.f-s.x),min(s.y,1.f-s.y)));
}
// The opposite book gives different text. Use the legible area of
// the photograph. Glass and chains in that view obscure the rest.
// Blend with the more distant exposure, never conjecture missing text.
C southern(C c,float u,float v,Point p,float g){
 if(u<.506||v<.468)return c;
 C b={};float a,y;
 float e=sources.at("Middle").sample(p.x,p.y,p.z,b,a,y);
 float mask=fade(.898f,.818f,u);
 if(e>0&&u>.54){
    float factor=fade(.003,.108,e)*fade(.802f,.746f,v)*fade(.495f,.573f,v);
    if(a>727.f&&v>.686f)factor*=fade(158,61,y);
    mask*=fade(.973,.865,v);
    // The brass chains passing across this section are modelled
    // independently of the paintings.
    factor*=.38f*fade(.785,.728,u)*mask*fade(.735,.671,v)*fade(59,13,y);
    if(a>764)factor*=fade(801,768,a);
    if(a>562&&a<689)factor*=fade(28,49,hypotf(a-643.f,1.255f*(y-61.f)));
    if(a>683&&a<752)factor*=fade(12,18,hypotf(a-703.f,1.38f*(y-63.f)));
    if(a>741&&a<798)factor*=fade(15,24,hypotf(a-766.f,y-57));
    float gain=1.478f+.263f*(1-fade(0,90,y));
    c=blend(c,b*C{.933f,1.f,1.203f}*gain,factor);
 }
 V t=inverse({u,v},{.777,.722},{.657,.859},{.76,.947},{.864,.819});
 if(t.x>-.14&&t.x<1.14&&t.y>-.112&&t.y<1.19){
   float w=edge(t,.044f);
   V q=bilinear({209,366},{871,202},{961,752},{407,677},t.x,t.y);
   C d=patch("Writing",q.x,q.y);
   float weight=1;
   weight*=max(fade(557,497,q.y),fade(108,151,abs(q.x-582)));
   if(q.x>932)weight*=fade(718,603,q.y);
   for(float x:{544.f,580.f,621.f}){
      float line=x+(q.y-162)*(x==544.f?-.133f:x==580.f?.002f:.103f);
      if(abs(q.x-line)<24)weight*=fade(7,19,abs(q.x-line));
   }
   V r=bilinear({961,80},{1159,79},{1092,192},{1002,194},t.x,t.y);
   C alternate=patch("ShelterView",r.x,r.y,1.f);
   float shade=clamp((alternate.value()-56)*1.42f,-57.f,55.f);
   alternate=C{148,126,86}*(1+shade*.0061f+.219f*g);
   float lf=fade(470.f,220.f,q.x);
   d=blend(alternate,d*(1.f+.783f*lf),weight*fade(0,36,q.y-174)*fade(690,636,q.y)*fade(939,904,q.x)*fade(231,285,q.x));
   d=d*C{1.058f,1.085f,1.188f};
   c=blend(c,d,w*fade(166,192,q.y));
 }
 return c;
}
C cherubs(C c,float u,float v,float g){
 // Repeat only unobstructed groups of wings and faces, never
 // the letters on the book. In the following local frame the wings
 // in the source lie along the first axis and the head at the top.
 float x=(u-.498f)*5.534f,z=(v-.507f)*5.683f;
 auto figures=[&](float dx,float dz,float a,float k,int j){
    float X=((x-dx)*cosf(a)+(z-dz)*sinf(a))/k;
    float Y=((z-dz)*cosf(a)-(x-dx)*sinf(a))/k;
    if(fabs(X)>.74||fabs(Y)>.71)return;
    float e=0,p=0,q=0;C sample={};
    if(j==0){
      p=264+162*X;q=314+118*Y;
      float d=powf(fabs((p-261)/49),2.5)+powf(fabs((q-320-(p-270)*.189f)/32),2.5);
      e=fade(1.19f,.551f,d)*fade(288,300,q)*fade(361,341,q)*fade(217,227,p)*fade(318,294,p);
    }else if(j==1){
      p=273+142*X;q=390+153*Y;
      float d=hypotf((p-273)/31,(q-391)/41);
      e=fade(1.16,.77,d)*fade(340,355,q)*fade(250,259,p)*fade(446,425,q)*fade(302,294,p);
    }else if(j==2){
      p=601+109*X;q=52+123*Y;
      e=fade(.46,.285,hypotf(X*1.025f,Y+.04f))*fade(576,587,p)*fade(103,81,q)*fade(4,13,q);
    }else if(j==3){
      p=322+112*X;q=355+114*Y;
      e=fade(1.19,.851,hypotf((p-322)/21,(q-355)/23))*fade(323,339,q)*fade(342,335,p);
    }
    if(e<=0)return;
    sample=patch("Circlet",p,q,j<2?1.38f:1.12f);
    sample=sample*C{1.04f,1.021f,.978f};
    e*=fade(34,71,sample.value());
    c=blend(c,sample*(.923f+.173f*g),e);
 };
 figures(1.572,1.98,-.876,.88,0);
 figures(1.89,1.965,-.816,.759,1);
 figures(1.986,1.248,-1.045,.562,1);
 figures(1.386,1.171,-2.019,.534,3);
 figures(.776,1.720,-.565,.859,0);
 figures(.428,1.282,.021,.894,1);
 figures(.398,-1.521,2.653,.813,0);
 figures(-.31,-1.673,2.379,.832,1);
 figures(.061,-1.221,-2.666,.656,3);
 figures(-.982,-1.449,2.372,.717,1);
 figures(-1.557,-1.808,-2.608,.627,0);
 figures(-1.529,-.84,1.606,.712,0);
 figures(-1.588,.021,1.581,.708,3);
 figures(-2.011,-.262,1.945,.734,1);
 figures(-1.685,.702,.606,.81,1);
 figures(-1.729,1.484,.916,.661,3);
 figures(-1.325,1.818,.642,.697,1);
 figures(-.833,1.521,.534,.856,0);
 figures(-.653,-.395,2.804,.702,3);
 figures(-.599,.709,.322,.603,3);
 figures(.823,.308,-1.417,.75,1);
 figures(.631,-.536,-1.954,.72,0);
 return c;
}
C discs(C c,float u,float v,float g){
 for(int i:{-1,1}){
   float x=(u-(i>0?.712f:.701f))/.038f,y=(v-(i>0?.64f:.355f))/.036f;
   float d=hypotf(x,y);
   if(d<1.38){
     C disc=patch("Middle",752.f+27.9f*x+4.f*y,65.f+12.f*x-16.2f*y,1.34f);
     disc=blend(disc,{211.f,171.f,89.f},.28f);
     c=blend(c,{37,51,68},fade(1.38,1.018,d)*.78f);
     c=blend(c,disc*(.982f+.339f*g),fade(1.01,.968,d+.032f*g));
   }
 }
 return c;
}
void paint(){
 vector<C> out(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
    float u=((i%W)+.5f)/W,v=1.f-((i/W)+.5f)/H;
    float g=grain(u,v);
    auto p=surface(u,v);
    auto a=canvas(u,v,p,g);
    a=cherubs(a,u,v,g);
    a=northern(a,u,v,p,g);
    a=southern(a,u,v,p,g);
    out[i]=discs(a,u,v,g);
 }
 output("assets/golHeaven.webp",out);
}

