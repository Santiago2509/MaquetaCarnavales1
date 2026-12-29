import * as THREE from 'three';
import type { Confeti } from '../confeti';
import { BOCA, type Imitador } from './guardian';
import { F } from './reparto';
import { recorte, Titere } from './titere';

/** Lo que pasa con cada gesto, en el orden en que se le propone a la persona. */
export type Signo = 'siembra' | 'amigos' | 'semilla' | 'noche' | 'boca' | 'salto';
const PASOS: [Signo, string, string][] = [
  ['siembra', 'Levanta los dos brazos', '¡Floreció la siembra!'],
  ['amigos', 'Abre los brazos en cruz', '¡Llegaron sus amigos!'],
  ['semilla', 'Junta las manos en el pecho y luego sepáralas', '¡Reventó la semilla!'],
  ['noche', 'Tápate la cara con las manos', '¡Se hizo de noche!'],
  ['boca', 'Abre bien la boca', '¡Sopla hojas!'],
  ['salto', 'Pega un salto', '¡Talco para todos!'],
];
const TALCO = ['#ffffff', '#ffffff', '#ffd1de', '#fff1d6', '#bfe9e4'], ORO = ['#ffd84a', '#fff3b0', '#ff9a2e'];
const suave = (dt: number, v: number) => 1 - Math.exp(-v * dt), PLANO = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

/** Nubes de talco, luciérnagas y chispas. */
class Polvo {
  private N = 220; private p = new Float32Array(this.N * 3); private c = new Float32Array(this.N * 3); private d = new Float32Array(this.N * 2);
  private x = Array.from({ length: this.N }, () => ({ vx: 0, vy: 0, vida: 0, dura: 1, tam: 1, crece: 0, freno: 1, cae: 0 })); private sig = 0; private tono = new THREE.Color(); puntos: THREE.Points;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('tono', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('dato', new THREE.BufferAttribute(this.d, 2));
    this.puntos = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uAlto: { value: 1000 } },
      vertexShader: 'attribute vec3 tono;attribute vec2 dato;uniform float uAlto;varying vec3 t;varying float a;void main(){t=tono;a=dato.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=min(400.,dato.x*uAlto/10.);}',
      fragmentShader: 'varying vec3 t;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(t,a*smoothstep(1.,.45,d));}' }));
    this.puntos.frustumCulled = false; this.puntos.renderOrder = 55;
  }
  echar(n: number, x: number, y: number, o: { fuerza: number; tam: number; crece?: number; dura: number; freno?: number; cae?: number; ancho?: number; arriba?: number; colores: string[] }) {
    for (let k = 0; k < n; k++) {
      const i = this.sig = (this.sig + 1) % this.N, a = Math.random() * Math.PI * 2, f = o.fuerza * (0.3 + Math.random() * 0.7), q = this.x[i];
      this.p.set([x + (Math.random() - 0.5) * (o.ancho ?? 0), y, 0], i * 3); this.tono.set(o.colores[Math.floor(Math.random() * o.colores.length)]).convertLinearToSRGB().toArray(this.c, i * 3);
      Object.assign(q, { vx: Math.cos(a) * f, vy: Math.sin(a) * f * 0.6 + (o.arriba ?? 0) * Math.random(), vida: 0, dura: o.dura * (0.6 + Math.random() * 0.6), tam: o.tam * (0.5 + Math.random() * 0.7), crece: o.crece ?? 0, freno: o.freno ?? 1.5, cae: o.cae ?? 0 });
    }
  }
  actualizar(dt: number, alto: number) {
    (this.puntos.material as THREE.ShaderMaterial).uniforms.uAlto.value = alto; this.puntos.visible = false;
    this.x.forEach((q, i) => {
      if (q.vida >= q.dura) { this.d[i * 2 + 1] = 0; return; } this.puntos.visible = true; q.vida += dt; const r = Math.exp(-q.freno * dt), v = Math.min(1, q.vida / q.dura);
      q.vx *= r; q.vy = q.vy * r - q.cae * dt; this.p[i * 3] += q.vx * dt; this.p[i * 3 + 1] += q.vy * dt; this.d[i * 2] = q.tam * (1 + q.crece * v); this.d[i * 2 + 1] = Math.min(1, v * 8) * (1 - v) * 0.7;
    });
    for (const a of ['position', 'tono', 'dato']) this.puntos.geometry.attributes[a].needsUpdate = true;
  }
  limpiar() { this.x.forEach((q) => { q.vida = q.dura; }); }
}

/** Flor de papel cortado con su tallo. */
function flor(tono: string, centro: string, n: number) {
  const l = document.createElement('canvas'); l.width = 200; l.height = 400; const c = l.getContext('2d')!; c.lineCap = 'round';
  c.strokeStyle = '#1f7a3d'; c.lineWidth = 13; c.beginPath(); c.moveTo(100, 400); c.quadraticCurveTo(78, 260, 100, 104); c.stroke();
  for (const [y, s] of [[300, 1], [235, -1]]) { c.fillStyle = s > 0 ? '#36a852' : '#2a9148'; c.beginPath(); c.moveTo(90, y); c.quadraticCurveTo(90 + s * 40, y - 70, 90 + s * 84, y - 62); c.quadraticCurveTo(90 + s * 66, y + 4, 90, y); c.fill(); }
  c.translate(100, 100); for (const [r, w, k] of [[94, 1, tono], [64, 0.72, centro]] as const) { c.fillStyle = k; for (let i = 0; i < n; i++) { c.save(); c.rotate(((i + (w < 1 ? 0.5 : 0)) / n) * Math.PI * 2); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-34 * w, -r * 0.45, -26 * w, -r * 0.9, 0, -r); c.bezierCurveTo(26 * w, -r * 0.9, 34 * w, -r * 0.45, 0, 0); c.fill(); c.restore(); } }
  c.fillStyle = '#43102f'; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.fillStyle = '#ffcb45'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(Math.cos(i * 0.785) * 12, Math.sin(i * 0.785) * 12, 3.6, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.NoColorSpace; return new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { m: { value: t } }, vertexShader: PLANO, fragmentShader: 'uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=texture2D(m,v);if(gl_FragColor.a<.02)discard;gl_FragColor.rgb/=max(gl_FragColor.a,.01);}' });
}

export class Ritual {
  grupo = new THREE.Group(); private polvo = new Polvo(); private noche: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private jardin = new THREE.Group();
  private amigos: { t: Titere; g: THREE.Group; x: number; alto: number; ancha: boolean }[] = []; private semilla: THREE.Sprite;
  private hechos = new Set<Signo>(); private signo: Signo | '' = ''; private nuevo: Signo | '' = ''; private dura = 0; private propone = 0; private estaba = false;
  private n = 0; private flora = 0; private visita = 0; private impulso = 0; private quedan = 0; private carga = 0; private enAire = false; private a = new THREE.Vector3(); private b = new THREE.Vector3(); private soplo = 0;
  constructor(private c: Imitador, fotos: string, private hojas: Confeti, private colores: string[], private pio: (f: number) => void, private decir: (m: string, ms?: number) => void) {
    // Noche: tapa el telón desde el sol hacia afuera y el sol queda convertido en luna
    this.noche = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uV: { value: new THREE.Vector2() }, uS: { value: new THREE.Vector3() }, n: { value: 0 }, t: { value: 0 } }, vertexShader: PLANO, fragmentShader: `
      uniform vec2 uV; uniform vec3 uS; uniform float n, t; varying vec2 v; float az(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 p=vec2(v.x,1.-v.y)*uV, d=p-uS.xy; float r=length(d), R=n*length(uV)*1.05, a=smoothstep(R,R-3.,r); if(a<=0.) discard;
        float loma=uS.y+uS.z*1.02-26.+sin(p.x/uV.x*5.+.6)*14.; vec3 c=mix(vec3(.05,.05,.17),vec3(.13,.11,.33),clamp(p.y/loma,0.,1.));
        c=mix(c,c*1.35,step(.5,fract(atan(d.y,d.x)*18./6.28318)));
        vec2 g=floor(p/34.), h=fract(p/34.)-.5; float z=az(g); vec2 o=vec2(az(g+3.),az(g+7.))*.6-.3; float e=step(.62,z)*smoothstep(.02+.07*az(g+1.),0.,length(h-o)-.012); c+=e*vec3(1.,.93,.75)*(.55+.45*sin(t*2.5+z*60.));
        c=mix(c,vec3(.36,.32,.62),smoothstep(uS.z*1.16+1.,uS.z*1.16-1.,r)*.55); float m=smoothstep(uS.z+1.,uS.z-1.,r); vec3 k=vec3(1.,.95,.82);
        for(int i=0;i<6;i++){ float f=float(i); vec2 q=vec2(sin(f*2.4+1.)*(.45+.35*fract(f*.37)),cos(f*2.4+1.)*(.45+.35*fract(f*.37)))*uS.z; k=mix(k,vec3(.9,.82,.7),smoothstep(1.5,-1.5,length(d-q)-uS.z*(.08+.08*fract(f*.61)))); }
        c=mix(c,k,m); float s=smoothstep(-1.,1.,p.y-loma); gl_FragColor=vec4(mix(c,vec3(.04,.03,.14),s),a*mix(1.,.55,s)); }` })); this.noche.renderOrder = 1;
    const M = [flor('#ff5a7d', '#ffb3c6', 8), flor('#ffcb45', '#fff1d6', 9), flor('#c9aef2', '#ff5a7d', 7), flor('#ff8a3c', '#ffe08a', 8)], G = new THREE.PlaneGeometry(0.5, 1).translate(0, 0.5, 0);
    ([[-0.27, 0.5, 0], [0.29, 0.55, 2], [-0.38, 0.62, 1], [0.4, 0.42, 3], [-0.2, 0.3, 3], [0.2, 0.31, 1], [-0.56, 0.5, 2], [0.57, 0.6, 0], [-0.75, 0.6, 3], [0.76, 0.5, 1], [-0.31, 0.2, 2, 1], [0.12, 0.17, 0, 1], [-0.1, 0.15, 1, 1], [0.34, 0.21, 2, 1], [0.7, 0.24, 3, 1], [-0.68, 0.25, 0, 1]] as number[][]).forEach(([x, e, m, frente], i) => {
      const p = new THREE.Mesh(G, M[m]); p.position.set(x, frente ? -0.035 : 0.05, 0); p.renderOrder = frente ? 32 : 14; p.userData = { e, i, r: (i * 0.37) % 0.6 }; this.jardin.add(p);
    });
    ([[-0.42, 0.3], [0.42, 0.3], [-0.27, 0.2], [0.29, 0.21], [-0.55, 0.2], [0.56, 0.19]] as const).forEach(([x, e], i) => { const p = recorte('b2', fotos, 172, 156), caja = new THREE.Group(); p.position.y = 0.4; caja.add(p); caja.position.set(x, i < 2 ? 0.08 : 0, 0); p.renderOrder = i < 2 ? 15 : 30; caja.userData = { e, i, r: 0 }; this.jardin.add(caja); });
    ([[F.aL, -0.3, 0.36, false], [F.oS, 0.3, 0.36, false], [F.zF, -0.68, 0.46, true], [F.oB, 0.72, 0.46, true]] as const).forEach(([f, x, alto, ancha], i) => { const t = new Titere(f, fotos).orden(40 + i * 2), g = new THREE.Group(); g.add(t.raiz); g.visible = false; this.grupo.add(g); this.amigos.push({ t, g, x, alto, ancha }); });
    const l = document.createElement('canvas'); l.width = l.height = 128; const k = l.getContext('2d')!, q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fffde8'); q.addColorStop(0.22, '#ffe45c'); q.addColorStop(0.45, 'rgba(255,170,40,.6)'); q.addColorStop(1, 'rgba(255,90,0,0)'); k.fillStyle = q; k.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(l); tx.colorSpace = THREE.NoColorSpace; this.semilla = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false })); this.semilla.renderOrder = 50;
    this.grupo.add(this.noche, this.jardin, this.semilla, this.polvo.puntos);
  }
  soltar() { this.signo = this.nuevo = ''; this.n = this.flora = this.visita = this.impulso = this.quedan = this.carga = this.propone = this.soplo = 0; this.enAire = this.estaba = false; this.hechos.clear(); this.polvo.limpiar(); }
  private logro(s: Signo) {
    if (this.hechos.has(s)) return; this.hechos.add(s); const n = this.hechos.size; this.propone = 3.2;
    if (n === PASOS.length) { this.decir('¡Despertaste todo! Ahora juega y grábalo', 5000); this.impulso = 1; this.quedan = 6; } else this.decir(`${PASOS.find((p) => p[0] === s)![2]} Llevas ${n} de ${PASOS.length}`);
  }
  /** W, H: pantalla en píxeles. sol: centro y radio del sol del telón. pie: grupo del guardián. */
  actualizar(dt: number, t: number, fase: number, W: number, H: number, sol: { x: number; y: number; r: number }, pie: THREE.Group, pantalla: number) {
    const c = this.c, g = c.gesto, s = pie.scale.x, P = pie.position, ancho = (10 * W) / H;
    // Un gesto cuenta si se sostiene un momento
    const v: Signo | '' = g?.signo ?? ''; if (v !== this.nuevo) { this.nuevo = v; this.dura = 0; } this.dura += dt;
    if (this.nuevo !== this.signo && this.dura > (this.nuevo ? 0.16 : 0.28)) {
      const antes = this.signo; this.signo = this.nuevo;
      if (antes === 'semilla' && this.carga > 0.45) { const m = this.semilla.position; this.hojas.lanzar(120, m.x, m.y, 10, this.colores); this.polvo.echar(46, m.x, m.y, { fuerza: 9, tam: 0.42, dura: 1.3, freno: 2.2, colores: ORO }); this.impulso = 1; this.pio(330); setTimeout(() => this.pio(660), 110); this.logro('semilla'); }
      if (this.signo === 'siembra') { this.hojas.lanzar(110, P.x, P.y + s, 8, this.colores); this.pio(330); setTimeout(() => this.pio(495), 160); this.logro('siembra'); }
      if (this.signo === 'amigos') { if (this.visita < 0.3) { this.pio(262); setTimeout(() => this.pio(392), 140); } this.logro('amigos'); }
      if (this.signo === 'noche') { this.pio(147); this.logro('noche'); }
    }
    if (g && !this.estaba) this.propone = 0.01; this.estaba = !!g;
    if (this.propone > 0 && (this.propone -= dt) <= 0 && g) { const p = PASOS.find((q) => !this.hechos.has(q[0])); if (p) this.decir(p[1]); }

    this.n += ((this.signo === 'noche' ? 1 : 0) - this.n) * suave(dt, 5); this.noche.visible = this.n > 0.01; this.noche.scale.set(ancho, 10, 1); const u = this.noche.material.uniforms; u.n.value = Math.min(1, this.n * 1.08); u.t.value = t; u.uV.value.set(W, H); u.uS.value.set(sol.x, sol.y, sol.r * 0.86);
    if (this.n > 0.5 && Math.random() < dt * 16) this.polvo.echar(1, (Math.random() - 0.5) * ancho, P.y + Math.random() * s * 0.9, { fuerza: 0.6, tam: 0.26, dura: 2.4, freno: 0.2, colores: ORO });

    this.impulso *= Math.exp(-dt * 0.45); const alza = this.signo === 'siembra' ? 1 : this.impulso > 0.25 ? 0.9 : 0; this.flora += (alza - this.flora) * suave(dt, alza ? 2.6 : 1); this.jardin.position.copy(P); this.jardin.position.x = 0; this.jardin.scale.setScalar(s); this.jardin.visible = this.flora > 0.01;
    for (const p of this.jardin.children) { const { e, i, r } = p.userData, k = THREE.MathUtils.clamp((this.flora - r * 0.55) / 0.5, 0, 1), z = k <= 0 ? 0.001 : e * (1 + 1.9 * (k - 1) ** 3 + 0.9 * (k - 1) ** 2); p.scale.setScalar(Math.max(0.001, z)); p.rotation.z = Math.sin(t * 1.7 + i * 2) * 0.07 + Math.sin(fase * Math.PI + i) * 0.03; }

    this.quedan = this.signo === 'amigos' ? 5 : this.quedan - dt; this.visita += ((this.quedan > 0 ? 1 : 0) - this.visita) * suave(dt, this.quedan > 0 ? 3.2 : 2.4); const borde = ancho / 2 / s;
    for (const a of this.amigos) { a.g.visible = this.visita > 0.02 && (!a.ancha || borde > 0.95); if (!a.g.visible) continue; const l = Math.sign(a.x), f = borde + 0.3, x = Math.abs(a.x) * this.visita + f * (1 - this.visita), camina = Math.min(1, (1 - this.visita) * 4); a.g.position.set(l * x * s, P.y - s * (a.ancha ? 0.02 : 0.07) + Math.abs(Math.sin(x * 14)) * 0.05 * s * camina, 0); a.g.scale.setScalar(a.alto * s); a.t.actualizar(t, dt, 1, fase); }

    c.manos(this.a, this.b); const junta = this.signo === 'semilla' && this.nuevo === 'semilla'; if (junta) { if (this.carga === 0) this.pio(196); this.carga = Math.min(1.6, this.carga + dt); this.semilla.position.lerpVectors(this.a, this.b, 0.5); if (Math.random() < dt * 30) this.polvo.echar(1, this.semilla.position.x, this.semilla.position.y, { fuerza: 2.4, tam: 0.2, dura: 0.7, colores: ORO }); } else if (this.signo !== 'semilla') this.carga = Math.max(0, this.carga - dt * 9);
    this.semilla.visible = this.carga > 0; this.semilla.scale.setScalar(s * (0.1 + this.carga * 0.22) * (1 + Math.sin(t * 14) * 0.07));

    if (g && c.boca > BOCA && !this.signo && !this.nuevo) { this.soplo += dt; c.boquita(this.a); if (Math.random() < dt * 45) { this.hojas.lanzar(1, this.a.x, this.a.y, 5, this.colores); this.polvo.echar(1, this.a.x, this.a.y, { fuerza: 3, tam: 0.35, crece: 1.5, dura: 0.7, colores: ORO }); } if (this.soplo > 0.3) this.logro('boca'); } else this.soplo = 0;

    // Talco al despegar y al caer
    const aire = c.alto > 0.07; if (g && aire !== this.enAire) { this.polvo.echar(aire ? 16 : 80, P.x, P.y + 0.1, { fuerza: aire ? 2 : 6.5, tam: 0.62, crece: 1.6, dura: 1.5, freno: 2.3, ancho: s * 0.5, arriba: 3, colores: TALCO }); if (aire) this.pio(294); else { this.pio(110); this.logro('salto'); } } this.enAire = aire;
    this.polvo.actualizar(dt, pantalla);
  }
}
