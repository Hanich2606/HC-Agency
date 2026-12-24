// The liquid metal behind the page: HC Agency's logo, crossed by a beam of
// light. It melts into another shape as each service scrolls in. Drawn by one
// shader on one canvas, with a still picture where that is too slow or unwanted.
(() => {
  const box = document.querySelector('.metal');
  if (!box) return;

  const FRAG = `precision highp float;
uniform vec2 uRes, uShift, uMouse;
uniform float uT, uScale, uForm, uIn, uRip;

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return .5*noise(p)+.25*noise(p*2.03+7.1)+.125*noise(p*4.1+3.7)+.0625*noise(p*8.2+1.3); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float sabs(float x){ return sqrt(x*x+.003); }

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
float map(vec3 p){
  p=obj(p);
  float a=floor(uForm), e=smoothstep(0.,1.,fract(uForm)), m=sin(3.14159*e);
  p.x+=.010*sin(p.y*2.6+uT*.8)+(m*.10+uRip*.022)*sin(p.y*4.+uT*2.);
  p.z+=.020*sin(p.x*2.3+p.y*1.9+uT*.7);
  float d=solid(a,p);
  if(e>.001) d=mix(d,solid(a+1.,p),e)-.05*m;
  d+=.0045*sin(p.y*8.+uT*1.1+p.x*3.)*sin(p.x*7.-uT*.7);
  float c=uT*.10;                                      // three drops drift around it
  vec3 q=p-vec3(1.38*cos(c+2.708),1.30*sin(c+2.708),.10*sin(uT*.5)); d=smin(d,length(q)-.070,.11);
  q=p-vec3(1.35*cos(c*.8+.337),1.30*sin(c*.8+.337),.12*sin(uT*.4+1.)); d=smin(d,length(q)-.095,.14);
  q=p-vec3(1.42*cos(c*1.2+2.259),1.33*sin(c*1.2+2.259),-.05); d=smin(d,length(q)-.045,.10);
  return d;
}
vec3 nrm(vec3 p){ vec2 e=vec2(.0015,-.0015); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }

const vec3 DEEP=vec3(.12,.30,1.), ICE=vec3(.80,.90,1.), SKY=vec3(.22,.66,1.);   // the light, left to right: --g1 to --g2 in site.css
const vec3 BD=vec3(.905,.375,-.2);
float on;                                              // how much of the light has arrived

vec3 env(vec3 r, float k){                             // the studio the metal reflects
  float w=.11*sin(r.x*3.4+uT*.35)+.04*sin(r.x*7.-uT*.5+r.z*3.);
  float y=r.y+w;
  vec3 c=vec3(.004,.006,.014);
  c+=mix(vec3(.80,.90,1.),vec3(.012,.04,.14),smoothstep(.0,.30,y))*smoothstep(-.02,.03,y)*(1.-.8*smoothstep(.2,.9,y))*mix(.42,1.,on);
  c+=vec3(.02,.05,.14)*smoothstep(-.9,-.3,y)*smoothstep(.0,-.25,y);
  c+=vec3(1.)*3.0*smoothstep(.66,.88,y)*smoothstep(.8,.25,abs(r.x+.1))*k*mix(.25,1.,on);
  c+=ICE*2.4*smoothstep(.09,.01,abs(r.x-.58+.25*w))*smoothstep(.95,.3,abs(r.y))*k*mix(.4,1.,on);
  c+=DEEP*2.6*pow(max(dot(r,normalize(vec3(-.80,-.44,.28))),0.),10.)*smoothstep(0.,.55,on);
  c+=SKY*2.6*pow(max(dot(r,normalize(vec3(.85,.30,-.05))),0.),7.)*mix(.18,1.,smoothstep(.45,1.,on));
  return c;
}

void main(){
  on=smoothstep(.30,.72,uIn);
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y; uv-=uShift; uv/=uScale;
  vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3(uv,-2.6));
  Ry=rot(.52-.26*smoothstep(2.1,2.9,uForm)+.16*sin(uT*.27)+uMouse.x*.35); Rx=rot(-.12+.05*sin(uT*.21)-uMouse.y*.22); Rz=rot(.07);
  vec3 U=normalize(BD), N=normalize(cross(U,vec3(.12,.25,1.))), V=cross(N,U);

  float b=dot(ro,rd), disc=b*b-dot(ro,ro)+2.6, tH=1e5, near=1.; vec3 metal=vec3(0.); float cov=0.;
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
  I*=lit*(1.+1.6*exp(-pow((u-head+1.2)*1.6,2.))*(1.-uIn));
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

  const wins = [...document.querySelectorAll('[data-form]')].filter(el => el !== box);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vw = 0, vh = 0, places = [];

  // Where the metal sits: on the right of a wide screen, on top of a tall one.
  const pose = (h = vh) => {
    const a = vw / vh, k = Math.min(1, h / vh);
    return a > 1.05
      ? { x: Math.min(.32, a * .5 - .30), y: (1 - k) * .5, s: .78 * (.35 + .65 * k) }
      : { x: 0, y: a > .55 ? .165 : .205, s: Math.min(.52, a * .86) };   // tablets, then phones
  };
  const measure = () => {
    vw = root.clientWidth; vh = box.clientHeight || innerHeight;
    places = wins.map(el => { const r = el.getBoundingClientRect(); return { form: +el.dataset.form, top: r.top + scrollY, h: r.height, pose: pose(r.height) }; });
  };

  // The shape to show at this scroll position; it changes while the edge between
  // two sections crosses the middle of the screen. On a phone the text ends up in
  // front of the metal, so the light goes down as the section moves up.
  const wanted = () => {
    const y = scrollY;
    let cur = null, seen = false;
    for (const [i, p] of places.entries()) {
      if (p.top < y + vh && p.top + p.h > y) seen = true;
      if (!cur || p.top < y + vh * .78) cur = { i, p };
    }
    const { i, p } = cur, prev = places[i - 1];
    const lit = q => vw / vh > 1.05 ? 1 : 1 - .78 * Math.min(1, Math.max(0, (y - q.top) / vh - .04) / .24);
    if (!prev || Math.abs(prev.top + prev.h - p.top) > 4) return { ...p.pose, form: p.form, lit: lit(p), seen };
    const k = Math.min(1, Math.max(0, (y + vh * .78 - p.top) / (vh * .56)));
    const mix = n => prev.pose[n] + (p.pose[n] - prev.pose[n]) * k;
    return { x: mix('x'), y: mix('y'), s: mix('s'), form: prev.form + (p.form - prev.form) * k, lit: lit(prev) + (lit(p) - lit(prev)) * k, seen };
  };

  let glow = '';
  const dim = v => { v = v.toFixed(2); if (v !== glow) box.style.opacity = glow = v; };

  // Still pictures: reduced motion, data saver, no WebGL, or a slow machine.
  const still = () => {
    box.classList.add('still'); box.querySelector('canvas')?.remove();
    const set = () => { const w = wanted(); dim(w.lit); box.dataset.form = Math.round(w.form); box.classList.toggle('low', w.y > 0 && vw / vh > 1.05); };
    measure(); set();
    addEventListener('scroll', set, { passive: true });
    addEventListener('resize', () => { measure(); set(); });
  };
  if (calm || navigator.connection?.saveData) return still();

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return still();

  const small = Math.min(screen.width, screen.height) < 700;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = frag => {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    return p;
  };
  const prog = program(FRAG.replace('STEPS', small ? '60' : '84')), soft = program(SOFT);

  const start = () => {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS) || !gl.getProgramParameter(soft, gl.LINK_STATUS)) return still();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pic = gl.createTexture(), pad = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, pic);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    const uPx = gl.getUniformLocation(soft, 'uPx');
    const u = Object.fromEntries(['uRes', 'uShift', 'uMouse', 'uT', 'uScale', 'uForm', 'uIn', 'uRip'].map(n => [n, gl.getUniformLocation(prog, n)]));

    let budget = small ? 420e3 : 1000e3;               // pixels drawn per frame
    const resize = () => {
      measure();
      const q = Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / (vw * vh)));
      canvas.width = Math.round(vw * q); canvas.height = Math.round(vh * q);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, canvas.width, canvas.height, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pad); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pic, 0);
    };

    let t = 229, last = 0, raf = 0, shown = false, slow = 0, count = 0, light = root.classList.contains('seen') ? 1 : 0;
    let form = null, mx = 0, my = 0, tx = 0, ty = 0, rip = 0, lastY = scrollY;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000 || .016), raw = now - last; last = now;
      const w = wanted();
      if (!w.seen && shown) { form = w.form; lastY = scrollY; count = slow = 0; return; }
      dim(w.lit);
      t += dt; light = Math.min(1, light + dt / 2.1);
      form = form === null || Math.abs(w.form - form) > 1.3 ? w.form : form + (w.form - form) * (1 - Math.exp(-dt * 9));
      if (Math.abs(w.form - form) < .002) form = w.form;
      mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3));
      rip += (Math.min(1, Math.abs(scrollY - lastY) / dt / 2600) - rip) * (1 - Math.exp(-dt * (Math.abs(scrollY - lastY) > 1 ? 9 : 2.4))); lastY = scrollY;
      gl.useProgram(prog); gl.bindFramebuffer(gl.FRAMEBUFFER, pad);
      gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uShift, w.x, w.y); gl.uniform2f(u.uMouse, mx, my);
      gl.uniform1f(u.uT, t); gl.uniform1f(u.uScale, w.s); gl.uniform1f(u.uForm, form); gl.uniform1f(u.uIn, light); gl.uniform1f(u.uRip, rip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(soft); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.uniform2f(uPx, 1 / canvas.width, 1 / canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; box.append(canvas); requestAnimationFrame(() => box.classList.add('live')); try { sessionStorage.setItem('seen', 1); } catch {} }

      // Draw fewer pixels when frames come late, and give up if that isn't enough.
      if (++count > 12 && raw < 1000) { slow = slow * .93 + raw * .07; }
      if (count > 50 && slow > 23) {
        if (budget < 130e3) { if (slow > 42) { cancelAnimationFrame(raf); return still(); } }
        else { budget *= .68; resize(); }
        count = 0; slow = 0;
      }
    };

    resize();
    addEventListener('resize', resize);
    addEventListener('load', measure);
    new ResizeObserver(measure).observe(document.querySelector('main'));
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / vw * 2 - 1; ty = 1 - e.clientY / vh * 2; }, { passive: true });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); still(); });
    raf = requestAnimationFrame(frame);
  };

  // Wait for the shader without blocking the page, where the browser allows it.
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const wait = () => !ext || gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR) ? start() : setTimeout(wait, 30);
  wait();
})();
