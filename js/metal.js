// The liquid metal: HC Agency's logo behind the page, crossed by a beam of light,
// and the five drops of the launch places. The scroll itself melts one shape,
// carries the liquid to the other side and sets it into the next one, so the
// metal moves as fast or as slowly as the page does. Nothing runs on a loop: the
// sway, the ripples, the loose drops and the splashes are drawn at random on each
// visit. Still pictures stand in where this is too slow or unwanted.
(() => {
  const box = document.querySelector('.metal'), seats = document.querySelector('.seats');
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const small = Math.min(screen.width, screen.height) < 700;

  // ---------- Motion ----------
  const covered = () => document.body.classList.contains('nav-open');   // the phone menu is open: the metal rests behind its glass
  const seed = Math.random() * 900, rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  // A smooth line through random points, between -1 and 1. Each track is another line.
  const point = i => { const s = Math.sin(i * 127.1 + seed) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const wander = (t, track) => { const i = Math.floor(t), f = t - i, k = f * f * f * (f * (f * 6 - 15) + 10); return mix(point(i + track * 71), point(i + 1 + track * 71), k); };
  const near = (dt, speed) => 1 - Math.exp(-dt * speed);
  // A spring that never overshoots, exact for any time step.
  const follow = (s, to, w, dt) => { const a = s.x - to, b = s.v + w * a, e = Math.exp(-w * dt); s.x = to + (a + b * dt) * e; s.v = (s.v - w * b * dt) * e; };
  // One that does, for the wobble: w is its speed, z how soon it calms down.
  const wobble = (s, w, z, dt) => { const n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-w * w * s.x - 2 * z * w * s.v) * h; s.x += s.v * h; } };

  // Shared by both pictures: noise, soft joins, and the studio the metal reflects.
  const TOOLS = `precision highp float;
uniform vec2 uRes, uMouse;
uniform float uT, uSide;

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return .5*noise(p)+.25*noise(p*2.03+7.1)+.125*noise(p*4.1+3.7)+.0625*noise(p*8.2+1.3); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float sabs(float x){ return sqrt(x*x+.003); }
`;
  const STUDIO = `const vec3 DEEP=vec3(.12,.30,1.), ICE=vec3(.80,.90,1.), SKY=vec3(.22,.66,1.);   // the light, left to right: --g1 to --g2 in site.css
float on;                                              // how much of the light has arrived

vec3 env(vec3 r, float k, float s){                    // the studio the metal reflects; s: how much of it one point of the screen covers
  s=min(s,.5)*.5; float w=.11*sin(r.x*3.4+uT*.35)+.04*sin(r.x*7.-uT*.5+r.z*3.);
  float y=r.y+w;
  vec3 c=vec3(.004,.006,.014);
  c+=mix(vec3(.80,.90,1.),vec3(.012,.04,.14),smoothstep(.0,.30+s,y))*smoothstep(-.02-s,.03+s,y)*(1.-.8*smoothstep(.2,.9,y))*mix(.42,1.,on);
  c+=vec3(.02,.05,.14)*smoothstep(-.9,-.3,y)*smoothstep(.0,-.25,y);
  c+=vec3(1.)*3.0*smoothstep(.66-s,.88+s,y)*smoothstep(.8,.25,abs(r.x+.1))*k*mix(.25,1.,on);
  c+=ICE*2.4*.05/(.05+s)*smoothstep(.09+s,.01-s,abs(r.x-.58+.25*w))*smoothstep(.95,.3,abs(r.y))*k*mix(.4,1.,on);
  c+=DEEP*2.6*pow(max(dot(r,normalize(vec3(-.80,-.44*uSide,.28))),0.),10.)*smoothstep(0.,.55,on);
  c+=SKY*2.6*pow(max(dot(r,normalize(vec3(.85,.30*uSide,-.05))),0.),7.)*mix(.18,1.,smoothstep(.45,1.,on));
  return c;
}
`;

  // The big metal, shared by the two passes that look for it. uMix says how much
  // of the shape before, of the liquid and of the shape after there is.
  const SCENE = TOOLS + `uniform mat3 uTurn;
uniform vec4 uDrop[7], uPhase;                         // loose drops: place and size; slow phases for the waves
uniform vec3 uMix, uFlow, uPull, uHit;                 // uFlow: which way each shape runs, and the size of the one that sets; uPull: the mouse and its strength; uHit: the last click and its age
uniform vec2 uShift, uWake;                            // uWake: how far it stretches along its way, and how much it wobbles
uniform float uScale, uA, uB, uMid, uSeed, uRip, uRoom, uStep;

// Flat outlines, one per shape.
float slab(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a, d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float bar(vec2 p, vec2 b){ return smax(sabs(p.x)-b.x-.02, abs(p.y)-b.y, .17); }
float mark(vec2 p){                                    // 0: the HC logo
  float a=bar(p-vec2(-.788,0.),vec2(.212,1.));
  float b=bar(p,vec2(.20,.635));
  float c=smax(abs(p.x-.386)-.40, sabs(p.y)-.215, .12);
  float d=bar(p-vec2(.788,0.),vec2(.212,1.));
  return min(a, smin(smin(b,c,.13),d,.13));
}
float brand(vec2 p){                                   // 1: the registered mark
  float o=abs(length(p)-.90)-.125;
  float stem=seg(p,vec2(-.24,.43),vec2(-.24,-.45));
  float bowl=abs(slab(p-vec2(.0,.20),vec2(.255,.235),.23));
  float leg=seg(p,vec2(.03,-.04),vec2(.29,-.45));
  return min(o, smin(smin(stem,bowl,.05),leg,.05)-.115);
}
float edge(vec2 p, vec2 a, vec2 b, inout float s){ vec2 e=b-a, w=p-a; bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; return seg(p,a,b); }
float cursor(vec2 p){                                  // 2: the pointer
  vec2 A=vec2(-.78,.84), B=vec2(.88,.16), C=vec2(.16,-.10), D=vec2(-.10,-.84); float s=1.;
  float d=edge(p,A,B,s); d=min(d,edge(p,B,C,s)); d=min(d,edge(p,C,D,s)); d=min(d,edge(p,D,A,s));
  return s*d-.13;
}
float heart(vec2 p){                                   // 3: the like
  p=p/1.62+vec2(0.,.56); p.x=sabs(p.x)-.02;
  vec2 q; if(p.y+p.x>1.) return (length(p-vec2(.25,.75))-.35355)*1.62;
  q=p-vec2(0.,1.); vec2 r=p-.5*max(p.x+p.y,0.);
  return sqrt(min(dot(q,q),dot(r,r)))*sign(p.x-p.y)*1.62;
}
float bubble(vec2 p){                                  // 4: the message
  float s=slab(p-vec2(0.,.14), vec2(.98,.68), .46);
  vec2 q=rot(-.62)*(p-vec2(-.52,-.62)); return smin(s, slab(q, vec2(.12,.30), .11), .30);
}
float cup(vec2 p){                                     // 5: the cup, for cafés and restaurants
  vec2 q=p-vec2(-.17,.20); q.x/=.90+.20*q.y;
  float b=slab(q, vec2(.70,.60), .30);
  float h=abs(length((p-vec2(.65,.23))*vec2(1.,.94))-.275)-.085;
  float s=slab(p-vec2(-.10,-.70), vec2(.98,.105), .105);
  return min(smin(b,h,.10),s);
}

float bump(vec2 p, vec2 c, float k){ p-=c; return exp(-dot(p,p)*k); }
float solid(float f, vec3 p){
  vec2 q=p.xy; float z=abs(p.z);
  if(f<.5) return smax(mark(q),z-.21,.30);
  if(f<1.5) return smax(brand(q),z-.17,.22);
  if(f<2.5) return smax(cursor(q),z-.10-.22*bump(q,vec2(-.14,.20),2.2),.17);
  if(f<3.5) return smax(heart(q),z-.12-.24*(bump(q,vec2(-.40,.30),3.)+bump(q,vec2(.40,.30),3.))-.20*bump(q,vec2(0.,-.25),2.4),.26);
  if(f<4.5) return smax(bubble(q),z-.12-.26*bump(q*vec2(.8,1.),vec2(0.,.14),1.7),.26);
  return smax(cup(q),z-.10-.30*bump(q*vec2(1.,.9),vec2(-.17,.18),1.9),.20);
}
float liquid(vec3 p){                                  // the metal on its way, in one of four ways
  float len=abs(uWake.x), way=uWake.x<0.?-1.:1., x=p.x*way, d;
  float wave=sin(p.x*4.2-uPhase.z)*sin(p.y*4.6+uPhase.w)+.6*sin(p.y*7.3-uPhase.w+p.x*3.);
  p.y+=.22*len*sin(x*2.1+uPhase.z*1.3)*smoothstep(.5,-1.2,x);
  p.yz*=1.+.9*len*smoothstep(.2,-1.2*len-.3,x);        // a full head and a thin tail
  p.x=way*(x-clamp(x,-1.1*len,.15*len));
  if(uMid<.5){ vec2 q=vec2(length(p.xy*vec2(1.,1.06))-.60,p.z); d=length(q)-.285; }
  else if(uMid<1.5) d=length(p*vec3(.94,1.08,1.16))-.70;
  else if(uMid<2.5){ vec2 o=.40*vec2(cos(uPhase.z*.35),sin(uPhase.z*.35)); d=smin(length(p-vec3(o,.08))-.55,length(p+vec3(o,.08))-.45,.42); }
  else { p.xy=mat2(.8,-.6,.6,.8)*p.xy; d=length(p*vec3(.74,1.42,1.2))*.86-.60; }
  return d+.05*wave+.10*len;
}
vec3 flow(vec3 p, float m, float up){                  // columns of the shape sink as it melts, and rise as it sets
  float k=m*m; p.y+=up*k*(.30+.42*sin(p.x*4.1+uSeed)*cos(p.x*2.2+uSeed*.6));
  p.x+=k*.24*sin(p.y*2.7+uSeed*1.7); return p;
}
float map(vec3 w){
  vec3 p=w;
  vec2 h=uPull.xy-w.xy; float near=uPull.z*exp(-dot(h,h)*2.2), d=0.;
  p.xy-=h*near*.38;                                    // the mouse draws the metal towards itself
  p.xy*=vec2(1.+uWake.y,1.-uWake.y);
  vec3 o=uTurn*vec3(p.x/(1.+.45*abs(uWake.x)),p.yz);
  o.x+=.010*sin(o.y*2.6+uPhase.x)+uRip*.020*sin(o.y*4.+uPhase.y);
  o.z+=.020*sin(o.x*2.3+o.y*1.9+uPhase.y);
  if(uMix.x>.001) d+=uMix.x*(uMix.x<.999?solid(uA,flow(o,1.-uMix.x,uFlow.x)):solid(uA,o));
  if(uMix.z>.001){ float g=uFlow.z; d+=uMix.z*(uMix.z<.999?solid(uB,flow(o/g,1.-uMix.z,uFlow.y))*g:solid(uB,o)); }
  if(uMix.y>.001) d+=uMix.y*liquid(p);
  d-=.16*uMix.y*(1.-uMix.y);
  d+=.0045*sin(o.y*8.+uPhase.x+o.x*3.)*sin(o.x*7.-uPhase.y)-near*.06;
  for(int i=0;i<7;i++){ vec4 b=uDrop[i]; if(b.w>-.75) d=smin(d,length(w-b.xyz)-b.w,max(1.7*b.w,.004)); }
  if(uHit.z<1.8){                                      // a click sends a ring outwards
    float r=length(w.xy-uHit.xy)-1.8*uHit.z; d+=.024*sin(r*12.)*exp(-r*r*6.)*exp(-uHit.z*2.2)*smoothstep(1.8,1.,uHit.z)*smoothstep(0.,.14,uHit.z);
  }
  return d;
}
vec3 ray(vec2 at){ vec2 uv=(at-.5*uRes)/uRes.y; return normalize(vec3((uv-uShift)/uScale,-2.6)); }
const vec3 EYE=vec3(0.,0.,6.);
`;

  // First pass, one point for each block of 4 x 4: how far a ray can go before it
  // meets the metal, and how close the metal is. The third pass starts from there.
  const FIND = SCENE + `
void main(){
  vec3 rd=ray(gl_FragCoord.xy*4.); float b=dot(EYE,rd), disc=b*b-dot(EYE,EYE)+uRoom, cone=4.4/(uRes.y*uScale*2.6);
  float gone=0., near=clamp(map(EYE-rd*EYE.z/rd.z),0.,2.), t=3.;   // near: for the glow, measured on the plane the metal stands on
  if(disc>0.){
    t=-b-sqrt(disc); float far=-b+sqrt(disc); gone=1.;
    for(int i=0;i<56;i++){ float d=map(EYE+rd*t); if(d<t*cone) break; t+=max(d-t*cone,.004)*uStep; if(t>far){ gone=0.; break; } }
  }
  float k=clamp((t-.03)/12.,0.,1.)*255.; gl_FragColor=vec4(floor(k)/255.,fract(k),near*.5,gone);
}`;

  // Second pass, at half size because it has no hard edge: the beam of light.
  const BEAM = TOOLS + `uniform vec2 uShift; uniform float uScale, uIn, uFlash;
` + STUDIO + `
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-.5*uRes)/uRes.y; vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3((uv-uShift)/uScale,-2.6));
  vec3 BD=vec3(.905,.375*uSide,-.2), U=normalize(BD), N=normalize(cross(U,vec3(.12*uSide,.25,1.))), V=cross(N,U);
  float tp=-dot(ro,N)/dot(rd,N); vec3 P=ro+rd*tp; float u=dot(P,U), v=dot(P,V), side=step(0.,tp);
  float head=mix(-4.2,6.5,uIn*uIn*(3.-2.*uIn)), lit=smoothstep(head,head-1.4,u);
  v+=.22*sin(u*.8-uT*.25)+.08*sin(u*1.9+uT*.4);
  float wd=.30+.12*abs(u), body=exp(-v*v/(wd*wd));
  float lines=fbm(vec2(v*5.5+u*.12,u*.35-uT*.22)), fine=fbm(vec2(v*22.,u*.5-uT*.35));
  float I=body*(.2+3.2*lines*lines+.7*fine*fine)*exp(-abs(u)*.30);
  float w2=.85+.42*abs(u), veil=exp(-v*v/(w2*w2)), loose=noise(vec2(v*3.2-u*.25,u*.22-uT*.10));
  I+=veil*pow(loose,3.)*.42*exp(-abs(u)*.34)*smoothstep(.2,1.2,abs(u));
  I*=lit*(1.+1.6*exp(-pow((u-head+1.2)*1.6,2.))*(1.-uIn)+uFlash);
  vec3 lc=mix(mix(DEEP,ICE,smoothstep(-1.6,-.1,u)),SKY,smoothstep(.1,1.9,u));
  vec3 sheet=(lc*I*1.35+vec3(1.)*exp(-v*v*60.)*exp(-u*u*.7)*.9*lit)*side;
  gl_FragColor=sqrt(clamp(vec4(sheet,I)*.25,0.,1.));
}`;

  // Third pass, at full size: the metal, lit by the studio and by the beam.
  const DRAW = SCENE + STUDIO + `uniform sampler2D uFind, uBeam; uniform vec2 uFindRes; uniform float uIn;
float close(vec2 c){ return texture2D(uFind,(c+.5)/uFindRes).b*2.; }
void main(){
  on=smoothstep(.30,.72,uIn);
  vec3 rd=ray(gl_FragCoord.xy); vec4 seen=texture2D(uFind,(floor(gl_FragCoord.xy*.25)+.5)/uFindRes);
  vec3 BD=vec3(.905,.375*uSide,-.2), U=normalize(BD), N=normalize(cross(U,vec3(.12*uSide,.25,1.))), V=cross(N,U);
  float tH=1e5, px=1.3/(uRes.y*uScale*2.6), cov=0.; vec3 metal=vec3(0.);
  if(seen.a>.5){
    float t=(floor(seen.r*255.+.5)+seen.g)/255.*12., tn=t, rn=1e3;
    for(int i=0;i<STEPS;i++){ float d=map(EYE+rd*t), q=d/t; if(q<rn){rn=q;tn=t;} if(d<.0008){rn=0.;break;} if(t>8.6) break; t+=d*uStep; }
    cov=1.-smoothstep(px*.25,px*1.25,rn);
    if(cov>0.){
      tH=tn; vec3 p=EYE+rd*tn, n=vec3(0.); float s=max(.0018,px*2.4), bend=-4.*map(p);
      for(int i=0;i<4;i++){ vec3 e=i==0?vec3(1.,-1.,-1.):i==1?vec3(-1.,-1.,1.):i==2?vec3(-1.,1.,-1.):vec3(1.); float d=map(p+e*s); n+=e*d; bend+=d; }
      n=normalize(n); bend=abs(bend)/(2.*s*s)*px*tn*.77;  // how much the metal turns from one point of the screen to the next
      vec3 r=reflect(rd,n);
      float nv=max(dot(-rd,n),0.), f=pow(1.-nv,3.), occ=clamp(map(p+r*.28+n*.02)/.24,0.,1.);
      metal=env(r,smoothstep(.36,.62,nv),bend)*mix(.22,1.,occ)*vec3(.95,.97,1.)*(.05+.95*smoothstep(.0,.27,nv))+f*vec3(.02,.04,.10);
      float du=dot(p,U), dv=dot(p,V), dn=dot(p,N);     // where the light touches the metal
      metal+=mix(DEEP,SKY,smoothstep(-.5,.7,du))*exp(-dn*dn*9.)*exp(-dv*dv*5.)*.30*(1.-nv*.6)*on;
    }
  }
  vec4 beam=texture2D(uBeam,gl_FragCoord.xy/uRes); beam*=beam*4.;
  float front=smoothstep(-.10,.16,tH+dot(EYE,N)/dot(rd,N));
  vec3 col=mix(beam.rgb,metal*exp(-front*beam.a*.8)+beam.rgb*front,cov);
  vec2 uv=((gl_FragCoord.xy-.5*uRes)/uRes.y-uShift)/uScale, ud=normalize(BD.xy); float al=dot(uv,ud), ac=dot(uv,vec2(-ud.y,ud.x));
  col+=mix(DEEP,SKY,smoothstep(-.5,.5,al))*.16*exp(-ac*ac*26.)*exp(-al*al*1.6)*on;
  vec2 g=gl_FragCoord.xy*.25-.5, c=floor(g); g-=c;     // a glow around the metal
  float near=mix(mix(close(c),close(c+vec2(1.,0.)),g.x),mix(close(c+vec2(0.,1.)),close(c+1.),g.x),g.y);
  col+=mix(DEEP,SKY,smoothstep(-.35,.25,uv.x))*.13*(exp(-near*4.5)-.0001)*(1.-cov)*smoothstep(1.95,1.2,near)*mix(.15,1.,on);
  col=1.-exp(-col*1.25); col=pow(col,vec3(.92));
  col+=(hash(gl_FragCoord.xy+fract(uT))-.5)/128.;
  gl_FragColor=vec4(col,1.);
}`;

  // Last pass: softens the stair-steps along the edges (FXAA).
  const SOFT = `precision mediump float;
uniform sampler2D uPic; uniform vec2 uPx;
vec3 at(vec2 o){ return texture2D(uPic,(gl_FragCoord.xy+o)*uPx).rgb; }
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){
  vec3 m=at(vec2(0.)); float a=lum(at(vec2(-1.,-1.))), b=lum(at(vec2(1.,-1.))), c=lum(at(vec2(-1.,1.))), d=lum(at(vec2(1.,1.))), e=lum(m);
  float lo=min(e,min(min(a,b),min(c,d))), hi=max(e,max(max(a,b),max(c,d)));
  if(hi-lo<max(.06,hi*.16)){ gl_FragColor=vec4(m,1.); return; }
  vec2 g=vec2(c+d-a-b,a+c-b-d);
  g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.);
  vec3 A=.5*(at(-g/6.)+at(g/6.)), B=.5*A+.25*(at(-g*.5)+at(g*.5)); float l=lum(B);
  gl_FragColor=vec4(l<lo||l>hi?A:B,1.);
}`;

  // The five drops. Each point of the picture only draws the drop closest to it.
  const DROPS = TOOLS + `uniform vec3 uAt[5];                                   // where each drop is, and its size in pixels
uniform vec4 uFeel[5], uTap[5], uLobe[5], uSat[8];     // the mouse, its strength and the wobble; the last click, its age and the light;
vec4 feel, tap, lobe; float who;                       // two lobes that wander; drops thrown out by a click, with their owner
float map(vec3 w){
  vec2 h=feel.xy-w.xy; float near=feel.z*exp(-dot(h,h)*1.1);
  vec3 p=w; p.xy-=h*near*.36; p.xy*=vec2(1.+feel.w,1.-feel.w);
  float d=length(p*vec3(1.-.08*sin(who*1.7),1.+.10*sin(who*2.1),1.))-.74;
  d=smin(d,length(p-vec3(lobe.xy,.1))-.42,.50);
  d=smin(d,length(p-vec3(lobe.zw,0.))-.44,.55);
  d+=.014*sin(p.y*5.+who*2.+p.x*3.+uT*1.1)*sin(p.x*4.-who-uT*.8)-near*.05;
  if(tap.z<1.8){ float r=length(w.xy-tap.xy)-1.9*tap.z; d+=.022*sin(r*12.)*exp(-r*r*6.)*exp(-tap.z*2.2)*smoothstep(1.8,1.,tap.z)*smoothstep(0.,.14,tap.z); }
  for(int i=0;i<8;i++){ vec4 b=uSat[i]; if(abs(floor(b.w)-who)<.5) d=smin(d,length(w-b.xyz)-fract(b.w),.26); }
  return d;
}
` + STUDIO + `
void main(){
  float best=1e9; vec3 at=vec3(0.);
  for(int i=0;i<5;i++){ float l=length(gl_FragCoord.xy-uAt[i].xy); if(l<best){ best=l; at=uAt[i]; feel=uFeel[i]; tap=uTap[i]; lobe=uLobe[i]; who=float(i)+1.; } }
  on=1.;
  vec2 uv=(gl_FragCoord.xy-at.xy)/at.z/2.3077;
  vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3(uv,-2.6)); float b=dot(ro,rd), disc=b*b-dot(ro,ro)+2.4;
  if(disc<0.){ gl_FragColor=vec4(0.); return; }
  float t=-b-sqrt(disc), far=-b+sqrt(disc), tn=t, rn=1e3, px=1.3/(at.z*6.);
  for(int i=0;i<44;i++){ float d=map(ro+rd*t), q=d/t; if(q<rn){rn=q;tn=t;} if(d<.001){rn=0.;break;} if(t>far) break; t+=d*.80; }
  float cov=1.-smoothstep(px*.25,px*1.25,rn);
  if(cov<=0.){ gl_FragColor=vec4(0.); return; }
  vec3 p=ro+rd*tn; vec2 e=vec2(1.,-1.)*max(.002,.5/at.z); float m0=map(p+e.xyy), m1=map(p+e.yyx), m2=map(p+e.yxy), m3=map(p+e.xxx);
  float bend=abs(m0+m1+m2+m3-4.*map(p))/(2.*e.x*e.x)/at.z; vec3 n=normalize(e.xyy*m0+e.yyx*m1+e.yxy*m2+e.xxx*m3), r=reflect(rd,n); r.xy+=uMouse*vec2(-.16,-.10);
  float nv=max(dot(-rd,n),0.), occ=clamp(map(p+r*.28+n*.02)/.24,0.,1.);
  vec3 c=env(r,smoothstep(.36,.62,nv),bend)*mix(.22,1.,occ)*vec3(.95,.97,1.)*(.05+.95*smoothstep(.0,.27,nv))+pow(1.-nv,3.)*vec3(.02,.05,.13);
  c*=1.+(tap.z<1.8?1.1*exp(-tap.z*4.)*(1.-exp(-tap.z*22.)):0.); c=1.-exp(-c*1.25); c=pow(c,vec3(.92))*tap.w;
  gl_FragColor=vec4(c*cov,cov);
}`;

  // ---------- Drawing ----------
  const context = alpha => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { antialias: false, alpha, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    return gl && { canvas, gl };
  };
  const program = (gl, frag) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    return p;
  };
  const names = (gl, p, list) => Object.fromEntries(list.map(n => [n, gl.getUniformLocation(p, n)]));
  const sheet = gl => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  };
  // Wait for a shader without blocking the page, where the browser allows it.
  const ready = (gl, list, then) => {
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    const wait = () => !ext || list.every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) ? then() : setTimeout(wait, 30);
    wait();
  };
  const texture = (gl, unit, filter) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [['MIN_FILTER', filter], ['MAG_FILTER', filter], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    const pad = gl.createFramebuffer();
    return { unit, pad, w: 1, h: 1, size(w, h) {
      this.w = w; this.h = h; gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pad); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    } };
  };
  // Draw fewer points when frames keep coming late. As long as that never happened,
  // try a few more now and then, up to the real pixels of the screen. If fewer points
  // don't help, the browser itself holds the frames back (to save a battery, say):
  // the picture gets all its points again and keeps them.
  const pace = (size, set, least, stop) => {
    let slow = 0, count = 0, first = 0, tries = 0, full = 0, done = false;
    return { rest: () => { count = slow = 0; }, tick: raw => {
      if (++count > 10 && raw < 400) slow = slow ? slow * .95 + raw * .05 : raw;
      if (done || count < 71) return;
      if (slow > 20.5) {
        if (!tries++) { first = slow; full = size(); }
        if (tries > 3 && slow > first * .93) { done = true; set(full); }
        else if (size() * .75 < least()) { done = true; stop(); }
        else set(size() * .75);
      } else if (!tries && count > 240 && slow < 17.3) { if (!set(size() * 1.3)) done = true; }
      else return;
      count = slow = 0;
    } };
  };

  // ---------- The big shapes ----------
  const big = () => {
    const wins = [...document.querySelectorAll('[data-form]')].filter(el => el !== box);
    const swings = wins.some(el => el.dataset.side);
    let vw = 0, vh = 0, places = [];
    const wide = () => vw / vh > 1.05;

    // Where the metal sits: right or left on a wide screen, on top of a tall one.
    const pose = (h, side) => {
      const a = vw / vh, k = Math.min(1, h / vh);
      return wide()
        ? { x: side * Math.min(.32, a * .5 - .30), y: (1 - k) * .5, s: .78 * (.35 + .65 * k), side }
        : { x: swings ? side * a * .08 : 0, y: a > .55 ? .165 : .205, s: Math.min(.52, a * .80), side };   // tablets, then phones
    };
    const measure = () => {
      vw = root.clientWidth; vh = box.clientHeight || innerHeight;
      places = wins.map(el => { const r = el.getBoundingClientRect(); return { form: +el.dataset.form, top: r.top + scrollY, h: r.height, pose: pose(r.height, el.dataset.side === 'left' ? -1 : 1) }; });
    };

    // Where the page is, as a number: 1.4 is 40% of the way from the second shape to
    // the third. The metal crosses while one text leaves at the top and the next one
    // arrives at the bottom. On a tall screen the text ends up in front of it, so the
    // light goes down as the section moves up.
    let at = 0;
    const part = (p, y) => wide() ? clamp((.92 - (p.top - y) / vh) / .80) : clamp((.62 - (p.top - y) / vh) / .40);
    const where = () => {
      const y = scrollY; let seen = false, lit = 1;
      places.forEach((p, i) => { if (p.top >= y + vh || p.top + p.h <= y) return; at = seen ? i - 1 + Math.max(at - i + 1, part(p, y)) : i; seen = true; });
      const i = Math.round(at), p = places[i], prev = places[i - 1];
      if (!wide()) {
        lit = 1 - .78 * clamp(((y - p.top) / vh - .04) / .24);
        if (prev && Math.abs(prev.top + prev.h - p.top) < 4) lit = Math.min(lit, .22 + .78 * clamp((y + vh * .42 - p.top) / (vh * .2)));
      }
      return { at, seen, lit };
    };
    const place = i => places[clamp(i, 0, places.length - 1)];
    const poseAt = v => { const i = Math.floor(v), a = place(i).pose, b = place(i + 1).pose, k = ease(v - i); return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), s: mix(a.s, b.s, k), side: mix(a.side, b.side, k) }; };

    let glow = '';
    const dim = v => { v = v.toFixed(2); if (v !== glow) box.style.opacity = glow = v; };

    const still = () => {
      box.classList.add('still'); box.classList.remove('live'); root.classList.remove('on-metal');
      const old = box.querySelector('canvas'); if (old) setTimeout(() => old.remove(), 800);   // it fades out over the picture
      const set = () => { const w = where(), p = place(Math.round(w.at)); dim(w.lit); box.dataset.form = p.form; if (swings) box.dataset.side = p.pose.side < 0 ? 'left' : 'right'; box.classList.toggle('low', p.pose.y > 0 && wide()); };
      measure(); set();
      addEventListener('scroll', set, { passive: true });
      addEventListener('resize', () => { measure(); set(); });
    };
    if (calm) return still();
    const c = context(false);
    if (!c) return still();
    const { canvas, gl } = c;
    const find = program(gl, FIND), beam = program(gl, BEAM), draw = program(gl, DRAW.replace('STEPS', small ? '24' : '34')), soft = program(gl, SOFT);

    ready(gl, [find, beam, draw, soft], () => {
      if ([find, beam, draw, soft].some(p => !gl.getProgramParameter(p, gl.LINK_STATUS))) return still();
      sheet(gl);
      const pic = texture(gl, 0, 'LINEAR'), found = texture(gl, 1, 'NEAREST'), light2 = texture(gl, 2, 'LINEAR');
      const scene = ['uRes', 'uShift', 'uScale', 'uSide', 'uT', 'uTurn', 'uDrop', 'uPhase', 'uMix', 'uFlow', 'uPull', 'uHit', 'uWake', 'uA', 'uB', 'uMid', 'uSeed', 'uRip', 'uRoom', 'uStep'];
      const uFind = names(gl, find, scene), uDraw = names(gl, draw, [...scene, 'uIn', 'uFind', 'uBeam', 'uFindRes']), uBeam = names(gl, beam, ['uRes', 'uShift', 'uScale', 'uSide', 'uT', 'uIn', 'uFlash']), uSoft = names(gl, soft, ['uPic', 'uPx']);

      const size = (w, h) => { canvas.width = w; canvas.height = h; pic.size(w, h); found.size(Math.ceil(w / 4), Math.ceil(h / 4)); light2.size(Math.ceil(w / 2), Math.ceil(h / 2)); };
      const most = small ? 1300e3 : 3400e3;
      let budget = most;                               // points drawn per frame
      const resize = () => {
        measure();
        let q = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (vw * vh)));
        if (q < devicePixelRatio && q > devicePixelRatio * .9) q = devicePixelRatio;   // a real pixel is sharper than nearly one
        size(Math.round(vw * q), Math.round(vh * q));
      };

      let raf = 0, before = 0, t = 229, since = 0, shown = false, away = false, idle = 9, lastY = scrollY, stale = false;
      let light = root.classList.contains('seen') ? 1 : 0, lit = 1, rip = 0, kind = Math.floor(rand(0, 4)), rest = 0, settle = 0, fate = rand(0, 6), quiet = true, base = .52;
      const at0 = v => ({ x: v, v: 0 });
      const go = at0(0), X = at0(0), Y = at0(0), S = at0(1), side = at0(1), wake = at0(0), jelly = at0(0), wob = at0(0), phase = [rand(0, 6), rand(0, 6), rand(0, 6), rand(0, 6)];
      const mouse = { cx: 0, cy: 0, on: false, press: false, x: 0, y: 0, z: 0, sx: 0, sy: 0, tx: 0, ty: 0 }, hit = { x: 0, y: 0, age: 9 };
      const now = { mix: [1, 0, 0], flow: [0, 0, 1], a: 0, b: 0, room: 2.6, step: .8, turn: new Float32Array(9), drops: new Float32Array(28) };

      // Loose drops. Three live around the metal, sink into it now and then and come
      // out somewhere else. Four more appear when it runs or when it is clicked.
      const loose = [2.7, .34, -1.9].map((angle, i) => ({ p: [.5 * Math.cos(angle), .5 * Math.sin(angle), 0], v: [0, 0, 0], r: 0, size: [.07, .095, .05][i], angle, out: true, wait: rand(6, 16), w: rand(3.2, 5) }));
      const trail = [.17, .13, .10, .07].map((size, i) => ({ p: [0, 0, 0], v: [0, 0, 0], r: 0, size, life: 0, w: 5.4 - i * .8 }));
      const swim = dt => {
        const run = clamp((Math.abs(wake.x) - .07) / .4);
        loose.forEach((d, i) => {
          if ((d.wait -= dt) < 0) { d.out = !d.out; d.wait = d.out ? rand(8, 20) : rand(1.4, 2.6); if (d.out) { d.angle = rand(0, 6.28); d.size = rand(.045, .10); } }
          const g = d.angle + .9 * wander(t * .06, 20 + i), far = d.out ? 1 + .06 * wander(t * .1, 30 + i) : .5, up = Math.sin(g), home = [1.38 * far * Math.cos(g), (up < 0 && !wide() ? .9 : 1.3) * far * up, .12 * wander(t * .13, 40 + i)];   // on a phone they keep clear of the text below
          for (let k = 0; k < 3; k++) { const s = { x: d.p[k], v: d.v[k] }; follow(s, home[k], d.out ? d.w : 1.9, dt); d.p[k] = s.x; d.v[k] = s.v; }
          d.r += ((d.out ? d.size : 0) - d.r) * near(dt, d.out ? 1.6 : 1.1);
        });
        trail.forEach((d, i) => {
          if (d.life > 0) {                            // thrown out by a click: it flies, slows down and falls back in
            d.life -= dt;
            for (let k = 0; k < 3; k++) { d.v[k] += (-7.5 * (d.p[k] - d.home[k]) - 1.5 * d.v[k]) * dt; d.p[k] += d.v[k] * dt; }
            d.r += ((d.life > .25 ? d.big : 0) - d.r) * near(dt, d.life > .25 ? 14 : 7);
            return;
          }
          const home = [0, .16 * wander(t * .9, 50 + i), .1 * wander(t * .7, 60 + i)];
          for (let k = 0; k < 3; k++) { const s = { x: d.p[k], v: d.v[k] }; follow(s, home[k], d.w, dt); d.p[k] = s.x; d.v[k] = s.v; }
          d.r += (d.size * run - d.r) * near(dt, 9);
        });
        let far = 1.6 + 1.15 * Math.abs(wake.x);
        [...loose, ...trail].forEach((d, i) => { const r = d.r - .8 * Math.exp(-90 * d.r); now.drops.set([...d.p, r], i * 4); if (r > -.75) far = Math.max(far, Math.hypot(d.p[0], d.p[1], d.p[2]) + r + .3); });
        now.room = Math.min(far, 4.4) ** 2;
      };
      const splash = () => trail.forEach(d => {
        const g = rand(0, 6.28), v = rand(2.2, 4);
        d.p = [hit.x, hit.y, .2]; d.home = [hit.x * .5, hit.y * .5, 0]; d.v = [Math.cos(g) * v, Math.sin(g) * v, rand(-.2, .9)]; d.big = rand(.06, .15); d.life = rand(1, 1.5);
      });

      // Three turns in one matrix: roll, then yaw, then pitch.
      const turn = (yaw, pitch, roll) => {
        const [a, b, c, d, e, f] = [Math.cos(roll), Math.sin(roll), Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
        now.turn.set([c * a, -e * b - f * d * a, f * b - e * d * a, c * b, e * a - f * d * b, -f * a - e * d * b, d, f * c, e * c]);
      };

      const paint = () => {
        const w = canvas.width, h = canvas.height, pass = (p, to, tw, th) => { gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, tw, th); };
        const tell = u => {
          gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uShift, X.x, Y.x); gl.uniform1f(u.uScale, S.x); gl.uniform1f(u.uSide, side.x); gl.uniform1f(u.uT, t);
          gl.uniformMatrix3fv(u.uTurn, false, now.turn); gl.uniform4fv(u.uDrop, now.drops); gl.uniform4fv(u.uPhase, phase); gl.uniform3fv(u.uMix, now.mix); gl.uniform3fv(u.uFlow, now.flow);
          gl.uniform3f(u.uPull, mouse.x, mouse.y, mouse.z); gl.uniform3f(u.uHit, hit.x, hit.y, hit.age); gl.uniform2f(u.uWake, wake.x, wob.x);
          gl.uniform1f(u.uA, now.a); gl.uniform1f(u.uB, now.b); gl.uniform1f(u.uMid, kind); gl.uniform1f(u.uSeed, fate); gl.uniform1f(u.uRip, rip); gl.uniform1f(u.uRoom, now.room); gl.uniform1f(u.uStep, now.step);
        };
        pass(beam, light2.pad, light2.w, light2.h);
        gl.uniform2f(uBeam.uRes, w, h); gl.uniform2f(uBeam.uShift, X.x, Y.x); gl.uniform1f(uBeam.uScale, S.x); gl.uniform1f(uBeam.uSide, side.x); gl.uniform1f(uBeam.uT, t); gl.uniform1f(uBeam.uIn, light);
        gl.uniform1f(uBeam.uFlash, 1.3 * Math.exp(-hit.age * 3.2) * (1 - Math.exp(-hit.age * 25)));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        pass(find, found.pad, found.w, found.h); tell(uFind); gl.drawArrays(gl.TRIANGLES, 0, 3);
        pass(draw, pic.pad, w, h); tell(uDraw); gl.uniform1f(uDraw.uIn, light); gl.uniform1i(uDraw.uFind, 1); gl.uniform1i(uDraw.uBeam, 2); gl.uniform2f(uDraw.uFindRes, found.w, found.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
        pass(soft, null, w, h); gl.uniform1i(uSoft.uPic, 0); gl.uniform2f(uSoft.uPx, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      // From a point on the screen to a point on the metal, which is about one unit around.
      const spot = () => [((mouse.cx - vw / 2) / vh - X.x) / S.x * 2.3077, ((vh / 2 - mouse.cy) / vh - Y.x) / S.x * 2.3077];
      const inside = () => { const [a, b] = spot(); return Math.hypot(a / 1.12, b / 1.10) < 1; };

      const move = dt => {
        const w = where(), step = scrollY - lastY; lastY = scrollY;
        if (idle <= .25 && idle + dt > .25 || !shown || away || idle > .25 && Math.abs(w.at - rest) > .6) rest = Math.round(w.at);   // stopped between two sections: it sets into the closest shape
        settle = shown && !away ? settle + ((idle > .25 ? 1 : 0) - settle) * near(dt, 5) : 1;
        const to = mix(w.at, rest, settle);
        const p = poseAt(to);
        if (!shown || away) {                            // coming into view: it sets as the section opens
          go.x = shown || light < 1 ? to - (step < 0 ? -.5 : .5) : to; go.v = 0; lit = w.lit; away = false;
          for (const [s, v] of [[X, p.x], [Y, p.y], [S, p.s], [side, p.side], [wake, 0]]) { s.x = v; s.v = 0; }
        }
        idle = step ? 0 : idle + dt; t += dt; since += dt; light = Math.min(1, light + dt / 2.1);
        const x = X.x, y = Y.x;
        if (light > .4) follow(go, to, 6.2, dt);
        follow(X, p.x, 6.2, dt); follow(Y, p.y, 7, dt); follow(S, p.s, 7, dt); follow(side, p.side, 6.2, dt);
        follow(wake, clamp(X.v / S.x * .5, -.9, .9), 14, dt);
        wobble(jelly, 7.5, .36, dt); wobble(wob, 11, .24, dt);
        lit += (w.lit - lit) * near(dt, 9); dim(lit);

        // How much is still the old shape, how much is liquid, how much is the next one.
        const i = Math.floor(go.x), k = go.x - i, heat = 1 - clamp((Math.abs(go.v) - 1.8) / 3, 0, .8), whole = (1 - clamp(jelly.x * .9, 0, .6)) * heat;
        const a = ease(clamp(1 - k / .6)) * whole, b = ease(clamp((k - .4) / .6)) * whole, liquid = Math.max(0, 1 - a - b);
        now.a = place(i).form; now.b = place(i + 1).form;
        if (liquid < .002) quiet = true;
        else if (quiet) { quiet = false; fate = rand(0, 6.28); kind = (kind + 1 + Math.floor(rand(0, 3))) % 4; }   // never the same melt twice in a row
        now.mix = [a, liquid, b]; now.flow = [ease(clamp(k * 2)), -ease(clamp(2 - k * 2)), mix(.7, 1, ease(k))]; now.step = mix(.8, .6, Math.min(1, liquid * 2 + Math.abs(wake.x)));

        const calmly = Math.min(1, since / 4), sway = n => calmly * wander(t * [.13, .11, .09][n], n + 1);
        mouse.sx += (mouse.tx - mouse.sx) * near(dt, 3); mouse.sy += (mouse.ty - mouse.sy) * near(dt, 3);
        base = mix(now.a > 2 ? .26 : .52, now.b > 2 ? .26 : .52, ease(k));
        turn(base * side.x + .16 * sway(0) + mouse.sx * (.35 + .25 * Math.abs(mouse.z)) + clamp(X.v * .2, -.3, .3), -.12 + .06 * sway(1) - mouse.sy * (.22 + .22 * Math.abs(mouse.z)), .07 * side.x + .035 * sway(2));
        [.8, 1.1, 3.3, 2.7].forEach((v, n) => { phase[n] += dt * v * (1 + .5 * wander(t * .23, 10 + n)); });

        const [mx, my] = spot(), far = Math.hypot(mx / 1.12, my / 1.10), quick = mouse.z < .05 && !mouse.press ? 60 : 10;
        const pull = !mouse.on ? 0 : mouse.press ? -1.5 : clamp((1.75 - far) / .75) * (1 - liquid * .6);
        mouse.x += (mx - mouse.x) * near(dt, quick); mouse.y += (my - mouse.y) * near(dt, quick); mouse.z += (pull - mouse.z) * near(dt, mouse.press ? 14 : 5);
        hit.age += dt;
        rip += (Math.min(1, Math.abs(step) / dt / 2600) - rip) * near(dt, step ? 6 : 2.4);

        const dx = (X.x - x) / S.x * 2.3077, dy = (Y.x - y) / S.x * 2.3077;   // loose drops stay behind when the metal runs
        for (const d of [...loose, ...trail]) { d.p[0] -= dx; d.p[1] -= dy; if (d.life > 0) { d.home[0] *= .98; } }
        swim(dt);
      };

      const beat = pace(() => Math.min(budget, canvas.width * canvas.height), v => { if (v > budget && (budget >= most || canvas.width >= vw * Math.min(devicePixelRatio, 2) - 1)) return false; budget = Math.min(v, most); return stale = true; }, () => Math.min(380e3, vw * vh * .5), () => { cancelAnimationFrame(raf); still(); });
      const frame = time => {
        raf = requestAnimationFrame(frame);
        const raw = time - before; before = time;
        if (stale) { resize(); stale = false; }          // here, because a new size clears the canvas
        if (shown && covered()) { beat.rest(); return; }
        if (shown && !where().seen) { away = true; lastY = scrollY; beat.rest(); return; }
        move(Math.min(.05, raw / 1000 || .016)); paint();
        if (!shown) { shown = true; box.append(canvas); requestAnimationFrame(() => box.classList.add('live')); try { sessionStorage.setItem('seen', 1); } catch {} }
        beat.tick(raw);
      };

      // How fast is this machine? Draw a small picture, wait for it, and choose the size from that.
      const trial = () => {
        const dot = new Uint8Array(4), wait = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return performance.now(); }, was = light;
        measure(); size(960, 540); light = 1; const p = poseAt(where().at); [X.x, Y.x, S.x, side.x] = [p.x, p.y, p.s, p.side]; now.a = now.b = place(Math.round(at)).form; turn(.5, -.12, .07);
        paint(); const a = wait(), empty = wait() - a, b = wait(); paint(); wait(); paint(); const ms = Math.max(.3, ((wait() - b) / 2 - empty) / .5184);
        light = was; return ms;                          // for a million points
      };
      budget = Math.min(most, 11e6 / trial());
      if (budget < Math.min(240e3, vw * vh * .4)) return still();
      budget = Math.max(budget, 480e3);

      resize();
      addEventListener('resize', () => { stale = true; });
      addEventListener('load', measure);
      new ResizeObserver(measure).observe(document.querySelector('main'));

      // The mouse only counts where the metal shows, never on a link, a button or a panel.
      const free = el => el.closest?.('[data-form]') && !el.closest('a, button, input, textarea, label, .glass');
      const point = e => { mouse.cx = e.clientX; mouse.cy = e.clientY; };
      addEventListener('pointermove', e => {
        point(e);
        if (e.pointerType !== 'mouse') return;
        mouse.tx = e.clientX / vw * 2 - 1; mouse.ty = 1 - e.clientY / vh * 2; mouse.on = Boolean(e.target.closest?.('[data-form]'));
        root.classList.toggle('on-metal', Boolean(free(e.target)) && !e.target.closest('h1, h2, p') && inside());
      }, { passive: true });
      root.addEventListener('pointerleave', () => { mouse.on = false; });
      addEventListener('pointerdown', e => { point(e); if (e.button || !free(e.target) || !inside()) return; [mouse.x, mouse.y] = spot(); mouse.on = mouse.press = true; }, { passive: true });
      addEventListener('pointerup', e => {
        if (!mouse.press) return;
        [hit.x, hit.y] = spot(); hit.age = 0; jelly.v += 5.5; wob.v += rand(1.1, 1.7) * (Math.random() < .5 ? -1 : 1); splash(); mouse.press = false; if (e.pointerType !== 'mouse') mouse.on = false;
      });
      addEventListener('pointercancel', () => { mouse.press = mouse.on = false; });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); still(); });
      raf = requestAnimationFrame(frame);
    });
  };

  // ---------- The five drops ----------
  const drops = () => {
    if (calm) return;
    const c = context(true);
    if (!c) return;
    const { canvas, gl } = c, prog = program(gl, DROPS), row = seats.parentElement, seat = [...seats.children].slice(0, 5);
    ready(gl, [prog], () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      sheet(gl); gl.useProgram(prog);
      const u = names(gl, prog, ['uRes', 'uMouse', 'uT', 'uSide', 'uAt', 'uFeel', 'uTap', 'uLobe', 'uSat']);
      const all = seat.map((li, i) => ({ li, light: li.classList.contains('taken') ? .3 : 1, cx: 0, cy: 0, r: 1, x: 0, y: 0, z: 0, wob: { x: 0, v: 0 }, tx: 0, ty: 0, age: 9, a: (i + 1) * 2.4 + .6, b: (i + 1) * 3.1 + 3 }));
      const sats = [...Array(8)].map(() => ({ own: 0, p: [0, 0, 0], v: [0, 0, 0], home: [0, 0], r: 0, big: 0, life: 0 }));
      const EDGE = 56;                                 // room for the splashes around the row
      let q = 1, H = 0, budget = small ? 600e3 : 1400e3, t = 0, before = 0, raf = 0, shown = false, stale = false, mx = 0, my = 0, turn = 0;
      const mouse = { x: -999, y: -999, on: false, press: null };
      const resize = () => {
        const w = seats.clientWidth, pics = all.map(d => d.li.querySelector('img'));
        H = pics[0].offsetHeight + EDGE * 2;
        q = Math.min(devicePixelRatio, 2, Math.sqrt(budget / ((w + EDGE) * H)));
        canvas.width = Math.round((w + EDGE) * q); canvas.height = Math.round(H * q);
        canvas.style.cssText = `width:${w + EDGE}px;height:${H}px;left:${-EDGE / 2}px;top:${-EDGE}px`;
        gl.viewport(0, 0, canvas.width, canvas.height);
        const o = row.getBoundingClientRect();
        all.forEach((d, i) => { const m = pics[i].getBoundingClientRect(); d.cx = m.left - o.left + m.width / 2 + EDGE / 2; d.cy = m.top - o.top + m.height / 2 + EDGE; d.r = m.width * .47; });
      };
      const beat = pace(() => Math.min(budget, canvas.width * canvas.height), v => { if (v > budget) return false; budget = v; return stale = true; }, () => 80e3, () => { cancelAnimationFrame(raf); raf = 0; view.disconnect(); canvas.remove(); row.classList.remove('live'); });
      const at = new Float32Array(15), feel = new Float32Array(20), tap = new Float32Array(20), lobe = new Float32Array(20), sat = new Float32Array(32);

      const frame = now => {
        raf = requestAnimationFrame(frame);
        const raw = now - before, dt = Math.min(.05, raw / 1000 || .016); before = now; t += dt;
        if (stale) { resize(); stale = false; }
        if (shown && covered()) { beat.rest(); return; }
        const box = canvas.getBoundingClientRect();
        mx += ((mouse.on ? (mouse.x - box.left) / box.width * 2 - 1 : 0) - mx) * near(dt, 4); my += ((mouse.on ? 1 - (mouse.y - box.top) / box.height * 2 : 0) - my) * near(dt, 4);
        all.forEach((d, i) => {
          const a = (mouse.x - box.left - d.cx) / d.r, b = (box.top + d.cy - mouse.y) / d.r, far = Math.hypot(a, b);
          const pull = !mouse.on ? 0 : mouse.press === d ? -1.3 : clamp((1.9 - far) / .8);
          const quick = d.z < .05 && pull >= 0 ? 60 : 10;
          d.x += (a - d.x) * near(dt, quick); d.y += (b - d.y) * near(dt, quick); d.z += (pull - d.z) * near(dt, mouse.press === d ? 14 : 5);
          wobble(d.wob, 11, .26, dt); d.age += dt;
          d.a += dt * (.2 + .5 * wander(t * .17, 70 + i)); d.b -= dt * (.16 + .5 * wander(t * .15, 80 + i));   // each drop turns at its own pace, back as well as forth
          const m = .52 + .05 * wander(t * .3, 90 + i), n = .49 + .05 * wander(t * .26, 100 + i);
          at.set([d.cx * q, canvas.height - d.cy * q, d.r * q], i * 3); feel.set([d.x, d.y, d.z, d.wob.x], i * 4); tap.set([d.tx, d.ty, d.age, d.light], i * 4);
          lobe.set([m * Math.cos(d.a), m * Math.sin(d.a), n * Math.cos(d.b), n * Math.sin(d.b)], i * 4);
        });
        sats.forEach((s, i) => {
          if (s.life > 0) {
            s.life -= dt; for (let k = 0; k < 3; k++) { s.v[k] += (-9 * (s.p[k] - (s.home[k] || 0)) - 1.5 * s.v[k]) * dt; s.p[k] += s.v[k] * dt; }
            s.r += ((s.life > .25 ? s.big : 0) - s.r) * near(dt, s.life > .25 ? 14 : 7);
          }
          sat.set(s.life > 0 && s.r > .004 ? [...s.p, s.own + s.r] : [0, 0, 0, 0], i * 4);
        });
        gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uMouse, mx, my); gl.uniform1f(u.uT, t); gl.uniform1f(u.uSide, 1);
        gl.uniform3fv(u.uAt, at); gl.uniform4fv(u.uFeel, feel); gl.uniform4fv(u.uTap, tap); gl.uniform4fv(u.uLobe, lobe); gl.uniform4fv(u.uSat, sat);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!shown) { shown = true; row.prepend(canvas); row.classList.add('live'); }
        beat.tick(raw);
      };

      resize();
      new ResizeObserver(() => { stale = true; }).observe(seats);
      const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (e.isIntersecting) { before = performance.now(); beat.rest(); raf = requestAnimationFrame(frame); } }, { rootMargin: '80px' });
      view.observe(seats);
      const closest = () => { const b = canvas.getBoundingClientRect(); return all.map(d => [Math.hypot(mouse.x - b.left - d.cx, mouse.y - b.top - d.cy) / d.r, d]).sort((m, n) => m[0] - n[0])[0]; };
      const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
      seats.addEventListener('pointermove', e => {
        const [far, d] = closest(), speed = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
        if (e.pointerType === 'mouse') { mouse.on = true; if (far < 1.1 && speed < 200) d.wob.v += speed * .010 * Math.sign(e.clientX - mouse.x || 1); }
        move(e);
      }, { passive: true });
      seats.addEventListener('pointerleave', () => { mouse.on = false; mouse.press = null; });
      seats.addEventListener('pointerdown', e => { move(e); if (e.button) return; const [far, d] = closest(); if (far < 1.3) { mouse.press = d; mouse.on = true; } }, { passive: true });
      addEventListener('pointerup', e => {
        const d = mouse.press; if (!d) return;
        const b = canvas.getBoundingClientRect(); d.tx = (mouse.x - b.left - d.cx) / d.r; d.ty = (b.top + d.cy - mouse.y) / d.r; d.age = 0; d.wob.v += rand(1.5, 2.2) * (Math.random() < .5 ? -1 : 1); mouse.press = null; if (e.pointerType !== 'mouse') mouse.on = false;
        const g = Math.atan2(d.ty, d.tx), far = Math.min(.6, Math.hypot(d.tx, d.ty));
        for (let n = 0; n < 4; n++) {                  // four drops fly out, never the same way twice
          const s = sats[turn++ % 8], h = g + rand(-1.5, 1.5) + (n === 3 ? Math.PI : 0), v = rand(3.4, 4.6);
          s.own = all.indexOf(d) + 1; s.p = [far * Math.cos(g), far * Math.sin(g), .1]; s.home = [far * .4 * Math.cos(g), far * .4 * Math.sin(g)]; s.v = [v * Math.cos(h), v * Math.sin(h), rand(-.2, .6)]; s.big = rand(.07, .15); s.r = 0; s.life = rand(.95, 1.35);
        }
      });
      addEventListener('pointercancel', () => { mouse.press = null; mouse.on = false; });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); view.disconnect(); canvas.remove(); row.classList.remove('live'); });
    });
  };

  if (box) big();
  if (seats) drops();
})();
