import * as THREE from 'three';
import { bola, cinta, corteza } from './arbol';
import { recorte, type Titere } from './titere';

export interface Actor { t: Titere; sec: string; x: number; y: number; alto: number; ancho: number; foto?: boolean; grupo: THREE.Group; pos: THREE.Vector3; esc: number; visible: boolean }
export interface Tablado { cx: number; W: number; top: number; h: number; H: number }
export interface Utiles { escena: THREE.Scene; fotos: string; fiesta(n: number, x: number, y: number): void; brotar(p: THREE.Vector3): void }
const s01 = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const V = () => new THREE.Vector3();
const acercar = (o: Record<string, number>, k: string, v: number, dt: number, r = 12) => { o[k] = (o[k] ?? 0) + (v - (o[k] ?? 0)) * Math.min(1, dt * r); };

// ---------- Zarigüeyas: una trepa, asusta a la otra, cae una fruta y despierta a la dormilona ----------
export class Monte {
  private fibra; private liquen; private verde; private quietos = new THREE.Group(); private rama = new THREE.Group(); private columpio = new THREE.Group();
  private fruta = bola('#ff3b2f', 0.17, 40); private de = V(); private vf = V(); private cae = -1; private racimo: THREE.Mesh[] = [];
  private t = 0; private prisa = 1; private dip = 0; private vDip = 0; private L = 2.4; private cuelga = V(); private p0 = V(); private p1 = V(); private puesto = V(); private sueno = 0;
  private base = V(); private dorm = V();
  constructor(private a: { curiosa: Actor; trepadora: Actor; dormilona: Actor }, private u: Utiles) {
    this.fibra = corteza(u.fotos + 'corteza-fibra.webp'); this.liquen = corteza(u.fotos + 'corteza-liquen.webp'); this.verde = corteza(u.fotos + 'corteza-verde.webp');
    u.escena.add(this.quietos, this.rama, this.fruta);
    const tabla = new THREE.MeshBasicMaterial({ color: '#8a4b2d', depthTest: false, transparent: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.06), tabla); m.position.y = 0.005; m.renderOrder = 14; this.columpio.add(m); a.dormilona.t.raiz.add(this.columpio);
    for (const q of [a.curiosa, a.trepadora, a.dormilona]) q.t.sombra.visible = false;
  }
  private planta(g: THREE.Group, x: number, y: number, s: number, giro: number, orden: number) { const m = recorte('b2', this.u.fotos, 172, 156); m.position.set(x, y, 0); m.scale.setScalar(s); m.rotation.z = giro; m.renderOrder = orden; g.add(m); }
  /** Construye el árbol a la medida de la pantalla. */
  montar(T: Tablado) {
    const { curiosa: c, trepadora: z, dormilona: d } = this.a, X = (f: number) => T.cx + (f - 0.5) * T.W, Y = (f: number) => (-(T.top + f * T.h) / T.H) * 10, w = T.W;
    for (const g of [this.quietos, this.rama]) { g.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); g.clear(); }
    this.base.copy(c.pos); this.dorm.copy(d.pos);
    const k = c.esc / c.t.f.h, px = (x: number, y: number): [number, number] => [c.pos.x + (x - c.t.f.base[0]) * k, c.pos.y - (y - c.t.f.base[1]) * k];
    const [, yr] = px(850, 575), q = this.quietos, ar = this.fibra, li = this.liquen;
    // Raíces, tronco y horqueta
    const pie = Y(0.955), cx = X(0.93);
    for (const [dx, dy, g] of [[-0.42, -0.02, 0.1], [-0.27, -0.28, 0.12], [0.2, -0.25, 0.13], [-0.06, -0.42, 0.11]]) q.add(cinta([[cx + dx * 0.1 * w, pie + 0.95, w * g * 0.7], [cx + dx * 0.35 * w, pie + 0.3, w * g * 1.15], [cx + dx * 0.75 * w, pie + dy * 0.6, w * g * 0.8], [cx + dx * w, pie + dy, w * 0.02]], ar, li, 18, { mezcla: 0.62, nudos: 0.16, grano: w * 0.2, luz: 0.9 }));
    const arriba = Y(0) + 0.2;
    q.add(cinta([[cx + 0.02 * w, pie - 0.1, w * 0.3], [cx, pie + 0.7, w * 0.235], [cx - 0.012 * w, (pie + yr) / 2, w * 0.2], [cx + 0.005 * w, yr, w * 0.215], [cx + 0.05 * w, yr + 1.5, w * 0.17], [cx + 0.12 * w, (yr + arriba) / 2 + 0.8, w * 0.15], [cx + 0.15 * w, arriba, w * 0.14]], ar, li, 19, { mezcla: 0.4, grano: w * 0.24 }));
    this.planta(q, cx - 0.09 * w, yr + 0.62, w * 0.15, 0.5, 20); this.planta(q, cx + 0.03 * w, pie + 0.2, w * 0.17, -0.2, 23); this.planta(q, cx - 0.2 * w, pie - 0.12, w * 0.12, 0.2, 23);
    // La rama nace del tronco, pasa por debajo de la zarigüeya y termina en hojas
    this.p0.set(cx, yr - 0.1, 0); const r = this.rama; r.position.copy(this.p0); const R = (x: number, y: number, g: number): [number, number, number] => { const [a, b] = px(x, y); return [a - this.p0.x, b - this.p0.y, g * k]; };
    const ve = this.verde, gr = 62 * k, punta = R(330, 655, 6);
    r.add(cinta([[0, -0.25, 120 * k], [(R(870, 560, 0)[0]) * 0.55, R(870, 585, 0)[1], 82 * k], R(850, 548, 58), R(790, 512, 46), R(700, 500, 44), R(600, 508, 46), R(500, 562, 46), R(440, 612, 38), R(385, 640, 24), punta], ve, ve, 17, { nudos: 0.12, grano: gr }));
    r.add(cinta([R(470, 590, 24), R(420, 575, 16), R(375, 530, 9), R(362, 495, 3)], ve, ve, 16, { nudos: 0.15, grano: gr }));
    this.planta(r, punta[0] + 0.05, punta[1] + 0.05, w * 0.12, 0.9, 21); const h = R(362, 495, 0); this.planta(r, h[0], h[1], w * 0.085, 0.2, 21); const j = R(885, 545, 0); this.planta(r, j[0], j[1] + 0.05, w * 0.1, -0.3, 18);
    // Racimo de donde cae la fruta
    const f = R(560, 565, 0); this.racimo = [[-0.13, -0.16], [0.13, -0.18], [0, -0.32]].map(([dx, dy], i) => { const m = bola(i ? '#ff3b2f' : '#ff7a1f', 0.13, 21); m.visible = true; m.position.set(f[0] + dx, f[1] + dy, 0); r.add(m); return m; });
    // Columpio amarrado a la rama
    this.cuelga.set(d.pos.x - this.p0.x, px(0, 575)[1] - this.p0.y, 0); this.L = (px(0, 575)[1] - d.pos.y) / d.esc;
    while (this.columpio.children.length > 1) this.columpio.remove(this.columpio.children[1]);
    for (const s of [-0.27, 0.27]) { const m = cinta([[s, 0, 0.03], [s * 1.03, this.L / 2, 0.026], [s * 0.98, this.L + 0.02, 0.032]], ve, ve, 13, { nudos: 0.3, grano: 0.06, luz: 1.1 }); this.columpio.add(m); }
    // Camino de la trepadora: las manos van sobre el borde del tronco
    const mano = ((470 - z.t.f.base[0]) / z.t.f.h) * z.esc; this.p1.set(cx - 0.075 * w - mano, pie - 0.12, 0); this.puesto.set(px(868, 0)[0], px(0, 535)[1], 0);
  }
  tocar(q: Actor) {
    if (q === this.a.trepadora) { if (this.t < 1.2) this.t = 1.2; else if (this.t < 7 || this.t > 13.2) this.prisa = 2.4; else q.t.tocar(); return; }
    q.t.tocar(); if (q === this.a.curiosa) { this.vDip -= 1.1; this.soltar(); } else this.sueno = 0;
  }
  private soltar() { if (this.cae >= 0) return; this.racimo[2].getWorldPosition(this.de); this.fruta.position.copy(this.de); this.vf.set(0, 0, 0); this.cae = 0; this.racimo[2].scale.setScalar(0.001); }
  actualizar(dt: number, quieto: boolean) {
    const { curiosa: c, trepadora: z, dormilona: d } = this.a, zt = z.t; this.prisa += (1 - this.prisa) * Math.min(1, dt * 0.8);
    const antes = this.t; if (!quieto || this.t >= 1.2) this.t += dt * this.prisa; const t = this.t, paso = (x: number) => antes < x && t >= x;
    const SUBE = 1.4, LLEGA = 7, BAJA = 13.4, PIE = 17.2; if (t > PIE + 2.2) this.t = 0;
    // Ciclo de trepar: estira el brazo, se agarra, y el cuerpo sube con el empujón de la pierna
    let av = 0, ciclo = -1;
    if (t >= SUBE && t < LLEGA) { const n = 8, c0 = entre(t, SUBE, LLEGA) * n, i = Math.floor(c0), f = c0 - i; ciclo = f; av = Math.min(1, (i + s01((f - 0.42) / 0.55)) / n); }
    else if (t >= LLEGA && t < BAJA) av = 1; else if (t >= BAJA && t < PIE) { const n = 7, c0 = entre(t, BAJA, PIE) * n, i = Math.floor(c0), f = c0 - i; ciclo = 1 - f; av = Math.max(0, 1 - (i + s01(f / 0.6)) / n); }
    const alto = this.puesto.y - this.p1.y, llega = s01((av - 0.86) / 0.14);
    z.pos.set(this.p1.x + (this.puesto.x - this.p1.x) * llega, this.p1.y + alto * av + Math.sin(llega * Math.PI) * 0.25, 0);
    const est = ciclo < 0 ? 0 : s01(ciclo / 0.4) - s01((ciclo - 0.42) / 0.55); // 1 = brazo bien estirado
    acercar(zt.pose, 'brazo', ciclo < 0 ? 0 : 0.28 - est * 0.85, dt, 20); acercar(zt.pose, 'pierna', ciclo < 0 ? 0 : -0.42 + est * 0.75, dt, 20); acercar(zt.pose, 'apoyo', ciclo < 0 ? 0 : 0.35 - est * 0.65, dt, 20);
    acercar(zt.pose, 'cabeza', ciclo < 0 ? 0 : -0.12, dt, 6); acercar(zt.pose, 'cola', ciclo < 0 ? 0 : 0.35 - est * 0.5, dt, 9);
    zt.cuerpo.giro = ciclo < 0 ? 0 : 0.03 - est * 0.09; zt.cuerpo.est = ciclo < 0 ? 0 : est * 0.05 - 0.02;
    // Arriba se voltea hacia su amiga, le toca la espalda y se ríe
    const vuelta = s01((t - LLEGA - 0.1) / 0.45) - s01((t - BAJA + 0.6) / 0.45); zt.raiz.scale.x = Math.abs(1 - 2 * vuelta) < 0.06 ? 0.06 : 1 - 2 * vuelta;
    if (paso(LLEGA + 0.05)) this.vDip -= 0.55;
    if (t > LLEGA + 0.8 && t < LLEGA + 1.7) acercar(zt.pose, 'brazo', Math.sin((t - LLEGA) * 16) * 0.3, dt, 25);
    if (paso(LLEGA + 1.4)) { c.t.tocar(); }
    if (paso(LLEGA + 2.2)) { this.vDip -= 1.5; this.soltar(); this.u.fiesta(10, c.pos.x, c.pos.y); }
    if (paso(LLEGA + 3.4)) zt.tocar();
    acercar(c.t.pose, 'cabeza', this.cae >= 0 && this.cae < 2 ? 0.16 : t > LLEGA && t < LLEGA + 1.4 ? -0.1 : ciclo >= 0 ? Math.sin(t) * 0.05 : 0, dt, 5);
    // La rama cede con el peso y todo lo que está encima la sigue
    this.vDip += (-this.dip * 60 - this.vDip * 3.2) * dt; this.dip += this.vDip * dt * 0.55; const ang = -this.dip; this.rama.rotation.z = ang;
    const gira = (o: THREE.Vector3, b: THREE.Vector3) => { const x = b.x - this.p0.x, y = b.y - this.p0.y; o.set(this.p0.x + x * Math.cos(ang) - y * Math.sin(ang), this.p0.y + x * Math.sin(ang) + y * Math.cos(ang), 0); };
    gira(c.pos, this.base); c.t.raiz.rotation.z = ang; if (av > 0.95) { z.pos.y += ang * (z.pos.x - this.p0.x); }
    // Columpio: cuelga de la rama como un péndulo
    const r = d.t.raiz, g = Math.sin(performance.now() * 0.0019) * (0.05 + d.t.empuje * 0.24), q = V().copy(this.cuelga).add(this.p0); gira(q, q.clone()); d.pos.set(q.x, q.y - this.L * d.esc, 0);
    r.rotation.z = g; r.position.set(Math.sin(g) * this.L, this.L - Math.cos(g) * this.L, 0);
    this.sueno += dt; acercar(d.t.pose, 'cabeza', this.sueno < 1.6 ? -0.2 : 0, dt, 9); acercar(d.t.pose, 'brazo', this.sueno < 1.6 ? -0.35 + Math.sin(this.sueno * 14) * 0.12 : 0, dt, 12); acercar(d.t.pose, 'pierna', this.sueno < 1.6 ? Math.sin(this.sueno * 13) * 0.22 : 0, dt, 14);
    // Fruta
    this.fruta.visible = this.cae >= 0;
    if (this.cae >= 0) {
      const b = this.cae; this.cae += dt; this.vf.y -= 11 * dt; this.fruta.position.addScaledVector(this.vf, dt);
      const cab = d.t.punto(560, 270, 'cabeza'); if (b < 5 && this.vf.x === 0) { this.fruta.position.x += (cab.x - this.fruta.position.x) * Math.min(1, dt * 6); if (this.fruta.position.y < cab.y) { this.vf.set(-1.1, 3.4, 0); d.t.tocar(); d.t.empuje = 1.5; this.sueno = 0; this.u.fiesta(14, cab.x, cab.y); } }
      if (this.fruta.position.y < this.dorm.y - 2.4) { this.cae = -1; }
    }
    if (this.cae < 0) for (const m of this.racimo) m.scale.setScalar(Math.min(1, m.scale.x + dt * 0.5));
  }
}

// ---------- Armadillos: se lanzan la semilla por encima de la raíz de corazón ----------
export class Juego {
  private pelota = bola('#ff5a1f', 0.17, 40); private corazon; private t = 0; private de = 0; private n = 0; private modo: 'mano' | 'aire' | 'suelo' | 'espera' = 'mano';
  private a0 = V(); private a1 = V(); private destino = V(); private pedido: THREE.Vector3 | null = null; private piso = 0; private golpe = 9;
  constructor(private a: [Actor, Actor], private u: Utiles) { this.corazon = recorte('corazon', u.fotos, 229, 241); this.corazon.renderOrder = 19; u.escena.add(this.corazon, this.pelota); }
  montar(T: Tablado) { const s = T.W * 0.2, [i, d] = this.a; this.corazon.scale.setScalar(s); this.corazon.position.set((this.mano(0).x + this.mano(1).x) / 2, i.pos.y + s * 0.42, 0); this.piso = Math.min(i.pos.y, d.pos.y) - 0.35; }
  private mano(i: number) { return i ? this.a[1].t.punto(655, 1376, 'brazo') : this.a[0].t.punto(376, 1428, 'brazo'); }
  /** La persona tocó la tierra: el próximo lanzamiento va para allá. */
  sembrar(x: number, y: number) { this.pedido = new THREE.Vector3(x, y, 0); if (this.modo === 'mano' || this.modo === 'espera') { this.modo = 'mano'; this.t = Math.max(this.t, 0.35); } }
  actualizar(dt: number, quieto: boolean) {
    const p = this.pelota, [i, d] = this.a; this.t += dt; this.golpe += dt; if (quieto && !this.pedido && this.modo === 'mano') this.t = 0;
    let carga = [0, 0], mirar = [0, 0]; const quien = this.de, ap = [0, 0];
    if (this.modo === 'mano') {
      p.visible = true; p.scale.setScalar(Math.min(1, this.t * 5 + (this.n ? 1 : 0))); p.position.copy(this.mano(quien)); p.position.y += 0.12;
      const f = entre(this.t, 0.1, 0.62); carga[quien] = f < 0.6 ? s01(f / 0.6) * 0.3 : 0.3 - s01((f - 0.6) / 0.4) * 1; ap[quien] = f < 0.6 ? -s01(f / 0.6) * 0.07 : 0.05;
      if (this.t > 0.62) {
        this.a0.copy(p.position); this.t = 0; this.n++;
        if (this.pedido) { this.modo = 'suelo'; this.destino.copy(this.pedido); this.pedido = null; }
        else if (this.n % 7 === 0) { this.modo = 'suelo'; this.destino.set(this.corazon.position.x + (quien ? -0.5 : 0.5), this.piso, 0); } // ¡se les escapó!
        else this.modo = 'aire';
      }
    } else if (this.modo === 'aire' || this.modo === 'suelo') {
      const dur = this.modo === 'aire' ? 1.1 : 1.1, f = Math.min(1, this.t / dur), otro = 1 - quien; if (this.modo === 'aire') { this.a1.copy(this.mano(otro)); this.a1.y += 0.12; } else this.a1.copy(this.destino);
      p.position.lerpVectors(this.a0, this.a1, f); const h = Math.sin(f * Math.PI); p.position.y += h * (this.modo === 'aire' ? 2.5 : 2.5);
      mirar = [h, h]; carga[quien] = -0.7 * (1 - s01(f * 2)); carga[otro] = -0.45 * s01((f - 0.35) / 0.4) * (this.modo === 'aire' ? 1 : 0.8); ap[quien] = 0.06 * (1 - f);
      this.a[otro].t.cuerpo.y = this.modo === 'aire' ? Math.sin(entre(f, 0.55, 1) * Math.PI) * 0.05 : Math.sin(entre(f, 0.3, 0.8) * Math.PI) * 0.12;
      if (f === 1) {
        this.t = 0; this.golpe = 0;
        if (this.modo === 'aire') { this.de = otro; this.modo = 'mano'; ap[otro] = -0.1; }
        else { this.modo = 'espera'; p.visible = false; this.u.brotar(this.destino.clone()); i.t.tocar(); setTimeout(() => d.t.tocar(), 180); }
      }
    } else { mirar = [-0.4, -0.4]; if (this.t > 1.7) { this.modo = 'mano'; this.de = 1; this.t = 0; p.scale.setScalar(0.01); this.n = this.n > 90 ? 0 : this.n; } }
    this.a.forEach((q, k) => { const s = k ? -1 : 1; acercar(q.t.pose, 'brazo', s * carga[k], dt, 22); acercar(q.t.pose, 'cabeza', -s * mirar[k] * 0.3, dt, 9); acercar(q.t.pose, 'cola', mirar[k] * 0.5, dt, 6); acercar(q.t.cuerpo, 'est', ap[k], dt, 16); if (this.modo !== 'aire' && this.modo !== 'suelo') q.t.cuerpo.y = 0; });
    const c = this.corazon; c.rotation.z = Math.exp(-this.golpe * 3) * Math.sin(this.golpe * 18) * 0.06;
  }
}

// ---------- Osos: el mayor pinta en el aire, el pequeño mira y lo imita ----------
export interface Trazo { punto(k: number): THREE.Vector3 }
export class Taller {
  private gota: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> = bola('#ffffff', 0.13, 45); private tronco; private t = 0; private n = 0; private trazo: Trazo | null = null; private de = V(); private sale: Actor;
  constructor(private a: { mayor: Actor; menor: Actor; rana: Actor }, private u: Utiles, private pintar: (n: number, chico: boolean) => { trazo: Trazo; color: string }) {
    this.tronco = recorte('tronco', u.fotos, 1054, 254); this.tronco.renderOrder = 18; u.escena.add(this.tronco, this.gota); this.sale = a.mayor; a.mayor.t.sombra.visible = a.menor.t.sombra.visible = a.rana.t.sombra.visible = false;
  }
  montar() { const m = this.a.mayor, k = m.esc / m.t.f.h; this.tronco.scale.setScalar(254 * k); this.tronco.position.set(m.pos.x + (118 + 527 - m.t.f.base[0]) * k, m.pos.y - (1333 + 127 - m.t.f.base[1]) * k, 0); }
  private pincel(q: Actor) { return q === this.a.mayor ? q.t.punto(318, 1066, 'brazo') : q.t.punto(722, 1080, 'brazo'); }
  actualizar(dt: number, quieto: boolean) {
    if (quieto) return; const { mayor, menor, rana } = this.a, antes = this.t; this.t += dt; const t = this.t, paso = (x: number) => antes < x && t >= x;
    const A = 0.8, B = A + 0.45, C = B + 2.3, D = C + 0.7, E = D + 0.4, F = E + 1.9, FIN = F + 3.2;
    if (paso(A) || paso(D)) { this.sale = t < C ? mayor : menor; this.de.copy(this.pincel(this.sale)); const r = this.pintar(this.n, t > C); this.trazo = r.trazo; this.gota.material.uniforms.c.value.set(r.color).convertLinearToSRGB(); this.u.fiesta(4, this.de.x, this.de.y); }
    let k = -1, vuela = 0; if (t > A && t < C) { vuela = entre(t, A, B); k = entre(t, B, C); } else if (t > D && t < F) { vuela = entre(t, D, E); k = entre(t, E, F); }
    this.gota.visible = k >= 0 && !!this.trazo; let gx = 0, gy = 0; if (k < 0 && this.trazo) { this.trazo.punto(1); this.trazo = null; }
    if (this.gota.visible) { const p = this.trazo!.punto(k); if (vuela < 1) { p.lerpVectors(this.de, p, s01(vuela)); p.y += Math.sin(vuela * Math.PI) * 0.5; } this.gota.position.copy(p); this.gota.scale.setScalar(1 + Math.sin(t * 20) * 0.1); gx = p.x; gy = p.y; }
    const pinta = k >= 0 ? this.sale : null, o = pinta === menor ? menor : mayor, ap = pinta ? THREE.MathUtils.clamp((gy - o.pos.y) / o.esc - 1.05, -0.3, 0.3) + Math.sin(k * 26) * 0.16 : 0;
    acercar(mayor.t.pose, 'brazo', pinta === mayor ? -0.1 - ap * 0.55 : 0, dt, 9); acercar(menor.t.pose, 'brazo', pinta === menor ? 0.08 + ap * 0.5 : 0, dt, 9);
    // Los dos siguen la gota con la cabeza; al final el mayor aprueba y celebran
    const aprueba = t > F + 0.2 && t < F + 1.3 ? Math.sin((t - F) * 11) * 0.09 : 0;
    acercar(mayor.t.pose, 'cabeza', pinta ? THREE.MathUtils.clamp(-(gy - mayor.pos.y) / mayor.esc * 0.16 + (gx - mayor.pos.x) * -0.02, -0.26, 0.05) : aprueba, dt, 7);
    acercar(menor.t.pose, 'cabeza', pinta ? THREE.MathUtils.clamp((gy - menor.pos.y) / menor.esc * 0.12, 0, 0.24) : 0, dt, 7);
    if (paso(C + 0.1)) rana.t.tocar(); if (paso(F + 0.9)) menor.t.tocar(); if (paso(F + 1.1)) { rana.t.tocar(); mayor.t.tocar(); this.u.fiesta(22, menor.pos.x, menor.pos.y + menor.esc); }
    if (t > FIN) { this.t = 0; this.n++; }
  }
}
