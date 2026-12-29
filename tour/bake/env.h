// The portable renderer uses the same 18 ray-traced environments as
// reflections.js. Sample the two smaller, padded, prefiltered maps.
// Inputs are positions in church coordinates, with Y pointing up.
struct Dir {
 float x,y,z;
 Dir operator+(Dir b)const{return {x+b.x,y+b.y,z+b.z};}
 Dir operator-(Dir b)const{return {x-b.x,y-b.y,z-b.z};}
 Dir operator*(float b)const{return {x*b,y*b,z*b};}
 float dot(Dir b)const{return x*b.x+y*b.y+z*b.z;}
 Dir unit()const{return (*this)*ifast(root(dot(*this)));}
};
struct Room{Dir eye,lo,hi;};
static constexpr Room rooms[]={
 {{-1.938f,1.552f,.299f},{-3.056f,.113f,-1.139f},{-.804f,2.96f,.975f}},
 {{1.454f,1.435f,.577f},{-.035f,.112f,-1.603f},{2.93f,3.76f,1.666f}},
 {{6.54f,2.841f,0},{4.15f,.076f,-6},{12,11.29f,6}},
 {{0,10.104f,5.241f},{-11,.02f,-11},{11,24,11}},
 {{18.54f,1.897f,14.676f},{9,0,8.32f},{21.49f,9.887f,20.86f}},
 {{24.223f,4.665f,.631f},{13,.667f,-5.69f},{29.09f,18,5.69f}},
 {{31.219f,6.645f,15.228f},{26.87f,4.59f,11.814f},{37.524f,9.651f,17.776f}},
 {{31.021f,6.742f,20.014f},{26.87f,4.59f,17.214f},{37.524f,8.87f,21.487f}},
 {{32.461f,1.814f,15.039f},{27.013f,0,12.991f},{36.087f,3.87f,16.978f}},
 {{67.558f,-2.639f,5.857f},{61.39f,-4.6f,-1.19f},{75,2.656f,12.2f}},
 {{79.777f,-6.289f,10.643f},{77,-8.21f,7.73f},{83.37f,-2.64f,13.29f}},
 {{18.75f,3.3f,31.32f},{13.811f,0,23.578f},{32,25,49}},
 {{6.913f,1.772f,-15.302f},{2.697f,.006f,-21.69f},{10.651f,7.446f,-10.01f}},
 {{6.232f,2.166f,-26.15f},{.7f,.354f,-28.93f},{10.08f,5.47f,-22.57f}},
 {{23.154f,3.804f,-16.778f},{15.22f,.003f,-19.814f},{29.871f,7.182f,-11.917f}},
 {{41.992f,1.108f,-18.39f},{39.781f,-.328f,-20.842f},{43.907f,1.954f,-16.073f}},
 {{36.234f,1.539f,-18.527f},{33.76f,.001f,-20.647f},{38.647f,4.325f,-15.762f}},
 {{29.699f,2.051f,-11.142f},{25.049f,.003f,-15.524f},{33.78f,8.83f,-7.277f}}
};
static int siteOf(Dir p) {
 float x=p.x,y=p.y,z=p.z,a=x+shrineWest;
 if(a<4.15f&&a>-3.7f&&__builtin_fabsf(z)<2.2f&&y<5.9f)return a<-.42f?0:1;
 if(x>52.f&&y<2.56f)return x>76.686f||(x>73.7f&&y<-5.8f)?10:9;
 if(z< -10.4f&&x>1.36f&&x<46.3f&&y<8.6f){
   if(x<11.2f)return z<-21.718f?13:12;
   if(x>33.64f&&z<-14.927f&&x<39.016f)return 16;
   if(x>26.351f&&z>-14.927f)return 17;
   return x<39.016f?14:15;
 }
 if(z>22.86f||y>24||x>48)return 11;
 if(x>22&&z>11.602f)return y<4.6f?8:(z<17.395f?6:7);
 if(x>11.04f)return z>7.5f?4:5;
 return a>3.475f&&y<8.75f&&__builtin_fabsf(z)<3.84f?2:3;
}
#ifndef PROBE_GEOMETRY_ONLY
static U *softLight,*clearLight;
static inline float decodeLight(float s){
 float k=s*s*(1.f/65025);
 return k/max(.149f,1.f-k);
}
static inline SkyRGB sampleLight(Dir p,Dir d,int site,bool sharp){
 const auto &box=rooms[site];
 const Dir &l=box.lo,&h=box.hi;
 if(site<3)p.x+=shrineWest;
 if(p.x>l.x&&p.x<h.x&&p.z>l.z&&p.z<h.z&&p.y>l.y&&p.y<h.y){
    auto ray=[](float a,float x,float l,float h){return ((a<0?l:h)-x)/(a==0?.00001f:a);};
    float t=max(.022f,min(ray(d.x,p.x,l.x,h.x),min(ray(d.y,p.y,l.y,h.y),ray(d.z,p.z,l.z,h.z))));
    d=(p+d*t-box.eye).unit()*.89f+d*.11f;
 }
 const float u=.5f+turns(d.x,d.z),v=.5f+2.f*turns(d.y,root(sq(d.x)+sq(d.z)));
 const float k=sharp?.5f:.125f;
 const int W=sharp?816:204;
 float x=(16+(site%3)*544+512*u)*k-.5f,y=(16+(5-site/3)*288+256*v)*k-.5f;
 int i=int(x),j=int(y);
 U *a=(sharp?clearLight:softLight)+i+j*W;
 SkyRGB c=rgb(*a).mix(rgb(a[1]),x-i).mix(rgb(a[W]).mix(rgb(a[W+1]),x-i),y-j);
 return {decodeLight(c.r),decodeLight(c.g),decodeLight(c.b)};
}
inline float spike(float p){
 float a=sq(sq(sq(sq(sq(sat(p))))));
 return a*(.392f+.526f*a+1.92f*sq(sq(a)));
}
inline float streak(Dir pos,Dir r,Dir fixture){
 Dir d=fixture-pos;float dot=r.dot(d);
 return dot<=0?0:spike(dot*ifast(root(d.dot(d))));
}
inline SkyRGB glints(int site,Dir p,Dir r){
 if(site==0){
   p.x+=shrineWest;
   float top=streak(p,r,{-1.725f,2.443f,-.315f})+streak(p,r,{-2.75f,2.53f,.203f});
   float door=streak(p,r,{-.622f,1.043f,.124f});
   float candle=streak(p,r,{-2.395f,1.004f,-.398f})+.723f*streak(p,r,{-2.921f,1.511f,-.451f});
   return {top+door+candle,.764f*top+.856f*door+.53f*candle,.49f*top+.741f*door+.199f*candle};
 }
 if(site==1){
   p.x+=shrineWest;
   float top=streak(p,r,{.517f,2.793f,.021f})+streak(p,r,{2.118f,2.801f,.021f});
   float door=streak(p,r,{3.644f,1.881f,.027f});
   float candle=streak(p,r,{1.236f,1.126f,-.134f});
   return {top+door+candle,.573f*top+.913f*door+.53f*candle,.206f*top+.815f*door+.199f*candle};
 }
 if(site==6||site==7){
   float a=streak(p,r,site==6?Dir{31.758f,8.393f,14.535f}:Dir{35.195f,8.461f,17.746f});
   float b=streak(p,r,site==6?Dir{36.275f,6.565f,14.296f}:Dir{36.764f,6.314f,19.296f});
   return {a+1.77f*b,.946f*a+1.327f*b,.762f*a+.57f*b};
 }
 return {};
}
#endif // PROBE_GEOMETRY_ONLY
