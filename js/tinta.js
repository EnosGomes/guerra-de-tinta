/* TINTA: quem pintou o quê.
   Duas camadas: o chão (fino, 10 cm, é o que vale ponto) e um volume (25 cm) para parede, carro e telhado.
   Cada ponto guarda a força da tinta das duas equipes; o desenho da borda sai no material. */
import * as THREE from 'three';
import { Camada, ALT } from './camada.js';
export class Tinta extends Camada {
  constructor(W, D, mundo, modo) { super(W, D, mundo, modo); const lin = t => { t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
    this.tA = lin(new THREE.DataTexture(this.a, this.nx, this.nz, THREE.RGFormat)); this.tV = lin(new THREE.Data3DTexture(this.v, this.vx, this.vz, this.vy)); this.tV.format = THREE.RGFormat; this.tv = 0; }
  sobe(dt) { if (this.sujoA) { this.tA.needsUpdate = true; this.sujoA = false; } if ((this.tv -= dt) <= 0 && this.sujoV) { this.tV.needsUpdate = true; this.sujoV = false; this.tv = this.nx > 700 ? .1 : .07; } }
  fim() { this.tA.dispose(); this.tV.dispose(); }
}
/* uniforms divididos por tudo que recebe tinta */
export const U = { tA: { value: null }, tV: { value: null }, tam: { value: new THREE.Vector3(1, 1, ALT) }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, modo: { value: 0 }, bril: { value: 1 }, tC: { value: null } };
/* onde tem telhado não cai neve */
export function abrigo(W, D, casas) { const n = Math.ceil(W * 4), m = Math.ceil(D * 4), d = new Uint8Array(n * m * 2); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / 4 - W / 2, z = (j + .5) / 4 - D / 2; for (const c of casas) { const a = x - c.x, b = z - c.z; if (Math.abs(a * c.co - b * c.si) < c.hw && Math.abs(a * c.si + b * c.co) < c.hd) d[(j * n + i) * 2] = 255; } } const t = new THREE.DataTexture(d, n, m, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
/* a neve daquele lado do telhado caiu (ou voltou): mostra (ou esconde) a telha */
export function descobre(t, W, D, c, s, nua) { const { width: n, height: m, data: d } = t.image, R = Math.hypot(c.hw, c.hd) + 1.2; for (let j = Math.max(0, (c.z - R + D / 2) * 4 | 0); j < Math.min(m, (c.z + R + D / 2) * 4); j++) for (let i = Math.max(0, (c.x - R + W / 2) * 4 | 0); i < Math.min(n, (c.x + R + W / 2) * 4); i++) { const a = (i + .5) / 4 - W / 2 - c.x, b = (j + .5) / 4 - D / 2 - c.z, lz = (a * c.si + b * c.co) * (s ? -1 : 1); if (Math.abs(a * c.co - b * c.si) < c.hw + .8 && lz > .1 && lz < c.hd + .9) d[(j * n + i) * 2 + 1] = nua ? 255 : 0; } t.needsUpdate = true; }
const RUIDO = `float h3(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y);}`;
export function comTinta(m) {
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { antes(s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler3D;uniform sampler2D tA;uniform sampler3D tV;uniform vec3 tam,c1,c2;uniform float modo,bril;uniform sampler2D tC;varying vec3 vW,vWN;float ink=0.,inkH=0.,nv=0.;vec3 inkC=vec3(0.);${RUIDO}`)
      .replace('float roughnessFactor=', `{vec3 wn=normalize(vWN);vec2 uv=vW.xz/tam.xy+.5;vec2 t=vW.y<.6&&wn.y>.5?texture(tA,uv).rg:texture(tV,vec3(uv,(vW.y+wn.y*.02)/tam.z)).rg;
if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||vW.y>tam.z)t=vec2(0.);vec2 pn=abs(wn.y)>.5?vW.xz:vec2(vW.x+vW.z,vW.y);float n=vn(pn*3.1)*.6+vn(pn*8.7)*.4,fi=vn(pn*1.7+4.);float mx=max(t.r,t.g);
float d=mx+(n-.5)*.5*smoothstep(.04,.3,mx);ink=smoothstep(.46,.54,d);if(modo<.5){inkC=mix(c1,c2,smoothstep(-.04,.04,t.g-t.r+(n-.5)*.25));inkH=smoothstep(.44,.86,d)*.05+(n*.016+fi*.034)*ink;
diffuseColor.rgb=mix(diffuseColor.rgb,inkC*(.86+.26*fi),ink);}
else if(modo<1.5){ink=smoothstep(.16,.6,d);inkH=ink*(n*.004+fi*.012);diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.5,.58),ink);inkC=diffuseColor.rgb;ink*=.95;}
else{vec2 tc=uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.?texture(tC,uv).rg:vec2(0.);float ab=vW.y<2.7?tc.r:tc.g,lado=step(abs(wn.y),.5),tr=ink*step(.5,wn.y);nv=max(smoothstep(.28,.62,wn.y+(n-.5)*.3),lado*(1.-smoothstep(0.,.34,vW.y+(fi-.5)*.5)))*(1.-ab);nv=max(nv,ink*lado*.95);tr*=1.-ab;
vec3 sn=mix(vec3(.6,.69,.82),vec3(.86,.9,.95),smoothstep(.1,.9,fi*.65+n*.35));sn=mix(sn,vec3(.36,.49,.7),tr*.72);diffuseColor.rgb=mix(diffuseColor.rgb,sn,nv);inkH=nv*(n*.03+fi*.1)-tr*.06*(.7+n*.6);ink=0.;}}
float roughnessFactor=`)
      .replace('float metalnessFactor=oD.w;', 'float metalnessFactor=oD.w*(1.-ink);roughnessFactor=mix(mix(roughnessFactor,.13,ink),.8,nv);metalnessFactor*=1.-nv;')
      .replace('normal=normalize(abs(det)*normal-gr);}', `normal=normalize(abs(det)*normal-gr*(1.-max(ink,nv)*.85));vec3 g2=sign(det)*(dFdx(inkH)*r1+dFdy(inkH)*r2);normal=normalize(abs(det)*normal-g2);}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(modo<.5)totalEmissiveRadiance+=inkC*ink*.1;if(nv>.5){float br=step(.9965,h3(floor(vW.xz*55.)+floor(vViewPosition.xy*.6)));totalEmissiveRadiance+=br*.7*bril*(1.-smoothstep(5.,16.,vViewPosition.z));}')
      .replace('#include <opaque_fragment>', 'if(ink>0.){vec3 vd=normalize(vViewPosition),rf=inverseTransformDirection(reflect(-vd,normal),viewMatrix);float fr=pow(1.-max(dot(normal,vd),0.),4.),br=smoothstep(.45,.8,vn(rf.xz*5.+vW.xz*.35));outgoingLight=mix(outgoingLight,inkC*dot(outgoingLight,vec3(.45)),ink*.3);outgoingLight+=ink*bril*(.12*fr+(.05+.5*fr)*br*.55)*mix(vec3(1.,.8,.6),vec3(.75,.88,1.),clamp(rf.y*1.5,0.,1.))*smoothstep(-.1,.3,rf.y);if(modo>.5)outgoingLight=mix(outgoingLight,mix(vec3(.5,.62,.74),vec3(.3,.52,.8),clamp(rf.y,0.,1.))*(.75+.5*br),ink*clamp((.07+.85*fr+.16*br)*bril,0.,.85));}\n#include <opaque_fragment>'); };
  return m;
}
/* capim em tufos: cobre os quintais e muda de cor quando leva tinta */
export function capim(pontos, vento) {
  const P = [], N = []; for (let i = 0; i < 4; i++) { const a = i * 1.7, x = Math.cos(a) * .07, z = Math.sin(a) * .07, w = .022, c = Math.cos(a * 2.3) * w, s = Math.sin(a * 2.3) * w, h = .15 + i * .035, l = .07; P.push(x - c, 0, z - s, x + c, 0, z + s, x + Math.cos(a) * l, h, z + Math.sin(a) * l); for (let k = 0; k < 3; k++) N.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, envMapIntensity: .4 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { vento }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D tA;uniform vec3 tam,c1,c2;uniform float vento,modo;varying vec4 vI;varying float vY;').replace('#include <begin_vertex>', `#include <begin_vertex>
vec2 ba=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);vec2 ti=texture2D(tA,ba/tam.xy+.5).rg;float k=smoothstep(.4,.6,max(ti.r,ti.g));vI=vec4(ti.r>ti.g?c1:c2,k);if(modo>1.5)vI=vec4(.86,.91,.97,.55+.4*position.y*4.5);else if(modo>.5)vI=vec4(.05,.12,.05,k*.45);vY=position.y*4.5;transformed.y*=1.-k*.45;transformed.x+=sin(vento*1.8+ba.x*.6+ba.y*.4)*.05*position.y*3.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vI;varying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.55+vY*.75;diffuseColor.rgb=mix(diffuseColor.rgb,vI.rgb*(.7+vY*.4),vI.a);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  const k = new THREE.InstancedMesh(g, m, pontos.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), p = new THREE.Vector3(), t = new THREE.Vector3();
  pontos.forEach(([x, z, y], i) => { const r = (i * .618) % 1; k.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, r * 6.28, 0)), t.setScalar(.75 + r * .7))); k.setColorAt(i, c.setHSL(.24 + r * .05, .5, .3 + r * .12)); }); k.receiveShadow = true; k.frustumCulled = false; return k;
}
