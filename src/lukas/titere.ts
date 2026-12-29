import * as THREE from 'three';
import { PIEZAS } from './piezas';

type P2 = [number, number];
/** Hueso: hace girar piezas enteras alrededor de p. Solo las colas (curva) se doblan, a lo largo de a-b. Todo en píxeles de la foto original. */
export interface Hueso { n: string; p: P2; a: P2; b: P2; curva?: number; k?: number }
/** Pieza cortada: h, los huesos que la mueven; r, su lugar en la foto (x, y, ancho, alto); t, su lugar en la hoja de piezas (de 0 a 1). */
export interface Pieza { h: number[]; r: number[]; t: number[] }
export interface Ficha {
  id: string; nombre: string;
  /** Recorte dentro de la foto original. */
  x: number; y: number; w: number; h: number;
  /** Punto de apoyo: ahí queda el origen del títere. */
  base: P2;
  ojos?: [number, number, number, number][];
  /** Tono del párpado; si falta, se toma la piel de encima del ojo. */
  parpado?: string;
  /** Cómo reacciona al tocarlo. */
  gracia: 'salto' | 'vuelta' | 'saludo' | 'columpio';
  tono: number; relieve?: number;
}
const MAX = 8, cargador = new THREE.TextureLoader();
const textura = (url: string) => { const t = cargador.load(url); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
const memoria = new Map<string, { color: THREE.Texture; z: THREE.Texture }>();

const VERTICE = `
  uniform sampler2D mapaZ; uniform vec4 uP[${MAX}], uC[${MAX}], uRect; uniform float uPeso[${MAX}]; uniform int uN;
  uniform vec2 uTam, uBase, uResp; uniform float uLado, uRelieve; varying vec2 vP;
  void main(){ vec2 p=uRect.xy+vec2(uv.x,1.-uv.y)*uRect.zw, q=p; vP=p;
    for(int i=0;i<${MAX};i++){ if(i>=uN) break; if(uPeso[i]<.5) continue;
      vec2 a=uC[i].xy, ab=uC[i].zw-a; float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1.),0.,1.);
      float g=uP[i].z*mix(1.,t*t*1.6+t*.2,uP[i].w), c=cos(g), s=sin(g);
      q=mat2(c,s,-s,c)*(q-uP[i].xy)+uP[i].xy; }
    float cl=cos(uLado), sl=sin(uLado); q=mat2(cl,sl,-sl,cl)*(q-uBase)*uResp+uBase;
    vec3 v=vec3((q.x-uBase.x)/uTam.y,(uBase.y-q.y)/uTam.y,(texture2D(mapaZ,vec2(p.x/uTam.x,1.-p.y/uTam.y)).r-.5)*uRelieve);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.); }`;
const PIXEL = `
  uniform sampler2D mapa, mapaZ; uniform vec2 uTam, uLuz; uniform vec4 uOjo[2], uRect, uAt; uniform float uParp, uBrillo; uniform vec4 uParpado; varying vec2 vP;
  vec4 foto(vec2 p){ vec2 q=uAt.xy+(p-uRect.xy)/uRect.zw*uAt.zw; return texture2D(mapa,vec2(q.x,1.-q.y)); }
  void main(){ vec4 c=foto(vP); vec2 p=vP, vUv=vec2(p.x/uTam.x,1.-p.y/uTam.y);
    for(int i=0;i<2;i++){ vec4 o=uOjo[i]; if(o.z<=0.) continue; vec2 e=(p-o.xy)/o.zw; float d=dot(e,e), l=-1.+2.1*uParp;
      if(d<1.){ float borde=l*sqrt(max(0.,1.-e.x*e.x));
        if(e.y<borde){ vec2 s=p-vec2(0.,o.w*(1.55+.5*e.y)); vec4 piel=mix(foto(s),vec4(uParpado.rgb*(1.12-.3*e.y*e.y),1.),uParpado.a);
          float raya=smoothstep(.34,.0,borde-e.y); c.rgb=mix(c.rgb,mix(piel.rgb,piel.rgb*.25,raya),smoothstep(1.,.8,d)); } } }
    vec2 k=vec2(.012,.012*uTam.x/uTam.y); float gx=texture2D(mapaZ,vUv+vec2(k.x,0.)).r-texture2D(mapaZ,vUv-vec2(k.x,0.)).r, gy=texture2D(mapaZ,vUv+vec2(0.,k.y)).r-texture2D(mapaZ,vUv-vec2(0.,k.y)).r;
    float luz=clamp(-dot(vec2(gx,gy),uLuz)*1.5,-.2,.32);
    c.rgb=c.rgb*(1.04+luz)+uBrillo*.25; if(c.a<.02) discard; gl_FragColor=c; }`;

/** Un muñequito armado con piezas cortadas de la foto, como una marioneta articulada: cada parte gira entera y no estira a las vecinas. */
export class Titere {
  raiz = new THREE.Group();
  malla = new THREE.Object3D(); private huesos: Hueso[];
  sombra: THREE.Mesh;
  /** Lo que se le ponga encima de la cabeza y gira con ella. */
  private inclina = new THREE.Object3D(); private tocado = new THREE.Object3D();
  /** Hacia dónde mira, de -1 a 1. */
  mira = { x: 0, y: 0 };
  accion = 99; empuje = 0;
  /** Actuación: ángulos extra por hueso y movimiento del cuerpo, los pone el guion de cada escena. */
  /** Ángulos exactos por número de hueso, cuando imita a una persona. */
  fijo = new Map<number, number>();
  pose: Record<string, number> = {}; cuerpo = { x: 0, y: 0, giro: 0, est: 0 };
  private u: Record<string, THREE.IUniform>; private semilla = Math.random() * 50;
  private parp = 2 + Math.random() * 3; private oreja = 1 + Math.random() * 3; private tocada = 99;

  constructor(public f: Ficha, base: string, private quieto = false) {
    const { huesos, piezas } = PIEZAS[f.id]; this.huesos = huesos;
    let m = memoria.get(f.id);
    if (!m) { m = { color: textura(`${base}${f.id}-p.webp`), z: textura(`${base}${f.id}-z.webp`) }; memoria.set(f.id, m); }
    const V = (n: number) => Array.from({ length: n }, () => new THREE.Vector4());
    this.u = {
      mapa: { value: m.color }, mapaZ: { value: m.z }, uP: { value: V(MAX) }, uC: { value: V(MAX) }, uN: { value: huesos.length },
      uTam: { value: new THREE.Vector2(f.w, f.h) }, uBase: { value: new THREE.Vector2(f.base[0] - f.x, f.base[1] - f.y) }, uResp: { value: new THREE.Vector2(1, 1) },
      uLado: { value: 0 }, uRelieve: { value: (f.relieve ?? 0.28) * 0.5 }, uLuz: { value: new THREE.Vector2(0.6, 1) }, uOjo: { value: V(2) }, uParp: { value: 0 }, uBrillo: { value: 0 }, uParpado: { value: new THREE.Vector4() },
    };
    if (f.parpado) { const n = parseInt(f.parpado.slice(1), 16); this.u.uParpado.value.set((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1); }
    huesos.forEach((h, i) => {
      this.u.uP.value[i].set(h.p[0] - f.x, h.p[1] - f.y, 0, h.curva ?? 0);
      this.u.uC.value[i].set(h.a[0] - f.x, h.a[1] - f.y, h.b[0] - f.x, h.b[1] - f.y);
    });
    f.ojos?.forEach((o, i) => this.u.uOjo.value[i].set(o[0] - f.x, o[1] - f.y, o[2], o[3]));
    for (const { h, r, t } of piezas) {
      const propio = { uPeso: { value: Array.from({ length: MAX }, (_, i) => (h.includes(i) ? 1 : 0)) }, uRect: { value: new THREE.Vector4(...r) }, uAt: { value: new THREE.Vector4(...t) } };
      const n = (x: number) => Math.max(4, Math.round((x / f.h) * 36)), p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, n(r[2]), n(r[3])), new THREE.ShaderMaterial({ uniforms: { ...this.u, ...propio }, vertexShader: VERTICE, fragmentShader: PIXEL, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
      p.frustumCulled = false; this.malla.add(p);
    }
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, uniforms: { a: { value: 0.4 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;uniform float a;void main(){gl_FragColor=vec4(.12,.03,.12,a*pow(max(0.,1.-dot(v,v)),1.3));}',
    }));
    this.sombra.scale.x = (f.w / f.h) * 0.95; this.sombra.scale.y = this.sombra.scale.x;
    this.inclina.add(this.tocado); this.malla.add(this.inclina); this.raiz.add(this.sombra, this.malla);
  }
  orden(n: number) { this.sombra.renderOrder = n; this.malla.renderOrder = n + 1; this.malla.children.forEach((p, i) => { p.renderOrder = n + 1 + i * 0.01; }); return this; }
  /** Prende un adorno a la cabeza; llega puesto en su lugar sobre el muñequito quieto. */
  prender(o: THREE.Object3D) {
    const h = this.huesos.find((q) => q.n === 'cabeza')!, f = this.f; this.tocado.position.set((h.p[0] - f.base[0]) / f.h, (f.base[1] - h.p[1]) / f.h, 0);
    o.position.sub(this.tocado.position); this.tocado.add(o);
  }
  tocar() { if (this.accion > 1.1) this.accion = 0; this.tocada = 0; this.empuje = Math.min(1.6, this.empuje + 0.9); }
  /** ¿El rayo toca al muñequito? Con algo de margen, para dedos. */
  toca(r: THREE.Ray) {
    const m = this.malla, p = new THREE.Vector3(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -m.getWorldPosition(p).z);
    if (!r.intersectPlane(plano, p)) return false;
    m.worldToLocal(p);
    const bx = (this.f.base[0] - this.f.x) / this.f.h, by = (this.f.base[1] - this.f.y) / this.f.h, W = this.f.w / this.f.h;
    const u = (p.x + bx) / W, v = (by - p.y);
    return Math.hypot((u - 0.5) * 2, (v - 0.5) * 2) < 1.12;
  }
  indices(n: string) { return this.huesos.flatMap((h, i) => (h.n === n ? [i] : [])); }
  /** Dónde quedó en el mundo un punto de la foto (una mano, un pincel) que va en ese hueso, con la pose actual. */
  punto(px: number, py: number, hueso: string | number[], o = new THREE.Vector3()) {
    const f = this.f; let x = px - f.x, y = py - f.y;
    for (const i of typeof hueso === 'string' ? this.indices(hueso).slice(0, 1) : hueso) { const P = this.u.uP.value[i] as THREE.Vector4; const c = Math.cos(P.z), s = Math.sin(P.z), dx = x - P.x, dy = y - P.y; x = c * dx - s * dy + P.x; y = s * dx + c * dy + P.y; }
    const B = this.u.uBase.value as THREE.Vector2, S = this.u.uResp.value as THREE.Vector2; const cl = Math.cos(this.u.uLado.value), sl = Math.sin(this.u.uLado.value), ex = x - B.x, ey = y - B.y; x = cl * ex - sl * ey + B.x; y = sl * ex + cl * ey + B.y;
    this.malla.updateWorldMatrix(true, false);
    return this.malla.localToWorld(o.set(((x - B.x) * S.x) / f.h, ((B.y - y) * S.y) / f.h, 0));
  }
  /** baile: 0 a 1. fase: golpes de la canción, los pares son los fuertes. */
  actualizar(t: number, dt: number, baile: number, fase: number) {
    const s = this.semilla, T = t + s, g = this.f.gracia, a = this.accion += dt; this.tocada += dt;
    const golpe = Math.exp(-5 * (fase - Math.floor(fase))) * baile, mece = Math.sin(fase * Math.PI) * baile, calma = this.quieto ? 0.35 : 1;
    this.empuje *= Math.exp(-dt * 0.7);
    if ((this.parp -= dt) < -0.16) this.parp = 1.6 + Math.random() * 3.5;
    if ((this.oreja -= dt) < -0.5) this.oreja = 1.5 + Math.random() * 4;
    const tic = this.oreja < 0 ? Math.sin(this.oreja * 25) * 0.28 : 0;
    this.u.uParp.value = this.parp < 0 ? Math.sin((-this.parp / 0.16) * Math.PI) : this.tocada < 0.5 ? Math.sin((this.tocada / 0.5) * Math.PI) * 0.9 : 0;

    const onda = a < 1.4 ? Math.sin(a * 17) * Math.sin((a / 1.4) * Math.PI) : 0;
    this.huesos.forEach((h, i) => {
      const k = h.k ?? 1, n = h.n; let ang = 0;
      if (n === 'cabeza') ang = Math.sin(T * 0.9) * 0.045 * calma + mece * 0.13 + golpe * 0.05 + this.mira.x * 0.07 + onda * 0.08;
      else if (n === 'oreja') ang = tic + Math.sin(T * 1.3 + i) * 0.04 + golpe * 0.22 + onda * 0.25;
      else if (n === 'cola') ang = Math.sin(T * 1.6) * 0.3 * calma + Math.sin(fase * Math.PI - 0.8) * baile * 0.45 + onda * 0.5;
      else if (n === 'brazo' || n === 'mano') ang = Math.sin(T * 1.1 + i * 1.7) * 0.06 * calma + Math.sin(fase * Math.PI + i * 2) * baile * 0.22 + onda * 0.34;
      else if (n === 'pierna' || n === 'apoyo') ang = Math.sin(T * 1.2 + i * 2.1) * 0.07 * calma + Math.sin(fase * Math.PI + i * 2.4) * baile * 0.22 + onda * 0.2;
      else if (n === 'codo') ang = Math.sin(T * 1.2 + i) * 0.05 * calma + onda * 0.3;
      else if (n === 'cria') ang = Math.sin(T * 1.4) * 0.06 * calma + mece * 0.12;
      else if (n === 'torso') ang = Math.sin(T * 0.8) * 0.02 * calma + mece * 0.07;
      const tope = n === 'cabeza' ? (this.f.id[0] === 'w' ? 0.1 : 0.2) : n === 'apoyo' ? 0.2 : 0.75;
      this.u.uP.value[i].z = this.fijo.get(i) ?? THREE.MathUtils.clamp(ang * k + (this.pose[n] ?? 0), -tope, tope);
    });
    // Los adornos de la cabeza siguen también a la cintura, si la tiene
    const P = this.u.uP.value as THREE.Vector4[], ic = this.huesos.findIndex((h) => h.n === 'cabeza'), it = this.huesos.findIndex((h) => h.n === 'torso');
    if (ic >= 0) {
      let gira = P[ic].z; if (it >= 0) { gira += P[it].z; const B = this.u.uBase.value, c = Math.cos(P[it].z), z = Math.sin(P[it].z), dx = P[ic].x - P[it].x, dy = P[ic].y - P[it].y; this.tocado.position.set((c * dx - z * dy + P[it].x - B.x) / this.f.h, (B.y - (z * dx + c * dy + P[it].y)) / this.f.h, 0); }
      this.tocado.rotation.z = -gira;
    }
    // Aplastar y estirar: le quita lo tieso al salto
    let y = 0, est = 0, giro = 0, yaw = this.mira.x * 0.32 + Math.sin(T * 0.6) * 0.14 * calma + mece * 0.2, x = 0;
    if (a < 1.1) {
      const f = a / 1.1;
      if (g === 'salto' || g === 'vuelta') {
        const v = Math.min(1, Math.max(0, (f - 0.16) / 0.6));
        y = Math.sin(v * Math.PI) * (g === 'salto' ? 0.42 : 0.55);
        est = f < 0.16 ? -Math.sin((f / 0.16) * Math.PI) * 0.09 : f > 0.76 ? -Math.sin(((f - 0.76) / 0.24) * Math.PI) * 0.07 : Math.sin(v * Math.PI) * 0.04;
        if (g === 'vuelta') giro = -(v * v * (3 - 2 * v)) * Math.PI * 2;
      } else if (g === 'saludo') est = Math.sin(f * Math.PI * 3) * 0.03 * (1 - f);
    }
    y += this.cuerpo.y; x += this.cuerpo.x;
    y += Math.abs(Math.sin(fase * Math.PI)) * 0.06 * baile;
    const res = Math.sin(T * 1.7) * 0.007 * calma - golpe * 0.02 + est + this.cuerpo.est * 0.6;
    this.u.uResp.value.set(1 - res * 0.7, 1 + res);
    this.u.uLado.value = Math.sin(T * 0.7) * 0.01 * calma + mece * 0.05; this.inclina.rotation.z = -this.u.uLado.value;
    this.u.uLuz.value.set(0.5 + this.mira.x * 1.2 + Math.sin(T * 0.5) * 0.4, 0.9 + this.mira.y);
    this.u.uBrillo.value = this.tocada < 0.3 ? 1 - this.tocada / 0.3 : 0;
    this.malla.rotation.set(-this.mira.y * 0.14, yaw, 0);
    if (giro) { const c = 0.45; this.malla.position.set(Math.sin(giro) * c + x, y + c - Math.cos(giro) * c, 0); this.malla.rotation.z = giro; }
    else { this.malla.position.set(x, y, 0); this.malla.rotation.z = this.cuerpo.giro; }
    this.sombra.scale.x = (this.f.w / this.f.h) * 0.95 * (1 - Math.min(0.6, y * 0.7)); ((this.sombra.material as THREE.ShaderMaterial).uniforms.a.value) = 0.42 * (1 - Math.min(0.8, y));
  }
}

/** Recorte sin huesos: rama, plantas. */
export function recorte(id: string, base: string, w: number, h: number) {
  const t = textura(`${base}${id}.webp`);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / h, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: t } }, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=texture2D(m,v);if(gl_FragColor.a<.02)discard;}',
  }));
  return m;
}
