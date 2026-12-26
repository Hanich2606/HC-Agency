// The page that says "coming soon": a liquid metal that flows in out of the dark, runs
// around the words and leaves again. It is a small real fluid and not a film: every
// visit is different, and the mouse or a finger pushes it and pours more of it.
// A few pictures hold it: how fast it moves, where it is, how high it stands and how
// far each point of it has travelled. Its skin pulls itself round, as drops do.
// The still pictures of the page stay where this is too slow or unwanted.
(() => {
  const root = document.documentElement, box = document.querySelector('.fluid');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const still = () => { root.classList.remove('js', 'try', 'live'); };   // the page as it is without this file
  if (calm) return still();

  // ---------- Motion ----------
  const seed = Math.random() * 60, rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  // A smooth line through random points, between -1 and 1. Each track is another line.
  const point = i => { const s = Math.sin(i * 127.1 + seed) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const wander = (t, track) => { const i = Math.floor(t), f = t - i, k = f * f * f * (f * (f * 6 - 15) + 10); return mix(point(i + track * 71), point(i + 1 + track * 71), k); };
  const near = (dt, speed) => 1 - Math.exp(-dt * speed);
  const wobble = (s, w, z, dt) => { const n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-w * w * s.x - 2 * z * w * s.v) * h; s.x += s.v * h; } };

  // ---------- Shaders ----------
  // Lengths are parts of the height of the screen (uSpan is the size of the tank, a
  // little larger than the screen), speeds are such lengths in a second.
  const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
#define T(a,b) textureLod(a,b,0.)
in vec2 uv; out vec4 o;
uniform vec2 uSpan; uniform float uDt, uT, uSeed;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
vec4 smoothly(sampler2D a, vec2 s){                    // between the points of a picture, without corners
  vec2 n=vec2(textureSize(a,0)); s=s*n-.5; vec2 i=floor(s), f=s-i, g=1.-f;
  vec2 w0=g*g*g/6., w1=(4.-6.*f*f+3.*f*f*f)/6., w3=f*f*f/6., w2=1.-w0-w1-w3, a0=w0+w1, a1=w2+w3, p0=(i-.5+w1/a0)/n, p1=(i+1.5+w3/a1)/n;
  return (T(a,p0)*a0.x+T(a,vec2(p1.x,p0.y))*a1.x)*a0.y+(T(a,vec2(p0.x,p1.y))*a0.x+T(a,p1)*a1.x)*a1.y;
}
`;
  // The same for pictures with long numbers, which not every graphics card can read between their points.
  const EXACT = `vec4 exact(sampler2D a, vec2 s, bool soft){
  vec2 n=vec2(textureSize(a,0)); s=s*n-.5; ivec2 i=ivec2(floor(s)), m=ivec2(n)-1; vec2 f=s-floor(s), g=1.-f; vec4 c=vec4(0.);
  vec4 x=soft?vec4(g.x*g.x*g.x,4.-6.*f.x*f.x+3.*f.x*f.x*f.x,4.-6.*g.x*g.x+3.*g.x*g.x*g.x,f.x*f.x*f.x)/6.:vec4(0.,g.x,f.x,0.), y=soft?vec4(g.y*g.y*g.y,4.-6.*f.y*f.y+3.*f.y*f.y*f.y,4.-6.*g.y*g.y+3.*g.y*g.y*g.y,f.y*f.y*f.y)/6.:vec4(0.,g.y,f.y,0.);
  for(int k=0;k<16;k++){ float w=x[k&3]*y[k>>2]; if(w>0.) c+=w*texelFetch(a,clamp(i+ivec2(k&3,k>>2)-1,ivec2(0),m),0); }
  return c;
}
`;
  const HANDS = `uniform vec4 uHand[3], uPush[3];                    // the page's own two hands while it opens, and the mouse: from, to; speed, strength, reach
vec3 stroke(vec2 p, vec4 h){ vec2 d=h.zw-h.xy, q=p-h.xy; float k=clamp(dot(q,d)/max(dot(d,d),1e-7),0.,1.); return vec3(q-d*k,k); }
`;

  // The speed: it carries itself, follows the tide around the words, and the skin and the hands pull at it.
  const SPEED = HEAD + HANDS + `uniform sampler2D uV, uSoft; uniform vec4 uTide, uRock; uniform vec2 uAt; uniform float uD, uSkin;
float way(vec2 p){                                     // the tide: water runs along the lines of this height, and none runs through the words
  vec2 q=(p-uAt)/uRock.xy; float r=dot(q,q), k=1.-uRock.z/max(r,uRock.z+1e-4);
  return (uTide.x*p.y-uTide.y*p.x+uTide.w*(noise(p*1.7+uSeed-uTide.xy*uTide.z)+.45*noise(p*3.6-uSeed+uT*.07)-.72))*k;
}
void main(){
  vec2 p=(uv-.5)*uSpan, v=T(uV,uv).xy; v=T(uV,uv-.5*uDt*v/uSpan).xy; v=T(uV,uv-uDt*v/uSpan).xy;
  const float e=.01; float c=way(p); v+=(vec2(way(p+vec2(0.,e))-c,c-way(p+vec2(e,0.)))/e-v)*(1.-exp(-uDt*1.5));
  vec2 s=uD/uSpan; float m=T(uSoft,uv).r, l=T(uSoft,uv-vec2(s.x,0.)).r, r=T(uSoft,uv+vec2(s.x,0.)).r, u=T(uSoft,uv+vec2(0.,s.y)).r, d=T(uSoft,uv-vec2(0.,s.y)).r;
  float xy=(T(uSoft,uv+s).r+T(uSoft,uv-s).r-T(uSoft,uv+vec2(-s.x,s.y)).r-T(uSoft,uv+vec2(s.x,-s.y)).r)*.25, xx=r+l-2.*m, yy=u+d-2.*m; vec2 g=vec2(r-l,u-d)*.5;
  float bend=clamp((xx*g.y*g.y-2.*xy*g.x*g.y+yy*g.x*g.x)/pow(dot(g,g)+2e-5,1.5),-.5,.5);     // how much the edge turns
  v-=uDt*uSkin*bend*g/(uD*uD);
  for(int i=0;i<3;i++){ vec2 q=stroke(p,uHand[i]).xy; v+=(uPush[i].xy-v)*uPush[i].z*exp(-dot(q,q)/(uPush[i].w*uPush[i].w)); }
  o=vec4(v,0.,1.);
}`;
  const SOFTEN = HEAD + `uniform sampler2D uA; uniform vec2 uWay;
void main(){ o=vec4(T(uA,uv).r*.28+(T(uA,uv+uWay).r+T(uA,uv-uWay).r)*.22+(T(uA,uv+2.*uWay).r+T(uA,uv-2.*uWay).r)*.11+(T(uA,uv+3.*uWay).r+T(uA,uv-3.*uWay).r)*.03); }`;
  // Three steps that keep the liquid from being squeezed: where it gathers, the pressure that makes, and the speed without it.
  // Where the visitor clicks, a spring opens for a moment and pushes everything outwards.
  const GATHER = HEAD + `uniform sampler2D uV; uniform vec3 uTap; uniform float uD;
void main(){ vec2 c=uD/uSpan, q=(uv-.5)*uSpan-uTap.xy; o=vec4((T(uV,uv+vec2(c.x,0.)).x-T(uV,uv-vec2(c.x,0.)).x+T(uV,uv+vec2(0.,c.y)).y-T(uV,uv-vec2(0.,c.y)).y)*.5*uD-uTap.z*exp(-dot(q,q)*420.)*uD*uD); }`;
  const PRESS = HEAD + `uniform sampler2D uP, uG; uniform float uD;
void main(){ vec2 c=uD/uSpan, b=step(c*1.01,uv)*step(uv,1.-c*1.01);
  o=vec4((T(uP,uv+vec2(c.x,0.)).x+T(uP,uv-vec2(c.x,0.)).x+T(uP,uv+vec2(0.,c.y)).x+T(uP,uv-vec2(0.,c.y)).x-T(uG,uv).x)*.25*b.x*b.y); }`;
  const EASE = HEAD + `uniform sampler2D uV, uP; uniform float uD;
void main(){ vec2 c=uD/uSpan; o=vec4(T(uV,uv).xy-vec2(T(uP,uv+vec2(c.x,0.)).x-T(uP,uv-vec2(c.x,0.)).x,T(uP,uv+vec2(0.,c.y)).x-T(uP,uv-vec2(0.,c.y)).x)*.5/uD,0.,1.); }`;

  // Where the liquid is: 1 inside, 0 outside. Second number: how much of it a hand has poured, that part dries sooner.
  const CARRY = HEAD + HANDS + `uniform sampler2D uV, uF; uniform vec4 uIn, uRock; uniform vec2 uPour[3], uCore, uAt; uniform float uD;
void main(){
  vec2 p=(uv-.5)*uSpan, v=T(uV,uv).xy; v=T(uV,uv-.5*uDt*v/uSpan).xy; vec2 n=vec2(textureSize(uF,0)), s=(uv-uDt*v/uSpan)*n-.5, i=floor(s), f=s-i;
  vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w=w1+w2, a=(i-.5)/n, b=(i+.5+w2/w)/n, c=(i+2.5)/n;
  vec2 l=(T(uF,vec2(b.x,a.y)).rg*w.x*w0.y+T(uF,vec2(a.x,b.y)).rg*w0.x*w.y+T(uF,b).rg*w.x*w.y+T(uF,vec2(c.x,b.y)).rg*w3.x*w.y+T(uF,vec2(b.x,c.y)).rg*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);
  vec2 e=min(uv,1.-uv)*uSpan;                          // along the sides of the tank it comes in, in streams that are never the same
  if(min(e.x,e.y)<uD*3.){
    vec2 in1=e.x<e.y?vec2(uv.x<.5?1.:-1.,0.):vec2(0.,uv.y<.5?1.:-1.), g=vec2(dot(p,vec2(-uIn.y,uIn.x)),dot(p,uIn.xy)-uIn.w);
    float k=.62*noise(vec2(g.x*3.4,g.y*1.5)+uCore.y)+.38*noise(vec2(g.x*7.,g.y*3.4)-uCore.y)+.22*exp(-pow((g.x-uCore.x)*6.,2.)); vec2 h=(p-uAt)/uRock.xy; k-=uRock.z*smoothstep(1.5,1.05,dot(h,h));
    l=mix(l,vec2(smoothstep(-.03,.03,k-1.+uIn.z),0.),smoothstep(.02,.10,dot(in1,uIn.xy)));
  }
  for(int j=0;j<3;j++){ vec3 q=stroke(p,uHand[j]); float r=mix(uPour[j].x,uPour[j].y,q.z); if(r>.001){ float k=smoothstep(1.7*uD,-1.7*uD,length(q.xy)-r); l=vec2(max(l.x,k),max(l.y,k)); } }
  o=vec4(clamp(l,0.,1.),0.,1.);
}`;
  // Its edge stays sharp, thin parts draw back, and all of it dries slowly, sooner behind the words.
  const HOLD = HEAD + `uniform sampler2D uF; uniform float uD, uPace; uniform vec3 uDry; uniform vec4 uRock; uniform vec2 uAt;
void main(){
  vec2 c=uD/uSpan, a=T(uF,uv).rg, q=((uv-.5)*uSpan-uAt)/uRock.xy; float f=a.x;
  float n=T(uF,uv+vec2(c.x,0.)).r+T(uF,uv-vec2(c.x,0.)).r+T(uF,uv+vec2(0.,c.y)).r+T(uF,uv-vec2(0.,c.y)).r-4.*f, m=T(uF,uv+c).r+T(uF,uv-c).r+T(uF,uv+vec2(c.x,-c.y)).r+T(uF,uv+vec2(-c.x,c.y)).r-4.*f;
  float dry=mix(uDry.x,uDry.y,a.y)*(.5+noise((uv-.5)*uSpan*4.5+uT*.2))+uDry.z*uRock.z*smoothstep(1.3,.5,dot(q,q));
  o=vec4(clamp(f+uPace*((n*4.+m)/6.-f*(1.-f)*(1.-2.*f+dry)*.64),0.,1.),a.y,0.,1.);
}`;
  // How far each point has travelled, twice: one count starts again while the other one shows. It adds up very small
  // steps, so it needs long numbers: with short ones the lines on the metal come out ragged.
  const TRAVEL = HEAD + EXACT + `uniform sampler2D uV, uS; uniform vec2 uKeep;
void main(){ vec2 v=T(uV,uv).xy; v=T(uV,uv-.5*uDt*v/uSpan).xy; o=(exact(uS,uv-uDt*v/uSpan,false)+uDt*v.xyxy)*uKeep.xxyy; }`;
  // How high it stands: a skin blown up from inside, that is flat where the liquid is wide. It starts from the softened
  // picture of the liquid (uSoft), so that the thin light along its edge runs smoothly.
  const HIGH = `const float L=.050;                                    // how wide its round edge is
`;
  const RISE = HEAD + HIGH + `uniform sampler2D uV, uH, uSoft; uniform float uD, uGo;
void main(){ vec2 c=uD/uSpan, a=uv-uGo*uDt*T(uV,uv).xy/uSpan; float f=smoothstep(.25,.70,T(uSoft,uv).r), d=uD*uD/(L*L);
  o=vec4((T(uH,a+vec2(c.x,0.)).x+T(uH,a-vec2(c.x,0.)).x+T(uH,a+vec2(0.,c.y)).x+T(uH,a-vec2(0.,c.y)).x+d*f)/(4.+d+14.*(1.-f))); }`;
  // Which way its surface looks: the round edge, and slow swells that travel with it.
  const SKIN = HEAD + EXACT + HIGH + `uniform sampler2D uV, uH, uF, uS; uniform vec4 uWave[6], uBend; uniform float uD, uAge;
float rise(vec2 a){ return smoothly(uH,a).x*smoothstep(.36,.84,T(uF,a).r); }
float swell(vec2 p){
  p+=uBend.x*vec2(sin(p.y*2.9+uBend.z),sin(p.x*3.3-uBend.w)); p+=uBend.y*vec2(sin(p.y*5.3-uBend.w*1.3),sin(p.x*6.1+uBend.z*1.2));
  float h=0.; for(int i=0;i<6;i++) h+=uWave[i].w*sin(dot(p,uWave[i].xy)+uWave[i].z); return h;
}
float wave(vec2 a){ vec2 p=(a-.5)*uSpan; vec4 s=exact(uS,a,true); float k=sin(uAge*3.14159); k*=k; return swell(p-s.xy)*k+swell(p-s.zw)*(1.-k); }
void main(){
  float h=rise(uv); if(h<=0.&&T(uF,uv).r<.02){ o=vec4(0.); return; }
  vec2 c=1.2*uD/uSpan, q=.006/uSpan, g=vec2(rise(uv+vec2(c.x,0.))-rise(uv-vec2(c.x,0.)),rise(uv+vec2(0.,c.y))-rise(uv-vec2(0.,c.y)))*L*L/(2.4*uD);
  vec2 w=vec2(wave(uv+vec2(q.x,0.))-wave(uv-vec2(q.x,0.)),wave(uv+vec2(0.,q.y))-wave(uv-vec2(0.,q.y)))/.012;
  vec3 n=normalize(vec3(-g,L*sqrt(2.*h)+1e-4));
  n=normalize(n-vec3(w*(.6+1.6*min(length(smoothly(uV,uv).xy),.6))*mix(.35,1.,smoothstep(.25,.85,h)),0.));
  o=vec4(n.xy,T(uF,uv).r,h);
}`;

  // The colours of the light, and how light becomes a colour of the screen, as in metal.js.
  const COLOURS = `const vec3 DEEP=vec3(.12,.30,1.), ICE=vec3(.80,.90,1.), SKY=vec3(.22,.66,1.);
vec3 shown(vec3 c){ return pow(1.-exp(-c*1.25),vec3(.92)); }
`;
  // What the metal mirrors: a light that is blue on the left (--g1 in site.css) and cyan on the right (--g2). It takes that
  // colour first, and only its strongest parts are white, because white light that is merely weaker looks grey.
  const DRAW = HEAD + COLOURS + `const vec3 BLUE=vec3(47,98,255)/255., CYAN=vec3(56,189,248)/255.;
vec3 own(float u){ return mix(BLUE,CYAN,smoothstep(-.55,.75,u)); }
vec3 until(vec3 c){ return -log(1.-min(pow(c,vec3(1.087)),.985))/1.25; }               // the light that shown() turns into this colour
vec3 lit(float i, float u){ return until(mix(own(u)*(1.-exp(-2.*i)),vec3(1.),smoothstep(vec3(.85,.75,.60),vec3(1.6,1.5,1.3),vec3(i-.45*smoothstep(.3,1.3,abs(u-.05)))))); }
uniform sampler2D uN, uGlow; uniform vec4 uBox[3]; uniform vec2 uSee; uniform float uWide, uDot, uCalm;                  // uDot: one point of the screen, in points of uN
float line(float q, float at, float w, float s){ float e=sqrt(w*w+s*s); q=(q-at)/e; return exp(-q*q)*w/e; }
vec3 studio(vec3 r, float x, float s, float k){        // a dark room with threads of light; x: place on the screen, s: how much of the room one point covers, k: how strong the light is
  s=min(s,.5); const vec2 B=vec2(.924,.383); float q=r.y*B.x-r.x*B.y, u=r.x*B.x+r.y*B.y, w=u+x*.8;
  float i=line(q,.195,.009,s)*1.2+line(q,.235,.018,s)*2.6+line(q,.285,.007,s)*1.4+line(q,.335,.014,s)*1.4+line(q,.41,.009,s)*1.5+line(q,.52,.022,s);
  i+=line(q,-.225,.010,s)+line(q,-.29,.016,s)*1.2+line(q,-.37,.009,s)*1.2+line(q,-.47,.022,s)*.8;
  vec3 c=vec3(.0012,.003,.009)+lit(k*i*smoothstep(1.,.6,abs(u))*smoothstep(-.1,.3,r.z),w);
  c+=lit(k*2.4*smoothstep(.60-s,.80+s,r.y)*mix(1.,.58,smoothstep(.88,1.,r.y))*(1.-.75*smoothstep(.05+s,.0,abs(r.y-.83)))*smoothstep(.95,.1,abs(r.x+.1)),w*.8);
  c+=lit(k*1.8*.04/(.04+s)*smoothstep(.060+s,.025-s,abs(r.x-.72))*smoothstep(.75,.2,abs(r.y)),w);
  c+=until(BLUE*(1.-exp(-2.*k*pow(max(dot(r,normalize(vec3(-.86,-.42,.10))),0.),8.))))+until(CYAN*(1.-exp(-1.8*k*pow(max(dot(r,normalize(vec3(.90,.25,-.15))),0.),9.))));
  return c+until(own(w)*.8*k*smoothstep(-.35,-.62,r.z)*smoothstep(-.95,-.75,r.z));       // a light far behind: a thin line along every edge
}
void main(){
  vec2 p=(uv-.5)*uSee, at=p/uSpan+.5, one=.5/vec2(textureSize(uN,0)); vec4 a=smoothly(uN,at); float f=a.z, x=p.x/uSee.x*2., k=max(length(vec2(dFdx(f),dFdy(f))),1e-4), cov=uWide>.5?smoothstep(.35,.65,f):clamp((f-.5)/k+.5,0.,1.);
  vec2 m=a.xy*min(1.,.998/max(length(a.xy),1e-4)); vec3 n=vec3(m,sqrt(1.-dot(m,m))), rd=normalize(vec3(p*.55,-1.)), r=reflect(rd,n), c=vec3(0.);
  float s=length(vec4(T(uN,at+vec2(one.x,0.)).xy-T(uN,at-vec2(one.x,0.)).xy,T(uN,at+vec2(0.,one.y)).xy-T(uN,at-vec2(0.,one.y)).xy))*uDot*1.9, calm=1.;
  for(int i=0;i<3;i++){ vec2 q=max(abs(p-uBox[i].xy)-uBox[i].zw,0.); calm*=1.-.82*uCalm*smoothstep(.11,.0,length(q)); }      // it stays dark behind the words
  if(cov>0.) c=studio(r,x,s,calm*(.10+.90*smoothstep(0.,.30,max(dot(-rd,n),0.))));
  if(uWide>.5) c*=cov; else { vec3 g=T(uGlow,uv).rgb*calm; g=mix(g,mix(DEEP,SKY,smoothstep(-.55,.75,x*.8))*max(g.r,max(g.g,g.b)),.85); c=1.-(1.-shown(c)*cov)*(1.-shown(g))+(hash(gl_FragCoord.xy+fract(uT))-.5)/200.; }
  o=vec4(c,1.);
}`;
  const BLUR = HEAD + `uniform sampler2D uA; uniform vec2 uWay; uniform float uKeep;
void main(){ vec3 c=vec3(0.); float s=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)/14.); c+=T(uA,uv+uWay*float(i)).rgb*w; s+=w; } o=vec4(c/s*uKeep,1.); }`;

  // The logo and the letters stand in the studio of the home page, and mirror the fluid that passes.
  const STUDIO = COLOURS + `uniform sampler2D uNear; uniform vec2 uRes;
vec3 env(vec3 r, float k, float s){
  s=min(s,.5)*.5; float w=.11*sin(r.x*3.4+uT*.35)+.04*sin(r.x*7.-uT*.5+r.z*3.), y=r.y+w;
  vec3 c=vec3(.004,.006,.014)+mix(ICE,vec3(.012,.04,.14),smoothstep(.0,.30+s,y))*smoothstep(-.02-s,.03+s,y)*(1.-.8*smoothstep(.2,.9,y));
  c+=vec3(.02,.05,.14)*smoothstep(-.9,-.3,y)*smoothstep(.0,-.25,y)+vec3(3.)*smoothstep(.66-s,.88+s,y)*smoothstep(.8,.25,abs(r.x+.1))*k;
  c+=ICE*2.4*.05/(.05+s)*smoothstep(.09+s,.01-s,abs(r.x-.58+.25*w))*smoothstep(.95,.3,abs(r.y))*k;
  return c+DEEP*2.6*pow(max(dot(r,normalize(vec3(-.80,-.44,.28))),0.),10.)+SKY*2.6*pow(max(dot(r,normalize(vec3(.85,.30,-.05))),0.),7.);
}
vec3 passing(vec3 r, float far){ return T(uNear,(gl_FragCoord.xy+r.xy*far)/uRes).rgb; }
`;
  // COMING SOON: each stroke is a full tube. uWord holds the square of its height, and when the liquid arrives there.
  const WORD = HEAD + STUDIO + `uniform sampler2D uWord, uV; uniform vec4 uCut, uPhase; uniform vec3 uLean; uniform vec2 uSee, uTilt; uniform float uTau, uCap, uMid;
const vec2 FIELD=vec2(11.5204,1.8393); const float RAD=.098;
vec2 cell(vec2 c){ return smoothly(uWord,vec2(c.x,FIELD.y-c.y)/FIELD).xy; }
float body(vec2 c){                                    // where the liquid has just arrived the stroke is thinner, with a round drop in front
  vec2 F=cell(c), m=c-uLean.xy; F.x+=uLean.z*.0075*exp(-dot(m,m)*1.4); float s=uTau-F.y, r=RAD*(.60+.40*smoothstep(.10,.95,s))+.020*exp(-pow((s-.16)/.14,2.)), a=max(r-s,0.), cut=.1-RAD+sqrt(max(r*r-a*a,0.));
  return a<r?F.x*smoothstep(-.05,.60,s)-.01+cut*cut-.0008*sin(c.x*9.+uPhase.z+c.y*4.)*sin(c.y*8.-uPhase.w+c.x*2.):-.05;
}
void main(){
  vec2 c=uCut.xy+uv*uCut.zw; const float e=.012; float q=body(c); vec2 g=vec2(body(c+vec2(e,0.))-body(c-vec2(e,0.)),body(c+vec2(0.,e))-body(c-vec2(0.,e)))/(2.*e);
  float z=sqrt(max(q,0.)/1.1), cov=clamp(q/clamp(length(g),.05,.35)*uCap+.5,0.,1.); vec3 n=normalize(vec3(-g,2.2*z+1e-4)); vec2 at=vec2(c.x-uMid,c.y-FIELD.y*.5);
  vec2 v=T(uV,((gl_FragCoord.xy/uRes-.5)*uSee)/uSpan+.5).xy;
  vec3 rd=normalize(vec3(at/14.,-1.)), r=reflect(rd,n); r.y+=uTilt.y+.10*sin(at.x*1.3+uT*.5); r.x+=uTilt.x+.10*sin(at.x*.8-uT*.4+at.y); r.xy+=clamp(v*.8,-.35,.35); r=normalize(r);
  float bend=min(length(fwidth(r))*.6,.4); if(cov<=0.){ o=vec4(0.); return; }
  float nv=max(dot(-rd,n),0.), dark=smoothstep(.0,.27,nv); vec3 b=vec3(c,z)+r*.11+n*.01; float occ=clamp((sqrt(max(b.z*b.z*1.1-cell(b.xy).x+.01,0.))-.1)/.09,0.,1.);
  vec3 m=env(r,smoothstep(.30,.62,nv),bend)*mix(.40,1.,occ)*vec3(.95,.97,1.)*(.30+.70*dark);
  m+=.10*mix(vec3(.10,.26,1.),vec3(.18,.62,1.),smoothstep(-3.,3.,at.x))*(.20+.80*smoothstep(.75,.25,nv))*(.6+.4*r.y)+passing(r,uCap*1.6)*.8*dark*mix(.4,1.,occ);
  o=vec4(shown(m*1.1)*cov,cov);
}`;
  // The logo: the shape of the home page, found by walking along the line of sight.
  const MARK = HEAD + STUDIO + `uniform mat3 uTurn; uniform vec4 uPhase; uniform vec3 uPull, uHit; uniform vec4 uGrow; uniform vec2 uMix; uniform float uUnit, uWob;
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float sabs(float x){ return sqrt(x*x+.003); }
float rise(vec2 p, vec2 b, float g){                    // from its foot up, with a round head
  float h=b.y*g, q; p.y+=b.y-h; q=p.y-h+.22; return smax(sabs(p.x)-b.x*smoothstep(-.1,.3,g)-.34*g*(1.-g)/(1.+14.*q*q)-.02, abs(p.y)-h, mix(.42,.17,smoothstep(.55,1.,g))); }
float logo(vec3 o){ vec2 p=o.xy; float a=rise(p-vec2(-.788,0.),vec2(.212,1.),uGrow.x), b=rise(p,vec2(.20,.635),uGrow.y), d=rise(p-vec2(.788,0.),vec2(.212,1.),uGrow.w);
  float g=uGrow.z, c=smax(abs(p.x+.014-.40*g)-.40*g,sabs(p.y)-.215*mix(.3,1.,smoothstep(.1,1.,g)),mix(.3,.12,g))+.08*smoothstep(.15,.0,g);
  return smax(min(a,smin(smin(b,c,.13),d,.13)),abs(o.z)-.21,.30); }
float map(vec3 w){
  vec3 p=w; vec2 h=uPull.xy-p.xy; float near=uPull.z*exp(-dot(h,h)*2.2); p.xy-=h*near*.38;                 // the mouse draws the metal towards itself
  p.xy*=vec2(1.+uWob,1.-uWob); vec3 o=uTurn*p; o.x+=.010*sin(o.y*2.6+uPhase.x); o.z+=.020*sin(o.x*2.3+o.y*1.9+uPhase.y); float d=0.;
  if(uMix.x>.001){ vec3 q=o; float k=1.-uMix.x; k*=k; q.y+=k*(.30+.42*sin(q.x*4.1+uSeed)*cos(q.x*2.2+uSeed*.6)); q.x+=k*.24*sin(q.y*2.7+uSeed*1.7); d+=uMix.x*logo(q); }
  if(uMix.y>.001) d+=uMix.y*(length(p*vec3(.94,1.08,1.16))-.70+.05*(sin(p.x*4.2-uPhase.z)*sin(p.y*4.6+uPhase.w)+.6*sin(p.y*7.3-uPhase.w+p.x*3.)))-.16*uMix.y*(1.-uMix.y);
  d+=.0045*sin(o.y*8.+uPhase.x+o.x*3.)*sin(o.x*7.-uPhase.y)-near*.06;
  if(uHit.z<1.8){ float r=length(p.xy-uHit.xy)-1.8*uHit.z; d+=.024*sin(r*12.)*exp(-r*r*6.)*exp(-uHit.z*2.2)*smoothstep(1.8,1.,uHit.z)*smoothstep(0.,.14,uHit.z); }
  return d;
}
void main(){
  vec2 at=(uv-.5)*3.1; vec3 eye=vec3(0.,0.,6.), rd=normalize(vec3(at/2.3077,-2.6)); float b=dot(eye,rd), disc=b*b-36.+2.5; o=vec4(0.); if(disc<0.) return;
  float t=-b-sqrt(disc), far=-b+sqrt(disc), tn=t, rn=1e3, px=1.3/(uUnit*6.);
  for(int i=0;i<STEPS;i++){ float d=map(eye+rd*t), q=d/t; if(q<rn){ rn=q; tn=t; } if(d<.0008){ rn=0.; break; } if(t>far) break; t+=d*.80; }
  float cov=1.-smoothstep(px*.25,px*1.25,rn); if(cov<=0.) return;
  vec3 p=eye+rd*tn, n=vec3(0.); float s=max(.0018,px*2.4), bend=-4.*map(p);
  for(int i=0;i<4;i++){ vec3 e=i==0?vec3(1.,-1.,-1.):i==1?vec3(-1.,-1.,1.):i==2?vec3(-1.,1.,-1.):vec3(1.); float d=map(p+e*s); n+=e*d; bend+=d; }
  n=normalize(n); bend=abs(bend)/(2.*s*s)*px*tn*.77; vec3 r=reflect(rd,n);
  float nv=max(dot(-rd,n),0.), occ=clamp(map(p+r*.28+n*.02)/.24,0.,1.), dark=.05+.95*smoothstep(.0,.27,nv);
  vec3 c=env(r,smoothstep(.36,.62,nv),bend)*mix(.22,1.,occ)*vec3(.95,.97,1.)*dark+pow(1.-nv,3.)*vec3(.02,.04,.10);
  c+=mix(DEEP,SKY,smoothstep(-.6,.8,p.x))*.05*(1.-nv*.6)+passing(r,uUnit*1.2)*.9*dark*mix(.3,1.,occ);
  o=vec4(shown(c)*cov,cov);
}`;
  // The shape of the words comes as a picture: 12 bits for the height, in red and half of green, and 12 for the arrival.
  const READ = HEAD + `uniform sampler2D uA;
void main(){ vec3 c=floor(texelFetch(uA,ivec2(gl_FragCoord.xy),0).rgb*255.+.5); float g=floor(c.g/16.); o=vec4((c.r*16.+g)/4095.*.064-.024,((c.g-g*16.)*256.+c.b)/4095.*4.,0.,1.); }`;
  // When the window changes its size, the liquid stays where it is.
  const KEEP = HEAD + EXACT + `uniform sampler2D uA; uniform vec2 uOld;
void main(){ vec2 a=(uv-.5)*uSpan/uOld+.5, i=step(abs(a-.5),vec2(.5)); o=exact(uA,a,false)*i.x*i.y; }`;

  // ---------- Drawing ----------
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  const exact = gl?.getExtension('EXT_color_buffer_float'); if (!exact && !gl?.getExtension('EXT_color_buffer_half_float')) return still();
  const small = Math.min(screen.width, screen.height) < 700;

  const make = frag => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }'], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    return { p, u: {} };
  };
  const names = prog => {
    for (let i = 0, n = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(prog.p, i); prog.u[a.name.replace('[0]', '')] = [gl.getUniformLocation(prog.p, a.name), a.type]; }
  };
  const KIND = { 1: [gl.R16F, gl.RED, gl.HALF_FLOAT, 'LINEAR'], 2: [gl.RG16F, gl.RG, gl.HALF_FLOAT, 'LINEAR'], 4: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, 'LINEAR'] };
  KIND.long = exact ? [gl.RGBA32F, gl.RGBA, gl.FLOAT, 'NEAREST'] : KIND[4];
  const settings = filter => { for (const [k, v] of [['MIN_FILTER', filter], ['MAG_FILTER', filter], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]); };
  const sheet = (w, h, n) => {
    const t = gl.createTexture(), b = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); settings(KIND[n][3]); gl.texImage2D(gl.TEXTURE_2D, 0, KIND[n][0], w, h, 0, KIND[n][1], KIND[n][2], null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, b, w, h };
  };
  const pair = (w, h, n) => ({ a: sheet(w, h, n), b: sheet(w, h, n), turn() { [this.a, this.b] = [this.b, this.a]; } });
  const drop = (...all) => { for (const s of all.flatMap(x => x ? x.a ? [x.a, x.b] : [x] : [])) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.b); } };
  // One pass: a shader, where it draws (nothing: the screen), its numbers, and the part of the screen it covers.
  const pass = (prog, to, q, part) => {
    gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.b : null); gl.viewport(...(part || [0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height])); let unit = 0;
    for (const k in prog.u) {
      const [at, type] = prog.u[k], v = q[k];
      if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(at, unit++); }
      else if (type === gl.FLOAT) gl.uniform1f(at, v); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v); else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(at, false, v); else gl.uniform4fv(at, v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const P = Object.fromEntries(Object.entries({ SPEED, SOFTEN, GATHER, PRESS, EASE, CARRY, HOLD, TRAVEL, RISE, SKIN, DRAW, BLUR, WORD, MARK: MARK.replace('STEPS', small ? '26' : '36'), READ, KEEP }).map(([k, v]) => [k, make(v)]));

  const start = shape => {
    if (Object.values(P).some(x => !gl.getProgramParameter(x.p, gl.LINK_STATUS))) return still();
    Object.values(P).forEach(names);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const raw = { t: gl.createTexture() }, word = sheet(shape.naturalWidth, shape.naturalHeight, 2);
    gl.bindTexture(gl.TEXTURE_2D, raw.t); settings('NEAREST'); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shape);
    pass(P.READ, word, { uA: raw }); gl.deleteTexture(raw.t);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return still();

    // ---------- The tank ----------
    const COARSE = 1 / 128, FINE = 1 / 256, EDGE = .16;
    const most = small ? 1600e3 : 5200e3; let vw = 0, vh = 0, U = 1, see, span, stale = false, budget = most;
    let V, Pr, G, F, S, H, B, N, near1, glow;
    const el = { mark: document.querySelector('.mark'), name: document.querySelector('.name'), words: [...document.querySelectorAll('.words > *')] };
    const place = { mark: null, words: [], box: [], rock: [1, 1], at: [0, 0], cap: 1, two: false };
    const measure = () => {
      const r = e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, l: b.left, b: b.bottom }; };
      const to = b => [(b.x - vw / 2) / U, (vh / 2 - b.y) / U, b.w / 2 / U, b.h / 2 / U];
      place.mark = r(el.mark); place.words = el.words.map(r); place.cap = place.words[0].h; place.two = place.words[1].y - place.words[0].y > place.cap * .5;
      const w = place.words, l = Math.min(...w.map(b => b.l)), e = Math.max(...w.map(b => b.l + b.w)), t = Math.min(...w.map(b => b.b - b.h)), b = Math.max(...w.map(b => b.b));
      place.box = [to(place.mark), to(r(el.name)), [((l + e) / 2 - vw / 2) / U, (vh / 2 - (t + b) / 2) / U, (e - l) / 2 / U, (b - t) / 2 / U]];
      const x0 = Math.min(...place.box.map(q => q[0] - q[2])), x1 = Math.max(...place.box.map(q => q[0] + q[2])), y0 = Math.min(...place.box.map(q => q[1] - q[3])), y1 = Math.max(...place.box.map(q => q[1] + q[3]));
      place.at = [(x0 + x1) / 2, (y0 + y1) / 2]; place.rock = [(x1 - x0) / 2 * 1.16 + .03, (y1 - y0) / 2 * 1.30 + .03];
    };
    const resize = () => {
      vw = box.clientWidth; vh = box.clientHeight; U = Math.min(vh, vw * 1.6); see = [vw / U, vh / U];
      let q = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (vw * vh))); if (q < devicePixelRatio && q > devicePixelRatio * .9) q = devicePixelRatio;   // a real pixel is sharper than nearly one
      canvas.width = Math.round(vw * q); canvas.height = Math.round(vh * q); measure();
      const s = [Math.round(vw / 5), Math.round(vh / 5)], c = see.map(v => Math.round((v + EDGE) / COARSE)), f = c.map(v => v * 2);
      if (!glow || glow.a.w !== s[0] || glow.a.h !== s[1]) { drop(near1, glow); near1 = pair(...s, 4); glow = pair(...s, 4); }
      if (V && V.a.w === c[0] && V.a.h === c[1]) return;
      const old = V && { span, all: [V, F, S, H] }; span = c.map(v => v * COARSE); drop(Pr, G, B, N);
      V = pair(...c, 2); F = pair(...f, 2); S = pair(...c, 'long'); H = pair(...c, 1); Pr = pair(...c, 1); G = sheet(...c, 1); B = pair(...c, 1); N = sheet(...f, 4);
      if (old) { [V, F, S, H].forEach((to, i) => pass(P.KEEP, to.a, { uA: old.all[i].a, uSpan: span, uOld: old.span })); drop(...old.all); }
    };
    resize();

    // ---------- The tide ----------
    // It comes from one side, runs past the words and leaves on the other side. Then the dark, and it comes from somewhere else.
    let t = 0, age = 0, late = 0;                       // late: the opening is over
    const tide = { way: [.924, .383], v: 0, s: 0, core: [0, seed], from: 0, open: 0, level: 0, next: 1.1, last: -1 }, flow = [0, 0];
    const ways = () => (vw / vh < .8 ? [16, 196, -16, 164] : [22.5, 202.5, -24, 156, 58, 238]).map((a, i) => [i, a]).filter(([i]) => i !== tide.last);
    const call = () => {
      const [i, a] = tide.last < 0 ? [0, vw / vh < .8 ? 16 : 22.5] : ways()[Math.floor(rand(0, ways().length))], g = (a + (tide.last < 0 ? 0 : rand(-8, 8))) * Math.PI / 180;
      tide.last = i; tide.way = [Math.cos(g), Math.sin(g)]; tide.v = rand(.27, .33); tide.s = 0; tide.from = t; tide.open = rand(4.6, 6.6);
      const wide = Math.abs(tide.way[1]) * place.rock[0] + Math.abs(tide.way[0]) * place.rock[1];   // the main stream passes next to the words, on one side or the other
      tide.core = [(Math.random() < .5 ? -1 : 1) * (wide + rand(.02, .12)), rand(0, 60)];
      const long = Math.abs(tide.way[0]) * span[0] + Math.abs(tide.way[1]) * span[1]; tide.next = t + tide.open + long / tide.v * (vw / vh < .8 ? .45 : .66) + rand(0, 1.4);
    };

    // ---------- The hands ----------
    const hand = () => ({ on: false, x: 9, y: 9, px: 9, py: 9, vx: 0, vy: 0, r: 0, pr: 0, tx: 9, ty: 9, k: 0 });
    const visitor = hand(), own = [hand(), hand()], hands = [...own, visitor], tap = { x: 0, y: 0, z: 0 }, tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const toTank = (x, y) => [(x - vw / 2) / U, (vh / 2 - y) / U];
    const lands = h => { h.x = h.px = h.tx; h.y = h.py = h.ty; h.r = h.pr = 0; h.on = true; };
    const draws = (h, dt, quick, thick) => {               // the hand goes on to where it should be, and pours while it moves
      h.px = h.x; h.py = h.y; h.pr = h.r;
      h.x += (h.tx - h.x) * near(dt, quick); h.y += (h.ty - h.y) * near(dt, quick);
      const vx = (h.x - h.px) / dt, vy = (h.y - h.py) / dt, v = Math.hypot(vx, vy), cut = Math.min(1, 1.9 / Math.max(v, 1e-6));
      h.vx = vx * cut; h.vy = vy * cut; h.k += ((h.on ? clamp(v / .25) : 0) - h.k) * near(dt, 12);
      h.r += ((h.on ? thick(v) : 0) - h.r) * near(dt, 9); if (h.r < .0045 && !h.on) h.r = 0;
    };

    // ---------- The opening ----------
    // A stream runs along each line of words and fills its letters, and the bars of the logo rise. Then the tide comes.
    let trying = true;                                   // the rehearsal in the dark before it, see "How many points"
    const OPEN = .35, RUN = place.two ? 1.25 : 1.5, DONE = OPEN + RUN + (place.two ? .5 : 0), fill = [-9, -9]; tide.next = DONE - .75;
    const opening = dt => {
      own.forEach((h, n) => {
        const w = place.words[place.two ? n : 1], u = (t - OPEN - n * .5) / RUN, k = clamp(u), was = h.on; if (u <= 0 || u > 1.6 || n && !place.two) return;
        [h.tx, h.ty] = toTank(mix(-.06 * U, w.l + w.w + .01 * U, k * (1.35 - .35 * k)), w.y); h.ty += .012 * Math.sin(h.tx * 9 + seed + n * 2);
        if (!was && u < 1) lands(h); h.on = u < 1; draws(h, dt, 60, () => .146 * place.cap / U);
      });
      place.words.forEach((w, i) => {                      // the times in word.webp: the stream passes 3.6 capitals in one, and SOON begins at 1.82
        const h = own[place.two ? i : 0]; if (h.on) fill[i] = Math.max(fill[i], i * 1.82 + (h.x * U + vw / 2 - w.l) / place.cap * 1.065 / 3.6); else if (fill[i] > -9) fill[i] += dt * 3;
      });
    };
    // How far each part of the logo has risen: the left bar, the middle one, the arm between them, the right bar.
    const risen = () => trying ? [1, 1, 1, 1] : [[0, 1.15], [.14, 1], [.62, .6], [.28, 1.15]].map(([from, long]) => { const k = clamp((t - DONE + .85 - from) / long); return k * k * (6 - 8 * k + 3 * k * k); });

    // ---------- The logo ----------
    const wob = { x: 0, v: 0 }, jelly = { x: 0, v: 0 }, hit = { x: 0, y: 0, age: 9 }, pull = { x: 0, y: 0, z: 0, press: false }, lean = { x: 0, y: 0, z: 0 }, phase = [rand(0, 6), rand(0, 6), rand(0, 6), rand(0, 6)], turned = new Float32Array(9);
    const turn = (yaw, pitch, roll) => {                   // roll, then yaw, then pitch
      const [a, b, c, d, e, f] = [Math.cos(roll), Math.sin(roll), Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      turned.set([c * a, -e * b - f * d * a, f * b - e * d * a, c * b, e * a - f * d * b, -f * a - e * d * b, d, f * c, e * c]);
    };
    const spot = (x, y) => { const m = place.mark; return [(x - m.x) / (m.h / 2), (m.y - y) / (m.h / 2)]; };
    const mouse = { cx: -9999, cy: -9999, on: false };

    // ---------- One step of time ----------
    const waves = [[2.1, .8, .020, .35], [-1.2, 3.4, .016, -.42], [4.6, 1.9, .0085, .55], [-3.6, 4.4, .0070, .5], [2.2, -7.2, .0045, -.7], [8, 3, .0035, .8]].map(([x, y, h, s]) => ({ x, y, h, s, p: rand(0, 6.28) })), wave = new Float32Array(24);
    const step = dt => {
      t += dt;
      if (t > tide.next) call();
      const open = tide.last < 0 ? 0 : ease((t - tide.from) / 1.1) * ease((tide.from + tide.open - t) / 1.2); tide.level = .60 * open; tide.s += tide.v * dt;
      const go = near(dt, 1.3), run = tide.last < 0 ? 0 : tide.v; flow[0] += (tide.way[0] * run - flow[0]) * go; flow[1] += (tide.way[1] * run - flow[1]) * go;
      opening(dt); draws(visitor, dt, 26, v => v < .12 ? 0 : .013 + .032 * clamp(v / 1.3));
      late = ease((t - DONE + .5) / .9);
      const q = { uSpan: span, uDt: dt, uT: t, uSeed: seed, uHand: hands.flatMap(h => [h.px, h.py, h.x, h.y]), uPush: hands.flatMap(h => h === visitor ? [h.vx, h.vy, h.k * (1 - Math.exp(-dt * 40)), .07] : [h.vx * .3, h.vy * .3, h.k * (1 - Math.exp(-dt * 40)), .02]), uPour: hands.flatMap(h => [h.pr, h.r]), uRock: [...place.rock, late, 0], uAt: place.at };
      pass(P.SPEED, V.b, { ...q, uV: V.a, uSoft: B.a, uD: COARSE, uSkin: .0019, uTide: [...flow, t * .03, .10 * Math.min(1, Math.hypot(...flow) / .2)] }); V.turn();
      pass(P.GATHER, G, { ...q, uV: V.a, uD: COARSE, uTap: [tap.x, tap.y, tap.z] }); tap.z *= Math.exp(-dt * 8);
      for (let i = 0; i < 18; i++) { pass(P.PRESS, Pr.b, { ...q, uP: Pr.a, uG: G, uD: COARSE }); Pr.turn(); }
      pass(P.EASE, V.b, { ...q, uV: V.a, uP: Pr.a, uD: COARSE }); V.turn();
      pass(P.CARRY, F.b, { ...q, uV: V.a, uF: F.a, uIn: [...tide.way, tide.level, tide.s], uCore: tide.core, uD: FINE }); F.turn();
      pass(P.HOLD, F.b, { ...q, uF: F.a, uD: FINE, uPace: Math.min(.24, .16 * dt * 60), uDry: [open > 0 ? .10 : .22, mix(.10, .38, late), .45] }); F.turn();
      pass(P.SOFTEN, B.b, { ...q, uA: F.a, uWay: [COARSE / span[0], 0] }); pass(P.SOFTEN, B.a, { ...q, uA: B.b, uWay: [0, COARSE / span[1]] });
      const was = age; age = (age + dt / 5) % 1;
      pass(P.TRAVEL, S.b, { ...q, uV: V.a, uS: S.a, uKeep: [was > age ? 0 : 1, was < .5 && age >= .5 ? 0 : 1] }); S.turn();
      for (let i = 0; i < 9; i++) { pass(P.RISE, H.b, { ...q, uV: V.a, uH: H.a, uSoft: B.a, uD: COARSE, uGo: i ? 0 : 1 }); H.turn(); }

      waves.forEach((w, i) => { w.p += dt * w.s; wave.set([w.x, w.y, w.p, w.h], i * 4); });
      [.8, 1.1, 3.3, 2.7].forEach((v, n) => { phase[n] += dt * v * (1 + .5 * wander(t * .23, 10 + n)); });
      tilt.x += (tilt.tx - tilt.x) * near(dt, 3); tilt.y += (tilt.ty - tilt.y) * near(dt, 3); wobble(wob, 11, .24, dt); wobble(jelly, 7.5, .36, dt); hit.age += dt;
      const [mx, my] = spot(mouse.cx, mouse.cy), far = Math.hypot(mx / 1.12, my / 1.10), quick = pull.z < .05 && !pull.press ? 60 : 10, want = pull.press ? -1.5 : mouse.on ? clamp((1.75 - far) / .75) : 0;
      pull.x += (mx - pull.x) * near(dt, quick); pull.y += (my - pull.y) * near(dt, quick); pull.z += (want - pull.z) * near(dt, pull.press ? 14 : 5);
      const soon = lean.z < .03 ? 60 : 12; lean.x += (mouse.cx - lean.x) * near(dt, soon); lean.y += (mouse.cy - lean.y) * near(dt, soon); lean.z += ((visitor.on ? 1 : 0) - lean.z) * near(dt, 4);
    };

    // ---------- One picture ----------
    const paint = () => {
      const res = [canvas.width, canvas.height], k = canvas.width / vw, q = { uSpan: span, uDt: 0, uT: t, uSeed: seed, uSee: see, uRes: res, uBox: place.box.flat(), uPhase: phase };
      pass(P.SKIN, N, { ...q, uV: V.a, uH: H.a, uF: F.a, uS: S.a, uD: FINE, uAge: age, uWave: wave, uBend: [.10, .035, t * .21, t * .17] });
      const light = { ...q, uN: N, uGlow: glow.a, uDot: 1 / (FINE * U * k), uCalm: late }, blur = (from, to, by, keep) => { pass(P.BLUR, glow.b, { ...q, uA: from, uWay: [by / glow.b.w, 0], uKeep: 1 }); pass(P.BLUR, to, { ...q, uA: glow.b, uWay: [0, by / glow.b.h], uKeep: keep }); };
      pass(P.DRAW, near1.b, { ...light, uGlow: near1.a, uWide: 1, uDot: 5 / (FINE * U) }); blur(near1.b, near1.a, .7, 1); blur(near1.a, glow.a, 2.4, .30);
      const plain = trying ? gl.CONSTANT_ALPHA : gl.ONE; if (trying) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, .0019); gl.blendFunc(plain, gl.ZERO); }   // the rehearsal draws all of it, but black
      pass(P.DRAW, null, { ...light, uWide: 0 });
      gl.enable(gl.BLEND); gl.blendFunc(plain, gl.ONE_MINUS_SRC_ALPHA);
      const CUTS = [[.400, 5.965], [6.976, 4.136]], M = .16, mid = [vw / 2];
      place.words.forEach((w, i) => {                      // each word in its own strip
        const [x, wide] = CUTS[i], u = w.w / wide, part = [Math.round((w.l - M * u) * k), Math.round((vh - w.b - M * u) * k), Math.round((wide + 2 * M) * u * k), Math.round((w.h + 2 * M * u) * k)];
        const cut = [x + (part[0] / k - w.l) / u, .392 + (part[1] / k - (vh - w.b)) / u, part[2] / k / u, part[3] / k / u];
        pass(P.WORD, null, { ...q, uWord: word, uV: V.a, uNear: near1.a, uCut: cut, uTau: fill[i], uLean: [x + (lean.x - w.l) / u, .392 + (w.b - lean.y) / u, lean.z], uCap: u * k, uMid: x + (mid[0] - w.l) / u, uTilt: [-.10 + tilt.x * .22, .22 - tilt.y * .20] }, part);
      });
      const grown = risen(), whole = 1 - clamp(jelly.x * .9, 0, .6), unit = place.mark.h / 2;
      if (grown[0] > 0) {
        const s = 3.1 * unit * k; turn(.27 + .13 * wander(t * .13, 1) + tilt.x * (.40 + .2 * Math.abs(pull.z)), -.13 + .05 * wander(t * .11, 2) - tilt.y * (.26 + .2 * Math.abs(pull.z)), .035 + .03 * wander(t * .09, 3));
        pass(P.MARK, null, { ...q, uNear: near1.a, uTurn: turned, uPull: [pull.x, pull.y, pull.z], uHit: [hit.x, hit.y, hit.age], uMix: [whole, 1 - whole], uGrow: grown, uUnit: unit * k, uWob: wob.x }, [Math.round(place.mark.x * k - s / 2), Math.round((vh - place.mark.y) * k - s / 2), Math.round(s), Math.round(s)]);
      }
      gl.disable(gl.BLEND);
    };

    // ---------- How many points ----------
    // More points make the metal sharper and take more time. Only real pictures show how many a machine can draw: in a short
    // test, a graphics card that was asleep looks many times slower than it is. So the page first rehearses in the dark, with
    // the tank full and all letters standing, the most work there can be, until its pictures come on time. Later, pictures that
    // keep coming late ask for fewer points, and some seconds on time allow more again, up to the real pixels of the screen.
    let limit = 18.2, usual = 16, before = 0, raf = 0, times = [], time = 0, count = 0, bad = 0, good = 0, wait = 10, cuts = 0, first = 0, full = 0, began = 0, awake = false, fresh = true, grew = false;
    const stop = () => { cancelAnimationFrame(raf); canvas.remove(); still(); }, size = () => Math.min(budget, canvas.width * canvas.height), least = () => clamp(300e3, vw * vh * .2, vw * vh * .4);
    const set = v => { budget = clamp(v, least(), most); stale = fresh = true; bad = good = 0; };
    // How long this picture took, with the graphics card's work: reading a point back waits for all of it.
    const spent = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - began; };
    // The pictures come late: fewer points. Where the work is short or fewer points don't help, something else holds the pictures
    // back (a browser that saves the battery, say), and all points stay. Says whether the page can go on like this.
    const fewer = mean => {
      const here = size(), work = spent(); if (!cuts++) { first = mean; full = here; }
      const held = work < 13 || cuts > (trying ? 1 : 2) && mean > first * .92;
      if (!held && !awake) { awake = true; cuts = 0; return false; }                              // the card may just have woken up: once more with as many
      if (!held && here > least() * 1.02) { set(here * clamp(15 / mean, .35, .8)); return false; }
      if (mean > 45 && work > 30) { stop(); return false; }
      limit = mean * 1.25; cuts = 0; if (held && full > here) set(full); return true;
    };
    const flood = (all, v) => all.flatMap(x => [x.a, x.b]).forEach(y => { gl.bindFramebuffer(gl.FRAMEBUFFER, y.b); gl.clearColor(v, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
    const begin = () => { trying = false; awake = true; flood([V, F, S, H, Pr, B, near1, glow], 0); fill.fill(-9); t = cuts = 0; root.classList.add('live'); };
    const rehearse = ms => {
      times.push(ms); const n = times.length - 3, sum = list => list.reduce((a, b) => a + b);      // the first three say nothing
      if (times.filter(v => v > 250).length > 3) return spent() > 100 ? stop() : begin();         // hardly any pictures: this is far too slow, or the browser rests because nobody looks
      if (n < 4 || n < 12 && sum(times) < 350) return;
      const some = times.slice(3).sort((a, b) => a - b).slice(0, Math.ceil(n * .8)), mean = sum(some) / some.length;
      times = []; before = 0; usual = 16; if (mean <= limit || fewer(mean)) begin();
    };
    const pace = ms => {
      if (ms > 400) return; time += ms; count++; if (time < 1000) return;                         // longer: the page was hidden
      const mean = time / count; time = count = 0;
      if (fresh) fresh = false;                          // the second after a change says nothing
      else if (mean > limit) { good = 0; if (++bad > 1) { if (grew) { wait *= 3; grew = false; } bad = 0; fewer(mean); } }
      else {
        bad = cuts = 0; if (mean > 17.4) return; limit = 18.2;
        if (++good >= (mean < 12 ? 2 : wait) && budget < most && canvas.width < vw * Math.min(devicePixelRatio, 2) - 1) { grew = true; set(size() * clamp(15 / mean, 1.3, 3)); }
      }
    };
    const frame = now => {
      raf = requestAnimationFrame(frame); began = performance.now();
      const ms = before ? now - before : 16; before = now; usual += (Math.min(ms, 100) - usual) * .1;
      if (stale) { resize(); stale = false; }
      const n = (trying ? ms : usual) > 25 ? 2 : 1, dt = trying ? 1e-4 : Math.min(ms / 1000 || .016, n * .0215) / n;       // one late picture isn't made up for: that would make the next one late too
      for (let i = 0; i < n; i++) step(dt);
      paint();
      (trying ? rehearse : pace)(ms);
    };

    addEventListener('resize', () => { stale = true; });
    const point = e => { mouse.cx = e.clientX; mouse.cy = e.clientY; [visitor.tx, visitor.ty] = toTank(e.clientX, e.clientY); if (e.pointerType === 'mouse') { tilt.tx = e.clientX / vw * 2 - 1; tilt.ty = 1 - e.clientY / vh * 2; } };
    addEventListener('pointermove', e => { point(e); if (!visitor.on && (e.pointerType === 'mouse' || e.buttons)) lands(visitor); mouse.on = e.pointerType === 'mouse'; }, { passive: true });
    addEventListener('pointerdown', e => {
      if (e.button) return; point(e); if (!visitor.on) lands(visitor); const [x, y] = spot(e.clientX, e.clientY);
      if (Math.hypot(x / 1.12, y / 1.10) < 1) { pull.press = true; pull.x = x; pull.y = y; }
    }, { passive: true });
    addEventListener('pointerup', e => {                 // a click makes the liquid well up, and the logo softens and sets again
      if (e.button) return; point(e); [tap.x, tap.y] = [visitor.tx, visitor.ty]; tap.z = 15; visitor.r = .034;
      if (pull.press) { [hit.x, hit.y] = spot(e.clientX, e.clientY); hit.age = 0; jelly.v += 2.4; wob.v += rand(1.1, 1.7) * (Math.random() < .5 ? -1 : 1); pull.press = false; }
      if (e.pointerType !== 'mouse') { visitor.on = mouse.on = false; }
    });
    addEventListener('pointercancel', () => { visitor.on = mouse.on = pull.press = false; });
    root.addEventListener('pointerleave', () => { visitor.on = mouse.on = pull.press = false; tilt.tx = tilt.ty = 0; });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); });
    root.classList.add('try'); box.append(canvas); flood([F, H], 1); fill.fill(9);
    raf = requestAnimationFrame(frame);
  };

  // Wait for the shaders without blocking the page, where the browser allows it.
  const shape = new Image(), ext = gl.getExtension('KHR_parallel_shader_compile');
  const wait = () => !ext || Object.values(P).every(x => gl.getProgramParameter(x.p, ext.COMPLETION_STATUS_KHR)) ? start(shape) : setTimeout(wait, 30);
  shape.onload = wait; shape.onerror = still; shape.src = box.dataset.word;
})();
