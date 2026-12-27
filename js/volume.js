// Light you can see in the air, and light that spills. Sunbeams are found by stepping through the air above each pixel and asking the
// town's own shadow map whether that spot is lit, so roofs and trees cut them. Lamps, fires and headlights each fill a real volume.
import { COMMON, LIGHT } from './render.js';
const QVS = `#version 300 es
in vec2 aQ; out vec2 v; void main(){ v=aQ; gl_Position=vec4(aQ*2.-1.,0.,1.); }`;
const RAY = `
uniform highp sampler2D uDepth; uniform vec4 uAir; uniform vec2 uWind; // uAir: thickness, ground mist, steps, night
vec3 surf(vec2 v, out float ok){ float d=texture(uDepth,v).r; ok=step(.0001,1.-d); vec2 s=uCam+vec2(v.x-.5,.5-v.y)*uView/uScale; float D=(1.-d)*600.-70.; float q=(s.y+156.767*D)/128.; return vec3((q+s.x/64.)*.5,(q-s.x/64.)*.5,max(0.,2.*(D-.61237*q))); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float air(vec3 p){ vec2 q=p.xy*.21+uWind*uTime; float n=vn(q+p.z*.35)*.6+vn(q*2.7-uWind*uTime*.8+p.z*.9)*.4; return (uAir.x*exp(-p.z*.16)+uAir.y*exp(-p.z*1.5))*mix(.35,1.65,smoothstep(.2,.8,n)); }`;
const SUN = COMMON + LIGHT + RAY + `
in vec2 v; out vec4 o; void main(){
  float ok; vec3 p0=surf(v,ok); float t1=min((6.5-p0.z)*2.,13.); if(ok<.5||t1<=0.){ o=vec4(0.,0.,0.,1.); return; }
  float N=uAir.z, dt=t1/N, j=ign(gl_FragCoord.xy), T=1.; vec3 c=vec3(0.); float g=dot(-uSunDir,V), ph=.75+1.7*pow(max(0.,.5+.5*g),3.);
  for(int i=0;i<24;i++){ if(float(i)>=N) break; vec3 p=p0+V*(float(i)+j)*dt; vec2 lu=clamp(p.xy/uMap,.002,.998); vec4 L=texture(uLight,vec2(lu.x,(lu.y+step(2.46,p.z))*.5)); if(p.z>5.) L.a=1.;
    float S=texture(uShadow,lu).r*10., lit=smoothstep(-.05,.45,p.z-S)*smoothstep(.75,.95,L.a), a=air(p)*edge(p.xy)*dt, e=exp(-a); c+=T*(1.-e)*(uSunCol*lit*ph*2.6+uSky*L.a*.30+L.rgb*2.2*smoothstep(2.7,.9,p.z)); T*=mix(e,1.,.5); }
  o=vec4(c,T); }`;
/* the soft darkening where things meet, and the small shadows the town's shadow map is too coarse for */
const OCC = COMMON + LIGHT + RAY + `
in vec2 v; out vec4 o; void main(){
  float ok, k; vec3 p=surf(v,ok); if(ok<.5){ o=vec4(1.); return; } vec2 e=1./uView; vec3 a=surf(v+vec2(e.x*2.,0.),k)-p, b=p-surf(v-vec2(e.x*2.,0.),k), c=surf(v+vec2(0.,e.y*2.),k)-p, d=p-surf(v-vec2(0.,e.y*2.),k); vec3 X=dot(a,a)<dot(b,b)?a:b, Y=dot(c,c)<dot(d,d)?c:d, n=normalize(cross(X,Y)); if(dot(n,V)<0.) n=-n;
  float j=ign(gl_FragCoord.xy), s=0., N=uAir.z>10.?12.:8.; for(int i=0;i<12;i++){ if(float(i)>=N) break; float r=(float(i)+.35+j*.6)/N, g=(float(i)*2.39996+j*6.2832); vec3 q=surf(v+vec2(cos(g),sin(g))*r*.62*90.5*uScale/uView,k)-p; float l=length(q)+1e-4, f=max(0.,1.-l*l/.72); s+=max(0.,dot(q,n)-.035)/l*f; }
  float ao=clamp(1.-s/N*2.5,.25,1.), sh=1.; if(uSunDir.z>0.&&max(uSunCol.r,uSunCol.g)>.25){ vec3 q0=p+n*.05; float hit=0.; for(int i=0;i<10;i++){ float t=(float(i)+.3+j)/10.; vec3 q=q0+uSunDir*t*t*1.5; vec2 sp=vec2((q.x-q.y)*64.,(q.x+q.y)*32.-q.z*78.384), u=(sp-uCam)*uScale/uView; u=vec2(u.x+.5,.5-u.y); vec3 w=surf(u,k); float z=dot(w-q,V); if(z>.05&&z<.55) hit=max(hit,1.-t*.7); } vec2 lu=clamp(p.xy/uMap,.002,.998); float S=texture(uShadow,lu).r*10., la=texture(uLight,vec2(lu.x,lu.y*.5)).a; sh=1.-hit*smoothstep(0.,.35,p.z+.12-S)*smoothstep(.75,.95,p.z>5.?1.:la)*mix(.35,1.,smoothstep(.03,.25,p.z)); }
  o=vec4(ao,sh,0.,1.); }`;
/* one lamp, fire or beam: a box on the screen just big enough to hold it */
const BVS = COMMON + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iC; layout(location=3) in vec4 iD; out vec2 v; flat out vec4 P, C, Dr;
void main(){ P=iP; C=iC; Dr=iD; vec2 s=vec2((iP.x-iP.y)*64.,(iP.x+iP.y)*32.-iP.z*78.384)+(aQ*2.-1.)*iP.w*90.52; vec2 n=(s-uCam)*uScale/uView*2.; v=vec2(n.x,-n.y)*.5+.5; gl_Position=vec4(n.x,-n.y,0.,1.); }`;
const BFS = COMMON + LIGHT + RAY + `
in vec2 v; flat in vec4 P, C, Dr; out vec4 o; void main(){
  float ok; vec3 p0=surf(v,ok); vec3 q=p0-P.xyz; float b=dot(q,V), h=b*b-dot(q,q)+P.w*P.w; if(ok<.5||h<=0.) discard; h=sqrt(h); float t0=max(0.,-b-h), t1=-b+h; if(t1<=t0) discard;
  float N=min(uAir.z,10.), dt=(t1-t0)/N, j=ign(gl_FragCoord.xy+17.), c=0.;
  for(int i=0;i<10;i++){ if(float(i)>=N) break; vec3 p=p0+V*(t0+(float(i)+j)*dt), d=p-P.xyz; float r=length(d), f=max(0.,1.-r/P.w); f*=f; vec3 u=d/max(r,.001); float s;
    if(Dr.w<.5) s=f/(.12+r*r*.9); else if(Dr.w<1.5){ s=f*smoothstep(.42,.86,-u.z)*1.25/(.30+r*.42); } else { float a=dot(u,Dr.xyz); s=f*smoothstep(.86,.985,a)*1.7/(.35+r*.35); }
    float in_=texture(uLight,vec2(clamp(p.x/uMap.x,.002,.998),clamp(p.y/uMap.y,.002,.998)*.5)).a; c+=s*mix(C.a,1.,smoothstep(.65,.9,in_))*(air(p)*1.6+.050)*dt; }
  o=vec4(C.rgb*c,0.); }`;
/* wet ground: follow the mirrored ray up the screen until it meets something standing there */
const WET = COMMON + LIGHT + RAY + `
uniform sampler2D uT; in vec2 v; out vec4 o; void main(){
  float m=1.-texture(uT,v).a, ok; if(m<.03){ o=vec4(0.); return; } vec3 p=surf(v,ok); if(ok<.5||p.z>.06){ o=vec4(0.); return; } float D0=.61237*(p.x+p.y)+.5*p.z, j=ign(gl_FragCoord.xy), N=uAir.z>10.?18.:11.; vec2 rp=vec2(vn(p.xy*2.3+uTime*vec2(.35,.2)),vn(p.xy*3.1-uTime*.3))-.5; vec3 c=uSky*(.42+.35*vn(p.xy*.5)); float hit=0.;
  for(int i=0;i<18;i++){ if(float(i)>=N) break; float q=(float(i)+j)/N, t=.10+q*q*6.5; vec2 u=v+vec2(rp.x*.05*t,78.384*t*(1.+rp.y*.04))*vec2(90.,1.)*vec2(uScale)/uView; if(u.y>.998) break; float d=texture(uDepth,u).r, Ds=(1.-d)*600.-70., Dr=D0-.5*t; if(d<.9999&&Ds>Dr-.02-.03*t&&Ds<Dr+.9+.25*t){ vec2 px=1.5/uView; c=(texture(uT,u).rgb*2.+texture(uT,u+vec2(px.x*(1.+t),0.)).rgb+texture(uT,u-vec2(px.x*(1.+t),0.)).rgb)*.25; hit=1.-smoothstep(3.,6.6,t); break; } }
  float k=m*mix(.62,.80,uAir.w)*mix(.40,1.,hit); o=vec4(min(c,vec3(6.))*k*mix(.9,.95,hit),k); }`;
/* smooth out the grain, without smearing across edges */
const BLUR = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o; uniform sampler2D uT, uDepth; uniform vec2 uPx; void main(){ float d0=texture(uDepth,v).r, w=0.; vec4 c=vec4(0.); for(int y=-2;y<2;y++) for(int x=-2;x<2;x++){ vec2 q=v+(vec2(x,y)+.5)*uPx; float e=max(.02,1.-abs(texture(uDepth,q).r-d0)*600.*1.6); c+=texture(uT,q)*e; w+=e; } o=c/w; }`;
/* bloom: shrink in steps with a 13-point filter, then grow back with a round one, so the glow is even in every direction */
const DOWN = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o; uniform sampler2D uT, uV; uniform vec2 uPx; uniform vec3 uCut; // threshold, softness, first pass
vec3 g(vec2 d){ vec3 c=min(texture(uT,v+d*uPx).rgb,vec3(14.)); if(uCut.z>.5){ float l=max(c.r,max(c.g,c.b)), s=clamp(l-uCut.x+uCut.y,0.,2.*uCut.y); s=s*s/(4.*uCut.y+1e-4); c*=max(s,l-uCut.x)/max(l,1e-4); c/=1.+.35*max(c.r,max(c.g,c.b)); } return c; }
void main(){ vec3 a=g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)), b=g(vec2(-2.,-2.))+g(vec2(2.,-2.))+g(vec2(-2.,2.))+g(vec2(2.,2.)), c=g(vec2(0.,-2.))+g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,2.)); vec3 r=a*.125+b*.03125+c*.0625+g(vec2(0.))*.125; if(uCut.z>.5) r+=texture(uV,v).rgb*.22; o=vec4(r,1.); }`;
const UP = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uMix; void main(){ vec3 c=texture(uT,v).rgb*.2; for(int i=0;i<8;i++){ float a=float(i)*.785398+.3927*.5; c+=texture(uT,v+vec2(cos(a),sin(a))*uPx*1.35).rgb*.1; } o=vec4(c,uMix); }`;
export class Volume {
  constructor(R) { const gl = this.gl = R.gl; this.R = R; this.on = true; this.touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; this.buf = new Float32Array(12 * 64); this.n = 0; this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); this.fmt = this.hdr ? gl.RGBA16F : gl.RGBA8; }
  prep() {
    const R = this.R, gl = this.gl; if (this.p) return; this.p = { sun: R.prog(QVS, SUN), lamp: R.prog(BVS, BFS), occ: R.prog(QVS, OCC), wet: R.prog(QVS, WET), blur: R.prog(QVS, BLUR), down: R.prog(QVS, DOWN), up: R.prog(QVS, UP) }; this.vao = {}; for (const k of ['sun', 'occ', 'wet', 'blur', 'down', 'up']) { const l = gl.getAttribLocation(this.p[k].p, 'aQ'), a = this.vao[k] = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, R.quad); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
    this.la = gl.createVertexArray(); this.lb = gl.createBuffer(); gl.bindVertexArray(this.la); gl.bindBuffer(gl.ARRAY_BUFFER, R.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.lb); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    /* what the last step reads when an effect is off */
    this.none = gl.createTexture(); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, this.none); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  }
  /* kind: 0 all round, 1 a street lamp shining down, 2 a beam. inn: how much shows indoors */
  begin() { this.n = 0; } add(x, y, z, rad, col, kind = 0, dir = [0, 0, 0], inn = .12) { if (this.n < 64) this.buf.set([x, y, z, rad, col[0], col[1], col[2], inn, dir[0], dir[1], dir[2], kind], this.n++ * 12); }
  tex(w, h) { const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, this.fmt, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  size(w, h, div) { const id = [w, h, div] + ''; if (id === this.id) return; this.id = id; const gl = this.gl; for (const q of [...(this.V || []), ...(this.B || [])]) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } const a = Math.ceil(w / div), b = Math.ceil(h / div); this.V = [this.tex(a, b), this.tex(a, b), this.tex(a, b), this.tex(a, b)]; this.B = []; let x = w >> 1, y = h >> 1; for (let i = 0; i < 7 && Math.min(x, y) > 6; i++) { this.B.push(this.tex(x, y)); x = x + 1 >> 1; y = y + 1 >> 1; } }
  bind(u, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }
  quad(k, to) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindVertexArray(this.vao[k]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  /* reflections in standing water, left on unit 14 */
  wet(common, env, w, h, cap) {
    this.prep(); const gl = this.gl, low = cap < .8 || this.touch, d = low ? 3 : 2, id = [w, h, d] + ''; if (id !== this.wi) { this.wi = id; for (const q of [this.W, this.X]) if (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } this.W = this.tex(Math.ceil(w / d), Math.ceil(h / d)); this.X = this.tex(Math.ceil(w / d), Math.ceil(h / d)); } gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false); this.bind(6, this.R.ct); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 0); this.bind(10, this.R.db); const u = common(this.p.wet); gl.uniform1i(u.uT, 6); gl.uniform1i(u.uDepth, 10); gl.uniform4f(u.uAir, 0, 0, low ? 8 : 14, env.night); this.quad('wet', this.W); const q = this.p.blur; gl.useProgram(q.p); gl.uniform1i(q.u.uT, 14); gl.uniform1i(q.u.uDepth, 10); gl.uniform2f(q.u.uPx, 1 / this.W.w, 1 / this.W.h); this.bind(14, this.W.t); this.quad('blur', this.X); this.bind(14, this.X.t);
  }
  /* after the town is drawn. Leaves the light in the air on unit 11 and the glow on unit 12 */
  run(common, env, w, h, cap) {
    this.prep(); const gl = this.gl; if (!this.on) { this.bind(11, this.none); this.bind(12, this.none); return; } const low = cap < .8 || this.touch; this.size(w, h, low ? 3 : 2); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false); const [A, B, C, D] = this.V, air = env.air || [.012, .02], steps = low ? 8 : 14;
    const ray = u => { gl.uniform1i(u.uDepth, 10); gl.uniform4f(u.uAir, air[0], air[1], steps, env.night); gl.uniform2f(u.uWind, .035 + (env.wind || 0) * .25, .02); }; this.bind(10, this.R.db); ray(common(this.p.sun)); this.quad('sun', A); ray(common(this.p.occ)); this.quad('occ', C);
    if (this.n) { ray(common(this.p.lamp)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.la); gl.bindBuffer(gl.ARRAY_BUFFER, this.lb); gl.bufferData(gl.ARRAY_BUFFER, this.buf.subarray(0, this.n * 12), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.disable(gl.BLEND); }
    let q = this.p.blur; gl.useProgram(q.p); gl.uniform1i(q.u.uT, 11); gl.uniform1i(q.u.uDepth, 10); gl.uniform2f(q.u.uPx, 1 / A.w, 1 / A.h); this.bind(11, A.t); this.quad('blur', B); this.bind(11, C.t); this.quad('blur', D); this.bind(13, D.t); this.bind(11, B.t);
    q = this.p.down; gl.useProgram(q.p); gl.uniform1i(q.u.uT, 12); gl.uniform1i(q.u.uV, 11); const K = this.B; for (let i = 0; i < K.length; i++) { const s = i ? K[i - 1] : { t: this.R.ct, w, h }; this.bind(12, s.t); gl.uniform2f(q.u.uPx, 1 / s.w, 1 / s.h); gl.uniform3f(q.u.uCut, 1.0 - .38 * env.night, .28, i ? 0 : 1); this.quad('down', K[i]); }
    q = this.p.up; gl.useProgram(q.p); gl.uniform1i(q.u.uT, 12); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); for (let i = K.length - 1; i > 0; i--) { this.bind(12, K[i].t); gl.uniform2f(q.u.uPx, 1 / K[i].w, 1 / K[i].h); gl.uniform1f(q.u.uMix, .62); this.quad('up', K[i - 1]); } gl.disable(gl.BLEND); gl.depthMask(true); this.bind(12, K[0].t);
  }
}
