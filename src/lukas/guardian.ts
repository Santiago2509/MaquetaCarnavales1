import * as THREE from 'three';
import { SOL_GUARDIAN } from './fondos';
import { aLienzo, orbitas, solPastos } from './ornamentos';
import type { Signo } from './ritual';
import type { Titere } from './titere';

type P = { x: number; y: number; visibility?: number };
/** Lo que el guardián copia de la persona. Los ángulos van en radianes, 0 es la pose quieta. */
export interface Gesto { cabeza: number; mira: number; sube: number; giro: number; brazos: [number, number][]; vistos: [boolean, boolean]; x: number; y: number; ancho: number; signo: Exclude<Signo, 'boca' | 'salto'> | '' }

const TAU = Math.PI * 2, tope = THREE.MathUtils.clamp, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Pasa los 33 puntos del cuerpo a la pose del guardián, como en un espejo. w y h: tamaño del video. */
export function leerCuerpo(p: P[], w: number, h: number, espejo: boolean): Gesto | null {
  const ve = (i: number, m = 0.5) => (p[i]?.visibility ?? 0) > m, q = (i: number) => ({ x: (espejo ? 1 - p[i].x : p[i].x) * w, y: p[i].y * h });
  if (!ve(11) || !ve(12)) return null;
  // Izquierda y derecha son las de la pantalla
  const L = espejo ? [11, 13, 15, 7] : [12, 14, 16, 8], R = espejo ? [12, 14, 16, 8] : [11, 13, 15, 7], a = q(L[0]), b = q(R[0]), ancho = Math.hypot(b.x - a.x, b.y - a.y);
  if (ancho < w * 0.04 || p[0].y * h > (a.y + b.y) / 2) return null; // muy lejos, o la lectura salió al revés
  const hombros = Math.abs(b.x - a.x) > ancho * 0.6 ? tope(Math.atan2(b.y - a.y, b.x - a.x), -0.4, 0.4) : 0, oi = q(L[3]), od = q(R[3]), n = q(0), orejas = Math.max(8, Math.abs(od.x - oi.x));
  const brazo = (I: number[], s: number): [number, number] => {
    if (!ve(I[1])) return [0, 0];
    const o = q(I[0]), c = q(I[1]), m = q(I[2]), f = Math.atan2(c.y - o.y, c.x - o.x); let g = f - Math.PI / 2; g = s * vuelta(g); if (g < -1.4) g += TAU;
    return [s * tope(g, -0.7, 3.3), ve(I[2]) ? tope(vuelta(Math.atan2(m.y - c.y, m.x - c.x) - f), -2.5, 2.5) : 0];
  };
  const m = [q(L[2]), q(R[2])], son = ve(L[2], 0.35) && ve(R[2], 0.35), hy = (a.y + b.y) / 2, brazos = [brazo(L, 1), brazo(R, -1)] as [number, number][], entre = Math.hypot(m[0].x - m[1].x, m[0].y - m[1].y);
  const signo = !son ? '' : m.every((k) => k.y < n.y - ancho * 0.3) ? 'siembra' : [q(19), q(20)].every((k) => Math.abs(k.x - n.x) < ancho * 0.42 && Math.abs(k.y - n.y) < ancho * 0.45) && m.every((k) => k.y < hy + ancho * 0.15) ? 'noche'
    : entre < ancho * 0.5 && m.every((k) => k.y > hy - ancho * 0.05 && k.y < hy + ancho * 1.25) ? 'semilla' : brazos.every(([h, c]) => Math.abs(h) > 1.15 && Math.abs(h) < 1.95 && Math.abs(c) < 0.55) ? 'amigos' : '';
  return {
    cabeza: tope(Math.atan2(od.y - oi.y, od.x - oi.x), -0.5, 0.5), mira: tope(((n.x - (oi.x + od.x) / 2) / orejas) * 1.6, -1, 1), sube: tope(((n.y - (oi.y + od.y) / 2) / orejas - 0.25) * 1.6, -1, 1), giro: hombros,
    brazos, vistos: [ve(L[1]), ve(R[1])], x: (a.x + b.x) / 2 / w, y: hy, ancho, signo,
  };
}

/** Detecta cuerpo y boca dentro del celular: el video no sale de ahí. */
export async function crearLector(raiz: string) {
  const { PoseLandmarker, FaceLandmarker } = await import('@mediapipe/tasks-vision');
  const motor = { wasmLoaderPath: raiz + 'wasm/vision_wasm_internal.js', wasmBinaryPath: raiz + 'wasm/vision_wasm_internal.wasm' }, base = (m: string) => ({ modelAssetPath: `${raiz}models/${m}`, delegate: 'CPU' as const });
  const cuerpo = await PoseLandmarker.createFromOptions(motor, { baseOptions: base('pose_landmarker_lite.task'), runningMode: 'VIDEO', numPoses: 1 });
  let cara: Awaited<ReturnType<typeof FaceLandmarker.createFromOptions>> | null = null, n = 0, libre = 0, visto = -1;
  FaceLandmarker.createFromOptions(motor, { baseOptions: base('face_landmarker.task'), runningMode: 'VIDEO', numFaces: 1 }).then((c) => { cara = c; }).catch(() => { /* sin ojos de fuego, pero imita igual */ });
  /** null: todavía no toca leer. Descansa entre lecturas para que la animación siga fluida. */
  return (v: HTMLVideoElement, espejo: boolean): { gesto?: Gesto | null; boca?: number } | null => {
    const t = performance.now(); if (t < libre || v.readyState < 2 || v.currentTime === visto) return null; visto = v.currentTime;
    const r: { gesto?: Gesto | null; boca?: number } = {};
    if (cara && ++n % 4 === 0) { const f = cara.detectForVideo(v, t).faceLandmarks[0]; r.boca = f ? Math.hypot(f[13].x - f[14].x, (f[13].y - f[14].y) * (v.videoHeight / v.videoWidth)) / Math.max(1e-4, Math.hypot(f[10].x - f[152].x, (f[10].y - f[152].y) * (v.videoHeight / v.videoWidth))) : 0; }
    else { const p = cuerpo.detectForVideo(v, t).landmarks[0]; r.gesto = p ? leerCuerpo(p, v.videoWidth, v.videoHeight, espejo) : null; }
    const c = performance.now(); libre = c + Math.min(60, (c - t) * 0.6); return r;
  };
}

/** Qué tan abierta debe estar la boca, respecto al alto de la cara. */
export const BOCA = 0.07;
/** Cómo cuelgan brazo y antebrazo en la figura quieta. */
const REPOSO = [0.2, -0.14];
/** Le pasa los gestos al muñequito con suavidad y prende sus ojos. */
export class Imitador {
  gesto: Gesto | null = null; boca = 0; ojos = 0; x = 0; private base = 0; private escala = 0; private v = [0, 0, 0, 0, 0, 0]; private salto = 0; private giro = 0;
  private I: number[]; private brillo: THREE.SpriteMaterial;
  constructor(public t: Titere) {
    const b = t.indices('brazo'), c = t.indices('codo'); this.I = [b[0], c[0], b[1], c[1], t.indices('cabeza')[0], t.indices('torso')[0]];
    const l = document.createElement('canvas'); l.width = l.height = 64; const k = l.getContext('2d')!, g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.18, '#ffd84a'); g.addColorStop(0.42, 'rgba(255,120,20,.55)'); g.addColorStop(1, 'rgba(255,60,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64);
    const tx = new THREE.CanvasTexture(l); tx.colorSpace = THREE.NoColorSpace; this.brillo = new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, opacity: 0 });
    for (const x of [533, 575]) { const s = new THREE.Sprite(this.brillo), f = t.f; s.scale.setScalar(0.085); s.position.set((x - f.base[0]) / f.h, (f.base[1] - 818) / f.h, 0.1); s.renderOrder = t.malla.renderOrder + 0.9; t.prender(s); }
  }
  /** Altura del salto, de 0 a 0.32. */
  get alto() { return this.salto; }
  manos(a: THREE.Vector3, b: THREE.Vector3) { const I = this.I; this.t.punto(447, 1143, [I[1], I[0], I[5]], a); this.t.punto(677, 1139, [I[3], I[2], I[5]], b); }
  boquita(o: THREE.Vector3) { this.t.punto(555, 868, [this.I[4], this.I[5]], o); }
  soltar() { this.gesto = null; this.boca = this.ojos = this.base = this.salto = this.x = 0; this.t.fijo.clear(); this.t.cuerpo.y = this.t.cuerpo.giro = 0; }
  actualizar(dt: number, t: number) {
    const g = this.gesto, k = 1 - Math.exp(-15 * dt), lento = 1 - Math.exp(-4 * dt), T = this.t;
    this.giro += ((g ? g.giro : 0) - this.giro) * k; T.cuerpo.giro = -this.giro * 0.25;
    // Brazos y cabeza se miden contra el piso, así que se descuenta la inclinación del cuerpo
    const R = REPOSO, talle = tope(this.giro * 0.5, -0.17, 0.17), inclina = this.giro * 0.25 + talle, onda = Math.sin(t * 1.3) * 0.06;
    const meta = g ? [...(g.vistos[0] ? [g.brazos[0][0] - R[0] - inclina, g.brazos[0][1] - R[1]] : [0.05, 0]), ...(g.vistos[1] ? [g.brazos[1][0] + R[0] - inclina, g.brazos[1][1] + R[1]] : [-0.05, 0]), tope(g.cabeza - inclina, -0.3, 0.3), talle] : [0.08 + onda, 0.05, -0.08 - onda, -0.05, Math.sin(t * 0.8) * 0.06, Math.sin(t * 0.7) * 0.03];
    meta.forEach((m, i) => { this.v[i] += (m - this.v[i]) * (g ? k : lento); T.fijo.set(this.I[i], this.v[i]); });
    T.mira.x += ((g ? g.mira : 0) - T.mira.x) * k; T.mira.y += ((g ? g.sube : 0) - T.mira.y) * k; this.x += ((g ? tope((g.x - 0.5) * 2, -1, 1) : 0) - this.x) * (1 - Math.exp(-7 * dt));
    // Saltar: los hombros suben de golpe respecto a donde venían
    let y = 0; if (g) { if (!this.base || Math.abs(g.ancho / this.escala - 1) > 0.35) { this.base = g.y; this.escala = g.ancho; } this.base += (g.y - this.base) * (1 - Math.exp(-1.1 * dt)); this.escala += (g.ancho - this.escala) * lento; y = tope(((this.base - g.y) / this.escala - 0.14) * 0.5, 0, 0.32); } else this.base = 0;
    this.salto += (y - this.salto) * k; T.cuerpo.y = this.salto;
    this.ojos += ((this.boca > BOCA || g?.signo === 'siembra' ? 1 : 0) - this.ojos) * (1 - Math.exp(-9 * dt)); this.brillo.opacity = this.ojos * (0.88 + Math.sin(t * 23) * 0.12);
  }
}

/** Escenario: noche de papel cortado con un sol detrás del guardián. */
export function pintarTelon(l: HTMLCanvasElement, W: number, H: number, sx: number, sy: number, r: number) {
  const k = Math.min(2, devicePixelRatio); l.width = W * k; l.height = H * k; const c = l.getContext('2d')!; c.scale(k, k); c.fillStyle = '#0f5560'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(sx, sy); c.fillStyle = '#17707a'; const R = Math.hypot(W, H); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); c.beginPath(); c.moveTo(0, 0); c.lineTo(-R * 0.075, -R); c.lineTo(R * 0.075, -R); c.fill(); }
  c.restore(); c.save(); c.translate(sx, sy); c.save(); c.scale(r / 78, r / 78); aLienzo(c, orbitas(71, 84, 128, 6, ['#25b9c9', '#ffcb45', '#1f9c8a', '#f58a4b'], 0.9)); c.restore(); c.save(); c.scale((r * 1.45) / 100, (r * 1.45) / 100); aLienzo(c, solPastos(SOL_GUARDIAN)); c.restore();
  for (const [q, k] of [[0.87, '#43102f'], [0.85, '#f58a4b']] as const) { c.fillStyle = k; c.beginPath(); c.arc(0, 0, r * q, 0, TAU); c.fill(); } c.restore();
  const loma = (y: number, a: number, f: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y + Math.sin((x / W) * 5 + f) * a); c.lineTo(W, H); c.fill(); };
  const y = sy + r * 1.02; loma(y - 26, 14, 0.6, '#0a424d'); loma(y + 16, 11, 3, '#a3163f'); loma(y + 84, 10, 5, '#43102f');
}
