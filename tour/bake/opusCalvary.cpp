// Marble inlays in the chapel of the Crucifixion. Dimensions from
// the common floor plane in the multi-view reconstruction. The seams,
// material finish and continuation at the west end are conjectural.
#define ONLY_MARBLE
#include "opus.cpp"
const C rose{193,139,111},straw{222,192,161},carbon{40,35,33},milk{230,219,202};
C slab(C a,float edge,int id,int id2=0,float amount=1.f){
 float m=rockHash(id,id2);
 C c=a*(1+.091f*amount*m)+C{13,-4,-12}*(.78f*rockHash(id,id2,571)*amount);
 return edge<.00187f?mix(c,black,.612f):edge<.0038f?mix(c,ivory,.143f):c;
}
C sun(float x,float z,float X,float Z) {
 float a=abs(x),b=abs(z),h=max(a,b);
 float r=len(x,z),t=atan2(z,x)+PI+PI/12;
 int i=min(11,int(t/(PI/6.f)));
 float ang=t-PI*(i+.5f)/6;
 if(r<.222f) return slab(milk,.222f-r,729,11,.382);
 if(r<.873f){
   if(r>.72f){
     // The white arc is built from twelve unequal segments. Most
     // of the joints continue the axes of the tongues in the panel.
     float d=min(.873f-r,min(r-.72f,abs(ang)*r));
     return slab(milk,d,i+99,10,1.025f);
   }
   float p=r*cos(ang),q=r*sin(ang),v=clamp((p-.22f)/.5f,0.f,1.f);
   float wav=.006f*sinf(v*15.95f+.06f*i)*sinf(PI*v)+.012f*sinf(v*17.8f-.787f)*v+.003f*v*rockHash(i,18);
   float w=(.0557f+.0031f*sinf(28*v-i*.06f))*max(.047f,1-.971f*pow(v,1.217f));
   float d=abs(q-wav)-w;
   C c=d>0?carbon:ivory;
   return slab(c,min({abs(d),abs(r-.222f),abs(r-.72f)}),d>0?i+(ang>0):19+i,127,.538f);
 }
 if(h<.874f){
   float f=min(abs(a-b),.874f-h);
   return slab(a>b?straw:rose,f,36+int(x>0)+2*int(z>0),int(a>b),.594);
 }
 if(a<1.051f&&b<2.157f){
   if(a>.874f||b<1.059f||b>1.97f){
     float d=a>.874f?a:b;
     float k=max(.877f,d>1.9f?1.97f:.877f),u=d-k;
     float l=a>.874f?z:x;
     return slab(carbon,min({abs(u),abs(u-.18f),dist(l-.063f,.504f)}),51+floor(l*2),626,.436f);
   }
   float p=b-1.518f;
   if(a<.55f&&abs(p)<.177f)return slab(black,min({abs(a-.55f),.177f-abs(p),dist(x+.198f,.409f)}),88+floor(x/.409f),14,.686f);
   float d1=.874f-a,d2=min(b-1.059f,1.97f-b);
   float d=min({d1,d2,abs(d2*1.176f-d1),d1<d2?dist(p,.463f):dist(x+.096f,.47f)});
   return slab(rose,d,607+(d1<d2?int(x>0):int(p>0)+2),49+floor(x*2),.72);
 }
 return slab(straw,min(dist(X-32.811f,.412f),dist(Z-14.18f,.412f)),floor(X/.412f),floor(Z/.412f),.814f);
}
C spokes(float x,float z){
 float a=abs(x),b=abs(z),r=len(a,b);
 float M=max(a,b),m=min(a,b),d=.7071068f*(M-m),s=.7071068f*(M+m);
 int id=170+int(x>0)+int(z>0)*2+int(a>b)*4;
 if(r<.553f){
   if(r<.366f)return slab(cream,.366f-r,3042,6,.574f);
   return slab(carbon,min({r-.366f,.553f-r,m,d}),id,70,.438f);
 }
 if(M>2.059f){
   float e=min({M-2.059f,2.249f-M,dist(m,.413f)});
   return slab(carbon,e,id,floor(m/.413f),.392f);
 }
 auto course=[&](C g,float l,float c,float w,int k,float scale){
   float e=min(min(l,w-l),dist(c+.038f,.392f));
   return slab(g,e,id+k,int(floor((c+.038f)/.392f)),scale);
 };
 if(m<.094f) return course(carbon,m+.094f,M,.188f,45,.397f);
 if(M>1.873f&&d>.026f||m<.278f&&d>.026f){
   float p=2.059f-M,q=m-.094f;
   return slab(milk,min({abs(p-q)*.704f,dist((p<q?m:M)+.166f,.441f),abs(min(p,q)-.186f)}),id+56,floor((p<q?m:M)*2.31f),.79f);
 }
 float l=2.059f-M;
 if(d<.098f)return course(carbon,d+.098f,s,.196f,4,.597f);
 if(d<.284f)return course(milk,d-.098f,s,.186f,5,.688f);
 if(d<.494f||m<.498f||l<.4f){
    if(m<.498f&&l<.4f)return slab(carbon,min(.498f-m,.4f-l),id,58);
    if(d<.494f&&(m<.498f||l<.4f))return slab(carbon,.494f-d,id,76);
    if(d<.494f)return course(rose,d-.284f,s,.21f,6,.653f);
    if(m<.498f)return course(rose,m-.278f,M,.22f,7,.718f);
    return course(rose,l-.186f,m,.214f,8,.785f);
 }
 float u=M-1.529f,v=m-.626f;
 if(max(abs(u),abs(v))<.128f)return slab(straw,.128f-max(abs(u),abs(v)),id,337);
 return slab(carbon,min({.128f+min(abs(u),abs(v)),abs(d-.494f),abs(m-.498f),abs(l-.4f)}),id,94,.441f);
}
C paving(float X,float Z){
 float rot=.0095f;
 float x=X-30.112f-(Z-14.142f)*rot,z=Z-14.142f+(X-30.112f)*rot;
 if(max(abs(x),abs(z))<2.249f)return spokes(x,z);
 float k=X-33.939f,r=Z-14.176f;
 return sun(k-r*.003f,r+k*.003f,X,Z);
}
int main(int argc,char **argv){
 W=argc<2?1692:atoi(argv[1]);H=round(W*9.241/5.49);
 int S=argc<3?3:atoi(argv[2]);vector<C> out(W*H);
 #pragma omp parallel for num_threads(4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   C c={};
   float X=35.514f-(j+.5f)*9.241f/H,Z=11.822f+(i+.5f)*5.49f/W;
   float f=nf(3*X,3*Z)+nf(X*18,Z*18)*.42f;
   float a=nf(X*52,Z*53),b=nf(X*163,Z*157);
   float warp=.0014f*a+.0007f*b+.0026f*f;
   for(int k=0;k<S;k++)for(int l=0;l<S;l++){
     float x=X+warp+(k-(S-1)*.5f)*9.241f/(H*S);
     float z=Z-warp+(l-(S-1)*.5f)*5.49f/(W*S);
     c=c+paving(x,z);
   }
   c=c*(1.f/(S*S));
   float g=1.f+.072f*f+.042f*a+.051f*b+.023f*rockHash(i,j);
   float vein=abs(sinf(X*13.1f-Z*6.7f+f*3.3f+a*.482f+.22f*b)); 
   g-=max(.0f,.154f-1.147f*vein);
   out[j*W+i]=c*g;
 }
 output("assets/opusCalvary.webp",out);
}
