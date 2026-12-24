// The liquid metal: HC Agency's logo behind the page, crossed by a beam of light,
// and the five drops of the launch places. At each new section the logo melts,
// flows to the other side and sets into another shape. All of it leans towards
// the mouse and splashes when it is clicked. Still pictures stand in where this
// is too slow or unwanted.
(() => {
  const box = document.querySelector('.metal'), seats = document.querySelector('.seats');
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const small = Math.min(screen.width, screen.height) < 700;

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
  const STUDIO = `vec3 nrm(vec3 p){ vec2 e=vec2(.0015,-.0015); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }

const vec3 DEEP=vec3(.12,.30,1.), ICE=vec3(.80,.90,1.), SKY=vec3(.22,.66,1.);   // the light, left to right: --g1 to --g2 in site.css
float on;                                              // how much of the light has arrived

vec3 env(vec3 r, float k){                             // the studio the metal reflects
  float w=.11*sin(r.x*3.4+uT*.35)+.04*sin(r.x*7.-uT*.5+r.z*3.);
  float y=r.y+w;
  vec3 c=vec3(.004,.006,.014);
  c+=mix(vec3(.80,.90,1.),vec3(.012,.04,.14),smoothstep(.0,.30,y))*smoothstep(-.02,.03,y)*(1.-.8*smoothstep(.2,.9,y))*mix(.42,1.,on);
  c+=vec3(.02,.05,.14)*smoothstep(-.9,-.3,y)*smoothstep(.0,-.25,y);
  c+=vec3(1.)*3.0*smoothstep(.66,.88,y)*smoothstep(.8,.25,abs(r.x+.1))*k*mix(.25,1.,on);
  c+=ICE*2.4*smoothstep(.09,.01,abs(r.x-.58+.25*w))*smoothstep(.95,.3,abs(r.y))*k*mix(.4,1.,on);
  c+=DEEP*2.6*pow(max(dot(r,normalize(vec3(-.80,-.44*uSide,.28))),0.),10.)*smoothstep(0.,.55,on);
  c+=SKY*2.6*pow(max(dot(r,normalize(vec3(.85,.30*uSide,-.05))),0.),7.)*mix(.18,1.,smoothstep(.45,1.,on));
  return c;
}
`;

  const FRAG = TOOLS + `uniform vec2 uShift, uWake;                            // uWake: how far it stretches along its way, and how much it wobbles
uniform vec3 uPull, uHit;                              // the mouse and its strength; the last click and its age
uniform float uScale, uForm, uIn, uRip, uMelt;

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

mat2 Ry, Rx, Rz;
vec3 obj(vec3 p){ p.xy=Rz*p.xy; p.xz=Ry*p.xz; p.yz=Rx*p.yz; return p; }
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
float map(vec3 w){
  vec3 p=w;
  vec2 h=uPull.xy-w.xy; float near=uPull.z*exp(-dot(h,h)*2.2);
  p.xy-=h*near*.46;                                    // the mouse draws the metal towards itself
  p.xy*=vec2(1.+uWake.y,1.-uWake.y);
  float len=abs(uWake.x), way=uWake.x<0.?-1.:1., x=p.x*way, m=smoothstep(0.,1.,abs(uMelt)), d;

  vec3 o=obj(vec3(p.x/(1.+.45*len),p.yz));
  o.x+=.010*sin(o.y*2.6+uT*.8)+uRip*.022*sin(o.y*4.+uT*2.);
  o.z+=.020*sin(o.x*2.3+o.y*1.9+uT*.7);
  if(m<.999){                                          // the shape: it sinks as it melts, and opens out of the pool as it sets
    float g=uMelt>0.?1.:mix(1.,.58,m); vec3 q=o/g;
    if(uMelt>0.) q.y+=m*(.34+.46*sin(o.x*4.3+uForm*2.1+.6)*cos(o.x*2.1-.4));
    d=solid(uForm,q)*g-.10*m;
  }
  if(m>.001){                                          // the pool: on the move it has a full head and a thin tail
    vec3 l=p; l.y+=(.05+.17*len)*sin(x*2.3+uT*5.5)*smoothstep(.5,-1.2,x);
    l.yz*=1.+1.1*len*smoothstep(.1,-1.2*len-.3,x);
    l.x=x-clamp(x,-1.15*len,.2*len);
    float wave=sin(p.x*4.2-uT*4.6)*sin(p.y*4.6+uT*3.1)+.6*sin(p.y*7.3-uT*3.9+p.x*3.);
    float pool=length(l*vec3(.96,1.06,1.18))-.68/(1.+.55*len)+.055*wave;
    d=m<.999?mix(d,pool,m):pool;
  }
  d+=.0045*sin(o.y*8.+uT*1.1+o.x*3.)*sin(o.x*7.-uT*.7)-near*.06;

  float c=uT*.10; vec3 e=obj(w); vec3 q;               // three drops drift around it
  q=e-vec3(1.38*cos(c+2.708),1.30*sin(c+2.708),.10*sin(uT*.5)); d=smin(d,length(q)-.070,.11);
  q=e-vec3(1.35*cos(c*.8+.337),1.30*sin(c*.8+.337),.12*sin(uT*.4+1.)); d=smin(d,length(q)-.095,.14);
  q=e-vec3(1.42*cos(c*1.2+2.259),1.33*sin(c*1.2+2.259),-.05); d=smin(d,length(q)-.045,.10);
  if(len>.04) for(int i=0;i<3;i++){                    // and a few more follow in its wake
    float k=float(i); q=w+vec3(way*(.75+len*(1.35+.62*k)),.16*sin(uT*4.+k*2.4)-.05*k,.08*sin(uT*3.+k));
    d=smin(d,length(q)-(.19-.05*k)*smoothstep(.04,.42,len),.24);
  }
  if(uHit.z<1.5){                                      // a click: a ring runs outwards, drops jump and fall back
    float a=uHit.z, r=length(w.xy-uHit.xy)-2.1*a, leap=sin(min(a/1.2,1.)*3.1416);
    d+=.024*sin(r*14.)*exp(-r*r*7.)*exp(-a*1.8);
    for(int i=0;i<5;i++){
      float k=float(i), g=k*1.2566+.5; vec2 u=vec2(cos(g),sin(g))*(.85+.3*sin(g*3.+1.));
      d=smin(d,length(w-vec3(uHit.xy*(1.-leap*.5)+u*leap*1.12,.30*leap))-(.085+.075*fract(k*.62))*smoothstep(0.,.15,leap),.20);
    }
  }
  return d;
}
` + STUDIO + `
void main(){
  on=smoothstep(.30,.72,uIn);
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y; uv-=uShift; uv/=uScale;
  vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3(uv,-2.6));
  Ry=rot((uForm>2.5?.26:.52)*uSide+.16*sin(uT*.27)+uMouse.x*(.35+.25*abs(uPull.z))); Rx=rot(-.12+.05*sin(uT*.21)-uMouse.y*(.22+.22*abs(uPull.z))); Rz=rot(.07*uSide);
  vec3 BD=vec3(.905,.375*uSide,-.2), U=normalize(BD), N=normalize(cross(U,vec3(.12*uSide,.25,1.))), V=cross(N,U);

  float b=dot(ro,rd), room=2.6+6.*uWake.x*uWake.x+(uHit.z<1.5?.9:0.), disc=b*b-dot(ro,ro)+room, tH=1e5, near=1.; vec3 metal=vec3(0.); float cov=0.;
  float px=1.3/(uRes.y*uScale*2.6);
  if(disc>0.){
    float t=-b-sqrt(disc), far=-b+sqrt(disc), tn=t, rn=1e3;
    for(int i=0;i<STEPS;i++){ float d=map(ro+rd*t); float q=d/t; if(q<rn){rn=q;tn=t;} if(d<.0009){rn=0.;break;} if(t>far) break; t+=d*.78; }
    near=rn*tn; cov=1.-smoothstep(px*.25,px*1.25,rn);
    if(cov>0.){
      t=tn; tH=t; vec3 p=ro+rd*t, n=nrm(p), r=reflect(rd,n);
      float nv=max(dot(-rd,n),0.), f=pow(1.-nv,3.);
      float occ=clamp(map(p+r*.28+n*.02)/.24,0.,1.);
      metal=env(r,smoothstep(.36,.62,nv))*mix(.22,1.,occ)*vec3(.95,.97,1.)*(.05+.95*smoothstep(.0,.27,nv))+f*vec3(.02,.04,.10);
      float du=dot(p,U), dv=dot(p,V), dn=dot(p,N);     // where the light touches the metal
      metal+=mix(DEEP,SKY,smoothstep(-.5,.7,du))*exp(-dn*dn*9.)*exp(-dv*dv*5.)*.30*(1.-nv*.6)*on;
    }
  }

  float tp=-dot(ro,N)/dot(rd,N); vec3 P=ro+rd*tp; float u=dot(P,U), v=dot(P,V), side=step(0.,tp);
  float head=mix(-4.2,6.5,uIn*uIn*(3.-2.*uIn)), lit=smoothstep(head,head-1.4,u);
  v+=.22*sin(u*.8-uT*.25)+.08*sin(u*1.9+uT*.4);
  float wd=.30+.12*abs(u), body=exp(-v*v/(wd*wd));
  float lines=fbm(vec2(v*5.5+u*.12,u*.35-uT*.22)), fine=fbm(vec2(v*22.,u*.5-uT*.35));
  float I=body*(.2+3.2*lines*lines+.7*fine*fine)*exp(-abs(u)*.30);
  float w2=.85+.42*abs(u), veil=exp(-v*v/(w2*w2)), loose=noise(vec2(v*3.2-u*.25,u*.22-uT*.10));
  I+=veil*pow(loose,3.)*.42*exp(-abs(u)*.34)*smoothstep(.2,1.2,abs(u));
  I*=lit*(1.+1.6*exp(-pow((u-head+1.2)*1.6,2.))*(1.-uIn)+(uHit.z<1.5?1.3*exp(-uHit.z*3.5):0.));
  vec3 lc=mix(mix(DEEP,ICE,smoothstep(-1.6,-.1,u)),SKY,smoothstep(.1,1.9,u));
  vec3 sheet=(lc*I*1.35+vec3(1.)*exp(-v*v*60.)*exp(-u*u*.7)*.9*lit)*side;

  float front=smoothstep(-.10,.16,tH-tp);
  vec3 col=mix(sheet,metal*exp(-front*I*.8)+sheet*front,cov);
  vec2 ud=normalize(BD.xy); float al=dot(uv,ud), ac=dot(uv,vec2(-ud.y,ud.x));
  col+=mix(DEEP,SKY,smoothstep(-.5,.5,al))*.16*exp(-ac*ac*26.)*exp(-al*al*1.6)*on;
  col+=mix(DEEP,SKY,smoothstep(-.35,.25,uv.x))*.13*exp(-near*4.5)*(1.-cov)*smoothstep(0.,1.6,disc)*mix(.15,1.,on);

  col=1.-exp(-col*1.25); col=pow(col,vec3(.92));
  col+=(hash(gl_FragCoord.xy+fract(uT))-.5)/128.;
  gl_FragColor=vec4(col,1.);
}`;

  // Second pass: softens the stair-steps along the edges (FXAA).
  const SOFT = `precision mediump float;
uniform sampler2D uPic; uniform vec2 uPx;
vec3 at(vec2 o){ return texture2D(uPic,(gl_FragCoord.xy+o)*uPx).rgb; }
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){
  vec3 m=at(vec2(0.)); float a=lum(at(vec2(-1.,-1.))), b=lum(at(vec2(1.,-1.))), c=lum(at(vec2(-1.,1.))), d=lum(at(vec2(1.,1.))), e=lum(m);
  float lo=min(e,min(min(a,b),min(c,d))), hi=max(e,max(max(a,b),max(c,d)));
  if(hi-lo<max(.03,hi*.08)){ gl_FragColor=vec4(m,1.); return; }
  vec2 g=vec2(c+d-a-b,a+c-b-d);
  g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.);
  vec3 A=.5*(at(-g/6.)+at(g/6.)), B=.5*A+.25*(at(-g*.5)+at(g*.5)); float l=lum(B);
  gl_FragColor=vec4(l<lo||l>hi?A:B,1.);
}`;

  // The five drops. Each point of the picture only draws the drop closest to it.
  const DROPS = TOOLS + `uniform vec3 uAt[5];                                   // where each drop is, and its size in pixels
uniform vec4 uFeel[5];                                 // the mouse, its strength, and how much the drop wobbles
uniform vec4 uTap[5];                                  // the last click, its age, and how much light the drop gets
vec4 feel, tap; float seed;
float map(vec3 w){
  vec2 h=feel.xy-w.xy; float near=feel.z*exp(-dot(h,h)*1.1), k=seed, s=uT*.32;
  vec3 p=w; p.xy-=h*near*.36; p.xy*=vec2(1.+feel.w,1.-feel.w);
  float leap=tap.z<1.5?sin(min(tap.z/1.2,1.)*3.1416):0.;
  vec3 q=p*vec3(1.-.08*sin(k*1.7),1.+.10*sin(k*2.1),1.);
  float d=length(q)-.74+.17*leap;
  d=smin(d,length(p-vec3(.52*cos(k*2.4+.6+s),.52*sin(k*2.4+.6+s),.1))-.42+.10*leap,.50);
  d=smin(d,length(p-vec3(.48*cos(k*3.1+3.-s*.8),.50*sin(k*3.1+3.-s*.8),0.))-.44+.10*leap,.55);
  d+=.014*sin(p.y*5.+k*2.+p.x*3.+uT*1.3)*sin(p.x*4.-k-uT)-near*.05;
  if(tap.z<1.5){
    float r=length(w.xy-tap.xy)-2.2*tap.z; d+=.022*sin(r*13.)*exp(-r*r*6.)*exp(-tap.z*1.8);
    for(int i=0;i<6;i++){
      float n=float(i), g=n*1.0472+k*1.7; vec2 u=vec2(cos(g),sin(g))*(1.02+.16*sin(g*3.));
      d=smin(d,length(w-vec3(u*leap,.18*sin(g*2.)*leap))-(.10+.06*fract(n*.62+k*.3))*smoothstep(0.,.2,leap),.26);
    }
  }
  return d;
}
` + STUDIO + `
void main(){
  float best=1e9; vec3 at=vec3(0.);
  for(int i=0;i<5;i++){ float l=length(gl_FragCoord.xy-uAt[i].xy); if(l<best){ best=l; at=uAt[i]; feel=uFeel[i]; tap=uTap[i]; seed=float(i)+1.; } }
  on=1.;
  vec2 uv=(gl_FragCoord.xy-at.xy)/at.z/2.3077;
  vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3(uv,-2.6)); float b=dot(ro,rd), disc=b*b-dot(ro,ro)+2.1;
  if(disc<0.){ gl_FragColor=vec4(0.); return; }
  float t=-b-sqrt(disc), far=-b+sqrt(disc), tn=t, rn=1e3, px=1.3/(at.z*6.);
  for(int i=0;i<44;i++){ float d=map(ro+rd*t), q=d/t; if(q<rn){rn=q;tn=t;} if(d<.001){rn=0.;break;} if(t>far) break; t+=d*.80; }
  float cov=1.-smoothstep(px*.25,px*1.25,rn);
  if(cov<=0.){ gl_FragColor=vec4(0.); return; }
  vec3 p=ro+rd*tn, n=nrm(p), r=reflect(rd,n); r.xy+=uMouse*vec2(-.16,-.10);
  float nv=max(dot(-rd,n),0.), occ=clamp(map(p+r*.28+n*.02)/.24,0.,1.);
  vec3 c=env(r,smoothstep(.36,.62,nv))*mix(.22,1.,occ)*vec3(.95,.97,1.)*(.05+.95*smoothstep(.0,.27,nv))+pow(1.-nv,3.)*vec3(.02,.05,.13);
  c*=1.+(tap.z<1.5?.9*exp(-tap.z*4.):0.); c=1.-exp(-c*1.25); c=pow(c,vec3(.92))*tap.w;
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
  const ready = (gl, p, then) => {
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    const wait = () => !ext || gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR) ? then() : setTimeout(wait, 30);
    wait();
  };
  // Draw fewer pixels when frames come late; `less` says if that is still possible.
  const pace = less => {
    let slow = 0, count = 0;
    return { rest: () => { count = slow = 0; }, tick: raw => {
      if (++count > 12 && raw < 1000) slow = slow * .93 + raw * .07;
      if (count > 50 && slow > 23) { less(slow); count = slow = 0; }
    } };
  };
  const near = (dt, speed) => 1 - Math.exp(-dt * speed);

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

    // The shape this scroll position calls for. On a wide screen the metal leaves
    // as soon as the next section is on its way, whichever way the page moves, so
    // it has changed side before the text arrives. On a tall one the text ends up
    // in front of the metal, so the light goes down as the section moves up.
    let last = 0, down = true, turn = scrollY;
    const wanted = () => {
      const y = scrollY;
      if (down ? y > turn : y < turn) turn = y; else if (Math.abs(y - turn) > 48) { down = !down; turn = y; }
      const line = wide() ? (down ? .68 : .36) : .42;
      let at = null, seen = false;
      places.forEach((p, i) => { if (p.top >= y + vh || p.top + p.h <= y) return; seen = true; if (at === null || p.top < y + vh * line) at = i; });
      const p = places[last = at ?? last], prev = places[last - 1];
      let lit = 1;
      if (!wide()) {
        lit = 1 - .78 * Math.min(1, Math.max(0, (y - p.top) / vh - .04) / .24);
        if (prev && Math.abs(prev.top + prev.h - p.top) < 4) lit = Math.min(lit, .22 + .78 * Math.min(1, Math.max(0, y + vh * line - p.top) / (vh * .2)));
      }
      return { ...p.pose, form: p.form, lit, seen };
    };

    let glow = '';
    const dim = v => { v = v.toFixed(2); if (v !== glow) box.style.opacity = glow = v; };

    const still = () => {
      box.classList.add('still'); box.querySelector('canvas')?.remove(); root.classList.remove('on-metal');
      const set = () => { const w = wanted(); dim(w.lit); box.dataset.form = w.form; if (swings) box.dataset.side = w.side < 0 ? 'left' : 'right'; box.classList.toggle('low', w.y > 0 && wide()); };
      measure(); set();
      addEventListener('scroll', set, { passive: true });
      addEventListener('resize', () => { measure(); set(); });
    };
    if (calm) return still();
    const c = context(false);
    if (!c) return still();
    const { canvas, gl } = c;
    const prog = program(gl, FRAG.replace('STEPS', small ? '60' : '84')), soft = program(gl, SOFT);

    ready(gl, prog, () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS) || !gl.getProgramParameter(soft, gl.LINK_STATUS)) return still();
      sheet(gl);
      const pic = gl.createTexture(), pad = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, pic);
      for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
      const uPx = gl.getUniformLocation(soft, 'uPx');
      const u = names(gl, prog, ['uRes', 'uShift', 'uMouse', 'uWake', 'uPull', 'uHit', 'uT', 'uScale', 'uForm', 'uIn', 'uRip', 'uMelt', 'uSide']);

      let budget = small ? 420e3 : 1000e3;             // pixels drawn per frame
      const resize = () => {
        measure();
        const q = Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / (vw * vh)));
        canvas.width = Math.round(vw * q); canvas.height = Math.round(vh * q);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, canvas.width, canvas.height, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, pad); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pic, 0);
      };
      const beat = pace(slow => { if (budget >= 130e3) { budget *= .68; stale = true; } else if (slow > 42) { cancelAnimationFrame(raf); still(); } });

      let t = 229, before = 0, raf = 0, shown = false, away = false, lit = 1, light = root.classList.contains('seen') ? 1 : 0;
      let form = null, melt = light ? 0 : 1, x = 0, y = 0, s = 1, vx = 0, wake = 0, vWake = 0, wob = 0, vWob = 0;
      let mx = 0, my = 0, tx = 0, ty = 0, rip = 0, lastY = scrollY, burst = false, stale = false;
      const mouse = { cx: 0, cy: 0, on: false, press: false, x: 0, y: 0, z: 0 }, hit = { x: 0, y: 0, age: 9 };
      // From a point on the screen to a point on the metal, which is about one unit around.
      const spot = () => [((mouse.cx - vw / 2) / vh - x) / s * 2.3077, ((vh / 2 - mouse.cy) / vh - y) / s * 2.3077];
      const inside = () => { const [a, b] = spot(); return Math.hypot(a / 1.12, b / 1.10) < 1; };

      const frame = now => {
        raf = requestAnimationFrame(frame);
        const raw = now - before, dt = Math.min(.05, raw / 1000 || .016); before = now;
        if (stale) { resize(); stale = false; }          // here, because a new size clears the canvas
        const w = wanted();
        if (!w.seen && shown) { away = true; lastY = scrollY; beat.rest(); return; }
        if (form === null || away) {                   // coming into view: it sets as the section opens
          form = w.form; x = w.x; vx = wake = vWake = 0; lit = w.lit; if (away) melt = 1; away = false;
        }
        t += dt; light = Math.min(1, light + dt / 2.1);

        // Melt, change shape while liquid, set again (a negative value tells the shader that it is setting).
        if (form !== w.form || burst) { melt = Math.min(1, melt + dt / (burst ? .20 : .62)); if (melt === 1) { form = w.form; burst = false; } }
        else if (light > .40) melt = Math.max(0, melt - dt / 1.0);
        // It slides like a mass on a spring, drags a tail behind it, and wobbles when it stops.
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          vx += ((w.x - x) * 17 - vx * 7.0) * h; x += vx * h;
          vWake += ((Math.max(-.95, Math.min(.95, vx / s * .60)) - wake) * 95 - vWake * 8.5) * h; wake += vWake * h;
          vWob += (-wob * 230 - vWob * 5.2) * h; wob += vWob * h;
        }
        y += (w.y - y) * near(shown ? dt : 9, 7); s += (w.s - s) * near(shown ? dt : 9, 7);
        lit += (w.lit - lit) * near(dt, 9); dim(lit);

        mx += (tx - mx) * near(dt, 3); my += (ty - my) * near(dt, 3);
        const [a, b] = spot(), far = Math.hypot(a / 1.12, b / 1.10);
        const pull = !mouse.on ? 0 : mouse.press ? -1.5 : Math.max(0, Math.min(1, (1.75 - far) / .75)) * (1 - melt * .6);
        mouse.x += (a - mouse.x) * near(dt, mouse.z < .05 && !mouse.press ? 60 : 11); mouse.y += (b - mouse.y) * near(dt, mouse.z < .05 && !mouse.press ? 60 : 11);
        mouse.z += (pull - mouse.z) * near(dt, mouse.press ? 16 : 6);
        hit.age += dt;
        const jump = Math.abs(scrollY - lastY); lastY = scrollY;
        rip += (Math.min(1, jump / dt / 2600) - rip) * near(dt, jump > 1 ? 9 : 2.4);

        gl.useProgram(prog); gl.bindFramebuffer(gl.FRAMEBUFFER, pad);
        gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uShift, x, y); gl.uniform2f(u.uMouse, mx, my); gl.uniform2f(u.uWake, wake, wob);
        gl.uniform3f(u.uPull, mouse.x, mouse.y, mouse.z); gl.uniform3f(u.uHit, hit.x, hit.y, hit.age);
        gl.uniform1f(u.uT, t); gl.uniform1f(u.uScale, s); gl.uniform1f(u.uForm, form); gl.uniform1f(u.uIn, light); gl.uniform1f(u.uRip, rip); gl.uniform1f(u.uMelt, form === w.form && !burst ? -melt : melt);
        gl.uniform1f(u.uSide, w.x ? Math.max(-1, Math.min(1, x / Math.abs(w.x))) : 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.useProgram(soft); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.uniform2f(uPx, 1 / canvas.width, 1 / canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!shown) { shown = true; box.append(canvas); requestAnimationFrame(() => box.classList.add('live')); try { sessionStorage.setItem('seen', 1); } catch {} }
        beat.tick(raw);
      };

      resize();
      addEventListener('resize', resize);
      addEventListener('load', measure);
      new ResizeObserver(measure).observe(document.querySelector('main'));

      // The mouse only counts where the metal shows, never on a link, a button or a panel.
      const free = el => el.closest?.('[data-form]') && !el.closest('a, button, input, textarea, label, .glass');
      const move = e => { mouse.cx = e.clientX; mouse.cy = e.clientY; };
      addEventListener('pointermove', e => {
        move(e);
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX / vw * 2 - 1; ty = 1 - e.clientY / vh * 2; mouse.on = Boolean(e.target.closest?.('[data-form]'));
        root.classList.toggle('on-metal', Boolean(free(e.target)) && !e.target.closest('h1, h2, p') && inside());
      }, { passive: true });
      root.addEventListener('pointerleave', () => { mouse.on = false; });
      addEventListener('pointerdown', e => { move(e); if (e.button || !free(e.target) || !inside()) return; [mouse.x, mouse.y] = spot(); mouse.on = mouse.press = true; }, { passive: true });
      addEventListener('pointerup', e => {
        if (!mouse.press) return;
        [hit.x, hit.y] = spot(); hit.age = 0; vWob += 2.3; burst = true; mouse.press = false; if (e.pointerType !== 'mouse') mouse.on = false;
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
    ready(gl, prog, () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      sheet(gl); gl.useProgram(prog);
      const u = names(gl, prog, ['uRes', 'uMouse', 'uT', 'uSide', 'uAt', 'uFeel', 'uTap']);
      const all = seat.map(li => ({ li, light: li.classList.contains('taken') ? .3 : 1, cx: 0, cy: 0, r: 1, x: 0, y: 0, z: 0, wob: 0, v: 0, tx: 0, ty: 0, age: 9 }));
      const EDGE = 56;                                 // room for the splashes around the row
      let q = 1, H = 0, budget = small ? 300e3 : 700e3, t = 0, before = 0, raf = 0, shown = false, stale = false, mx = 0, my = 0;
      const mouse = { x: -999, y: -999, on: false, press: null };
      const resize = () => {
        const w = seats.clientWidth, pics = all.map(d => d.li.querySelector('img'));
        H = pics[0].offsetHeight + EDGE * 2;
        q = Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / ((w + EDGE) * H)));
        canvas.width = Math.round((w + EDGE) * q); canvas.height = Math.round(H * q);
        canvas.style.cssText = `width:${w + EDGE}px;height:${H}px;left:${-EDGE / 2}px;top:${-EDGE}px`;
        gl.viewport(0, 0, canvas.width, canvas.height);
        const o = row.getBoundingClientRect();
        all.forEach((d, i) => { const m = pics[i].getBoundingClientRect(); d.cx = m.left - o.left + m.width / 2 + EDGE / 2; d.cy = m.top - o.top + m.height / 2 + EDGE; d.r = m.width * .47; });
      };
      const beat = pace(slow => { if (budget >= 90e3) { budget *= .68; stale = true; } else if (slow > 42) { cancelAnimationFrame(raf); raf = 0; view.disconnect(); canvas.remove(); row.classList.remove('live'); } });
      const at = new Float32Array(15), feel = new Float32Array(20), tap = new Float32Array(20);

      const frame = now => {
        raf = requestAnimationFrame(frame);
        const raw = now - before, dt = Math.min(.05, raw / 1000 || .016); before = now; t += dt;
        if (stale) { resize(); stale = false; }
        const box = canvas.getBoundingClientRect();
        mx += ((mouse.on ? (mouse.x - box.left) / box.width * 2 - 1 : 0) - mx) * near(dt, 4); my += ((mouse.on ? 1 - (mouse.y - box.top) / box.height * 2 : 0) - my) * near(dt, 4);
        all.forEach((d, i) => {
          const a = (mouse.x - box.left - d.cx) / d.r, b = (box.top + d.cy - mouse.y) / d.r, far = Math.hypot(a, b);
          const pull = !mouse.on ? 0 : mouse.press === d ? -1.3 : Math.max(0, Math.min(1, (1.9 - far) / .8));
          const quick = d.z < .05 && pull >= 0 ? 60 : 10;
          d.x += (a - d.x) * near(dt, quick); d.y += (b - d.y) * near(dt, quick); d.z += (pull - d.z) * near(dt, mouse.press === d ? 16 : 6);
          for (let k = 0; k < 2; k++) { d.v += (-d.wob * 200 - d.v * 4.4) * dt / 2; d.wob += d.v * dt / 2; }
          d.age += dt;
          at.set([d.cx * q, canvas.height - d.cy * q, d.r * q], i * 3); feel.set([d.x, d.y, d.z, d.wob], i * 4); tap.set([d.tx, d.ty, d.age, d.light], i * 4);
        });
        gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uMouse, mx, my); gl.uniform1f(u.uT, t); gl.uniform1f(u.uSide, 1);
        gl.uniform3fv(u.uAt, at); gl.uniform4fv(u.uFeel, feel); gl.uniform4fv(u.uTap, tap);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!shown) { shown = true; row.prepend(canvas); row.classList.add('live'); }
        beat.tick(raw);
      };

      resize();
      new ResizeObserver(resize).observe(seats);
      const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (e.isIntersecting) { before = performance.now(); beat.rest(); raf = requestAnimationFrame(frame); } }, { rootMargin: '80px' });
      view.observe(seats);
      const closest = () => { const b = canvas.getBoundingClientRect(); return all.map(d => [Math.hypot(mouse.x - b.left - d.cx, mouse.y - b.top - d.cy) / d.r, d]).sort((m, n) => m[0] - n[0])[0]; };
      const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
      seats.addEventListener('pointermove', e => {
        const b = canvas.getBoundingClientRect(), [far, d] = [closest()[0], closest()[1]], speed = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
        if (e.pointerType === 'mouse') { mouse.on = true; if (far < 1.1 && speed < 200) d.v += speed * .012; }
        move(e);
      }, { passive: true });
      seats.addEventListener('pointerleave', () => { mouse.on = false; mouse.press = null; });
      seats.addEventListener('pointerdown', e => { move(e); if (e.button) return; const [far, d] = closest(); if (far < 1.3) { mouse.press = d; mouse.on = true; } }, { passive: true });
      addEventListener('pointerup', e => {
        const d = mouse.press; if (!d) return;
        const b = canvas.getBoundingClientRect(); d.tx = (mouse.x - b.left - d.cx) / d.r; d.ty = (b.top + d.cy - mouse.y) / d.r; d.age = 0; d.v += 2.6; mouse.press = null; if (e.pointerType !== 'mouse') mouse.on = false;
      });
      addEventListener('pointercancel', () => { mouse.press = null; mouse.on = false; });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); view.disconnect(); canvas.remove(); row.classList.remove('live'); });
    });
  };

  if (box) big();
  if (seats) drops();
})();
