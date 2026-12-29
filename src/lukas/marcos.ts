import { MOTIVOS } from './fondos';
import { aLienzo, CENEFA, cenefa, corona, disco, florPerfil, guirnalda, mover, orbitas, solPastos, volutaGrande, type Forma, type Tintas } from './ornamentos';
import { azar, baya, flor, hoja, hongo, luz, mariposa, serpentina, zarcillo, type Hoja } from './follaje';

/** Marcos para fotos, en formato 3:4. Se dibujan en una hoja de 1000 x 1333. */
export const ANCHO = 1000, ALTO_M = 1333;
type C = CanvasRenderingContext2D;
export interface Marco { id: string; nombre: string; fondo: string; usa: string[];
  /** Rectángulo del hueco [x, y, ancho, alto]: ahí se centra la foto. */
  foto: [number, number, number, number]; pintar(c: C, i: Imgs): void }
type Imgs = Record<string, HTMLImageElement>;
const CIRUELA = '#43102f', CREMA = '#fff1d6', TITULO = 'Tiempo de Siembra', LUGAR = 'Carnaval de Negros y Blancos, Pasto', ARTISTA = 'Luis Carlos Conde';

/** Muñequito apoyado en (x, y) con altura h. borde: contorno de calcomanía. */
function pon(c: C, im: HTMLImageElement, x: number, y: number, h: number, o: { flip?: boolean; giro?: number; borde?: string; sombra?: boolean } = {}) {
  const w = (h * im.naturalWidth) / im.naturalHeight; c.save(); c.translate(x, y); if (o.giro) c.rotate(o.giro); if (o.flip) c.scale(-1, 1);
  if (o.borde) {
    const k = Math.abs(c.getTransform().a) || 1, s = document.createElement('canvas'); s.width = Math.ceil(w * k); s.height = Math.ceil(h * k); const n = s.getContext('2d')!;
    n.drawImage(im, 0, 0, s.width, s.height); n.globalCompositeOperation = 'source-in'; n.fillStyle = o.borde; n.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < 28; i++) c.drawImage(s, -w / 2 + Math.cos((i / 28) * 6.283) * 9, -h + Math.sin((i / 28) * 6.283) * 9, w, h);
  } else if (o.sombra !== false) { c.shadowColor = 'rgba(40,5,30,.45)'; c.shadowBlur = 26 * c.getTransform().d; c.shadowOffsetY = 9 * c.getTransform().d; }
  c.drawImage(im, -w / 2, -h, w, h); c.restore();
}
/** Tronco o raíz con corteza real que sigue una curva; cada punto es [x, y, ancho]. */
function corteza(c: C, im: HTMLImageElement, p: number[][], luz = 0) {
  const q = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))], pts: number[][] = [];
  for (let i = 0; i < p.length - 1; i++) { const D = Math.max(4, Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 3)); for (let k = 0; k < D; k++) { const t = k / D; pts.push([0, 1, 2].map((d) => { const [a, b, e, f] = [q(i - 1)[d], q(i)[d], q(i + 1)[d], q(i + 2)[d]]; return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); })); } }
  pts.push(p[p.length - 1]); let L = 0; const N = im.naturalHeight, W = im.naturalWidth;
  const borde = new Path2D(), lado = (d: number) => pts.map(([x, y, w], k) => { const [a, b] = pts[Math.max(0, k - 1)], [e, f] = pts[Math.min(pts.length - 1, k + 1)], h = Math.hypot(e - a, f - b) || 1, v = (w / 2) * (1 + Math.sin(k * 0.13 + d) * 0.06 + Math.sin(k * 0.31 + d * 2) * 0.035) * d; return [x - ((f - b) / h) * v, y + ((e - a) / h) * v]; });
  [...lado(1), ...lado(-1).reverse()].forEach(([x, y], k) => borde[k ? 'lineTo' : 'moveTo'](x, y)); borde.closePath();
  c.save(); c.save(); c.shadowColor = 'rgba(15,5,25,.55)'; c.shadowBlur = 16 * c.getTransform().a; c.shadowOffsetY = 5; c.fillStyle = '#2b1f22'; c.fill(borde); c.restore(); c.clip(borde);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y, w0] = pts[i], [X, Y] = pts[i + 1], s = Math.hypot(X - x, Y - y); if (s < 0.01) continue; const w = Math.max(3, w0 * 1.12);
    const e = 0.55 + W / 900, ho = Math.min(40, (s + 3) * e), v = (L * e) % (2 * (N - 40)), sy = v < N - 40 ? v : 2 * (N - 40) - v; L += s;
    c.save(); c.translate(x, y); c.rotate(Math.atan2(Y - y, X - x) - Math.PI / 2); c.drawImage(im, 0, sy, W, ho, -w / 2, -1, w, s + 3);
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(20,4,24,.62)'); g.addColorStop(0.3, `rgba(255,245,210,${0.1 + luz})`); g.addColorStop(0.6, 'rgba(20,4,24,.06)'); g.addColorStop(1, 'rgba(20,4,24,.72)'); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(-w / 2, -1, w, s + 1); c.restore();
  }
  c.restore();
}
function letra(c: C, t: string, x: number, y: number, tam: number, color: string, lado: CanvasTextAlign = 'center', fuente = 'Caprasimo') { c.font = `${fuente === 'Caprasimo' ? 400 : 700} ${tam}px '${fuente}'`; c.textAlign = lado; c.fillStyle = color; c.fillText(t, x, y); }
const firma = (c: C, x: number, y: number, tam: number, color: string, lado: CanvasTextAlign = 'center') => { letra(c, TITULO, x, y, tam, color, lado); letra(c, ARTISTA, x, y + tam * 0.48, tam * 0.36, color, lado, 'Figtree Variable'); letra(c, LUGAR, x, y + tam * 0.82, tam * 0.27, color, lado, 'Figtree Variable'); };
function onda(c: C, y: number, a: number, color: string, f = 0) { c.fillStyle = color; c.beginPath(); c.moveTo(0, ALTO_M); for (let x = 0; x <= 1000; x += 10) c.lineTo(x, y + Math.sin(x * 0.0085 + f) * a + Math.sin(x * 0.019 + f * 2) * a * 0.35); c.lineTo(1000, ALTO_M); c.fill(); }
function motivo(c: C, i: number, x: number, y: number, t: number, color: string, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(t / 160, t / 160); c.lineWidth = 14; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.stroke(new Path2D(MOTIVOS[i])); c.restore(); }
/** Fila de grecas de la falda del guardián. */
function greca(c: C, x: number, y: number, n: number, s: number, color: string, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s); c.strokeStyle = color; c.lineWidth = 4.4; const p = new Path2D('M0 22H40V4H12V14H28'); for (let i = 0; i < n; i++) { c.stroke(p); c.translate(44, 0); } c.restore(); }
/** Letrero tallado en un palo. */
function cartel(c: C, im: HTMLImageElement, x: number, y: number, w: number, tam = 46) {
  corteza(c, im, [[x - w / 2, y + 4, 70], [x - w / 2 + 26, y, 112], [x, y - 3, 118], [x + w / 2 - 26, y, 112], [x + w / 2, y + 4, 74]]); c.save(); c.globalAlpha = 0.62; c.fillStyle = '#2a071d'; c.beginPath(); c.roundRect(x - w / 2 + 22, y - 47, w - 44, 94, 40); c.fill(); c.restore();
  letra(c, TITULO, x, y - 2, tam, '#ffdf8a'); letra(c, ARTISTA, x, y + 21, tam * 0.4, CREMA, 'center', 'Figtree Variable'); letra(c, LUGAR, x, y + 38, tam * 0.29, CREMA, 'center', 'Figtree Variable');
}
type Pto = number[];
/** Puntos repartidos cada tanto sobre una curva, con su dirección. */
function recorrer(p: Pto[], paso: number) {
  const o: { x: number; y: number; a: number }[] = [], q = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]; let falta = 0, u = p[0];
  for (let i = 0; i < p.length - 1; i++) for (let k = 1; k <= 60; k++) { const t = k / 60, z = [0, 1].map((d) => { const [a, b, e, f] = [q(i - 1)[d], q(i)[d], q(i + 1)[d], q(i + 2)[d]]; return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); }); const s = Math.hypot(z[0] - u[0], z[1] - u[1]); falta -= s; if (falta <= 0) { o.push({ x: z[0], y: z[1], a: Math.atan2(z[1] - u[1], z[0] - u[0]) }); falta += paso; } u = z; }
  return o;
}
/** Dos bejucos que se trenzan pasando uno por encima del otro. */
function trenza(c: C, camino: Pto[], ims: [HTMLImageElement, HTMLImageElement], w: [number, number], amp: number, vuelta: number) {
  const p = recorrer(camino, 14), hebra = (d: number, g: number) => p.map((q, i) => { const f = Math.sin((i * 14 * Math.PI) / vuelta) * amp * d; return [q.x - Math.sin(q.a) * f, q.y + Math.cos(q.a) * f, g * (1 + Math.sin(i * 0.4 + d) * 0.07)]; });
  const A = hebra(1, w[0]), B = hebra(-1, w[1]), n = Math.max(3, Math.round(vuelta / 14)), m = Math.round(n / 2);
  for (let i = -m, k = 0; i < p.length; i += n, k++) { const a = Math.max(0, i - 1), b = Math.min(p.length, i + n + 2); if (b - a < 3) continue; const t = [() => corteza(c, ims[0], A.slice(a, b), 0.1), () => corteza(c, ims[1], B.slice(a, b), 0.14)]; if (k % 2) t.reverse(); t.forEach((f) => f()); }
}
/** Viste una rama con hojas a lado y lado. dentro: cuánto se asoman hacia la foto. */
function vestir(c: C, camino: Pto[], r: () => number, o: { paso: number; tam: [number, number]; tipos: Hoja[]; tonos?: number[]; noche?: boolean; abre?: number }) {
  recorrer(camino, o.paso).forEach((q, i) => { const d = i % 2 ? 1 : -1, tipo = o.tipos[Math.floor(r() * o.tipos.length)], tonos = o.tonos ?? [0, 1, 2]; hoja(c, q.x, q.y, o.tam[0] + r() * (o.tam[1] - o.tam[0]), q.a + d * ((o.abre ?? 0.85) + r() * 0.65), tipo, tonos[Math.floor(r() * tonos.length)], o.noche); });
}
const ramo = (c: C, r: () => number, x: number, y: number, t: number, colores: string[], a0 = 0, a1 = 6.283) => {
  for (let i = 0; i < 11; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / 11; hoja(c, x + Math.cos(a) * t * 0.2, y + Math.sin(a) * t * 0.2, t * (0.95 + r() * 0.5), a + r() * 0.3 - 0.15, (['helecho', 'oval', 'costilla', 'oval'] as Hoja[])[i % 4], i); }
  const m = (a0 + a1) / 2, z = a1 - a0 > 6 ? 0 : 0.3; ([[0, 0, 0.5, 'dalia'], [0.62, 1.1, 0.36, 'campana'], [0.62, -1.1, 0.34, 'margarita'], [0.72, 0.05, 0.27, 'margarita']] as const).forEach(([d, a, k, q], i) => flor(c, x + Math.cos(m + a) * t * d + Math.cos(m) * t * z * 0.3, y + Math.sin(m + a) * t * d + Math.sin(m) * t * z * 0.3, t * k, colores[i % colores.length], q, r() * 6));
  for (let i = 0; i < 3; i++) baya(c, x + Math.cos(m + 0.55 + i * 0.13) * t * (0.72 + i * 0.09), y + Math.sin(m + 0.55 + i * 0.13) * t * (0.72 + i * 0.09), t * 0.065);
};
const T_DIA: Tintas = { tallo: '#157a6d', rizo: '#d81b60', hojas: ['#2f9d4e', '#157a6d', '#7fae2e'], nervio: '#fff1d6', bola: ['#ffcb45', '#f0427f', '#ff8a3c'] };
const T_NOCHE: Tintas = { tallo: '#ffcb45', rizo: '#ff8a3c', hojas: ['#25b9c9', '#2fbf8f', '#ffcb45'], nervio: '#43102f', bola: ['#fff1d6', '#f0427f', '#25b9c9'] };
const SOL_VIVO = { punta: '#ffcb45', borde: '#43102f', a: '#d81f4c', b: '#25b9c9', c: '#f58a4b', centro: '#fff1d6' };
const BANDA = { fondo: '#43102f', a: '#ffcb45', b: '#25b9c9', c: '#f0427f', d: '#ff8a3c' };
/** Pinta ornamentos; con borde quedan como calcomanía y se leen sobre cualquier foto. */
function adorno(c: C, f: Forma[], x: number, y: number, giro = 0, s = 1, espejo = false, borde?: string) {
  const g = mover(f, x, y, giro, s, espejo); if (borde) { c.save(); c.shadowColor = 'rgba(40,5,30,.35)'; c.shadowBlur = 12 * c.getTransform().a; aLienzo(c, g.map((q) => ({ ...q, c: borde, w: (q.w ?? 0) + 13 / s }))); c.restore(); aLienzo(c, g.filter((q) => !q.w).map((q) => ({ ...q, c: borde }))); } aLienzo(c, g);
}
/** Tira de cenefa que empieza en (x, y) y mide largo. alto: grosor. */
function tira(c: C, x: number, y: number, largo: number, alto: number, k = BANDA, giro = 0) { const n = Math.max(1, Math.round(largo / ((CENEFA.ancho * alto) / CENEFA.alto))), f = cenefa(k); c.save(); c.translate(x, y); c.rotate(giro); c.scale(largo / (n * CENEFA.ancho), alto / CENEFA.alto); for (let i = 0; i < n; i++) { aLienzo(c, f); c.translate(CENEFA.ancho, 0); } c.restore(); }
const hueco = (c: C, f: () => void) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; f(); c.restore(); };

export const MARCOS: Marco[] = [
  { id: 'pastos', nombre: 'Sol de los Pastos', fondo: '#0f6a66', foto: [126, 206, 748, 748], usa: ['zB', 'aL', 'oS'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const X = 500, Y = 580;
    adorno(c, orbitas(33, 84, 160, 9, ['#1b918a', '#1b918a', '#25b9c9', '#ffcb45', '#f58a4b'], 0.7), X, Y, 0, 5.4); adorno(c, solPastos(SOL_VIVO), X, Y, 0, 6.3); adorno(c, [disco(385, CIRUELA)], X, Y);
    c.fillStyle = '#ffcb45'; c.beginPath(); c.arc(X, Y, 379, 0, 7); c.fill(); hueco(c, () => { c.beginPath(); c.arc(X, Y, 369, 0, 7); c.fill(); });
    onda(c, 1098, 18, CIRUELA, 1); tira(c, 0, 1258, 1000, 76, { ...BANDA, fondo: '#d81f4c', c: '#fff1d6' }); tira(c, 0, 0, 1000, 66);
    pon(c, i.aL, 165, 1168, 360); pon(c, i.oS, 832, 1174, 370); firma(c, 500, 1180, 52, '#ffcb45');
  } },
  { id: 'volutas', nombre: 'Volutas', fondo: '#d81b60', foto: [0, 0, 1000, 1333], usa: ['zA', 'rana'], pintar(c, i) {
    const v = volutaGrande(T_DIA), g = guirnalda(T_DIA), F1 = florPerfil('#f0427f', '#ffb3c6', '#a3163f', '#ffcb45'), F2 = florPerfil('#ff7a2f', '#ffcb45', '#a3163f', '#43102f');
    for (const e of [false, true]) { const x = (q: number) => (e ? 1000 - q : q), s = e ? -1 : 1; adorno(c, v, x(70), 215, s * -0.02, 0.86, e, CREMA); adorno(c, v, x(46), 130, s * 1.32, 0.8, e, CREMA); adorno(c, g, x(40), 1190, s * -1.5, 0.98, e, CREMA); adorno(c, g, 500, 1222, 0, 0.86, e, CREMA); }
    adorno(c, F1, 78, 160, 0.78 - 1.57 + 0.8, 0.86, false, CREMA); adorno(c, F1, 922, 160, 0, 0.86, false, CREMA); adorno(c, F2, 62, 1262, 0.3, 0.9, false, CREMA); adorno(c, F2, 938, 1262, -0.3, 0.9, false, CREMA);
    c.save(); c.shadowColor = 'rgba(40,5,30,.4)'; c.shadowBlur = 16; c.fillStyle = CIRUELA; c.beginPath(); c.roundRect(262, 1210, 476, 104, 30); c.fill(); c.restore(); firma(c, 500, 1258, 45, '#ffcb45');
    pon(c, i.rana, 306, 1212, 92, { borde: CREMA });
  } },
  { id: 'cenefa', nombre: 'Cenefa', fondo: '#43102f', foto: [92, 92, 816, 1010], usa: ['g3', 'zB'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const K = { ...BANDA, fondo: '#a3163f', c: '#fff1d6' }; tira(c, 76, 6, 848, 76, K); tira(c, 76, 1108, 848, 76, K); tira(c, 82, 92, 1010, 76, { ...BANDA, fondo: '#0f6a66' }, Math.PI / 2); tira(c, 918, 1102, 1010, 76, { ...BANDA, fondo: '#0f6a66' }, -Math.PI / 2);
    c.fillStyle = '#ffcb45'; c.fillRect(84, 84, 832, 1022); hueco(c, () => c.fillRect(94, 94, 812, 1002));
    for (const [x, y] of [[62, 62], [938, 62], [62, 1128], [938, 1128]]) { c.fillStyle = CIRUELA; c.beginPath(); c.arc(x, y, 78, 0, 7); c.fill(); adorno(c, solPastos(SOL_VIVO), x, y, 0, 0.92); }
    firma(c, 500, 1254, 62, '#ffcb45'); pon(c, i.g3, 838, 1200, 620);
  } },
  { id: 'guirnalda', nombre: 'Guirnalda', fondo: '#c9aef2', foto: [130, 160, 740, 930], usa: ['zF', 'aR'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const t: Tintas = { tallo: '#5b2bb8', rizo: '#d81b60', hojas: ['#157a6d', '#2c9a5b', '#5b2bb8'], nervio: '#efe4ff', bola: ['#ffcb45', '#f0427f', '#ff7a2f'] }, g = guirnalda(t), F1 = florPerfil('#d81b60', '#ff9cc0', '#5b2bb8', '#ffcb45'), F2 = florPerfil('#ff7a2f', '#ffcb45', '#d81b60', '#5b2bb8');
    adorno(c, orbitas(19, 60, 150, 10, ['#b793ec', '#b793ec', '#dccbfb'], 0.7), 500, 640, 0, 5.4);
    const arco = (q: number) => { c.beginPath(); c.moveTo(150 - q, 1072 + q); c.lineTo(150 - q, 510); c.arc(500, 510, 350 + q, Math.PI, 0); c.lineTo(850 + q, 1072 + q); c.closePath(); c.fill(); }; c.fillStyle = '#5b2bb8'; arco(30); c.fillStyle = '#ffcb45'; arco(20); c.fillStyle = '#5b2bb8'; arco(9); hueco(c, () => arco(0));
    for (const e of [false, true]) { const x = e ? 938 : 62, s = e ? -1 : 1; adorno(c, g, x, 700, s * -1.6, 0.98, e); adorno(c, g, x, 700, s * 1.55, 0.72, !e); adorno(c, F2, x, 706, s * 1.57, 0.5); adorno(c, g, 500, 134, 0, 0.84, e); }
    adorno(c, F1, 500, 150, 0, 0.72); onda(c, 1128, 14, '#5b2bb8', 0.8); tira(c, 0, 1277, 1000, 56, { ...BANDA, fondo: '#d81b60', c: '#fff1d6' }); pon(c, i.zF, 148, 1282, 420); pon(c, i.aR, 838, 1272, 330); firma(c, 494, 1196, 50, '#ffcb45');
  } },
  { id: 'orbitas', nombre: 'Órbitas', fondo: '#1c1147', foto: [110, 170, 780, 780], usa: ['zB', 'zA', 'b2'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const X = 500, Y = 560, r = azar(8); for (let k = 0; k < 110; k++) { c.fillStyle = ['#fff1d6', '#ffcb45', '#8a6bff'][k % 3]; c.beginPath(); c.arc(r() * 1000, r() * 1333, 1 + r() * 3, 0, 7); c.fill(); }
    adorno(c, orbitas(64, 78, 190, 15, ['#25b9c9', '#ffcb45', '#f0427f', '#ff8a3c', '#8a6bff'], 0.75), X, Y, 0, 5.3); adorno(c, [...corona(396, 30, 60, '#ffcb45'), disco(397, CIRUELA), disco(390, '#f0427f'), disco(380, this.fondo)], X, Y); hueco(c, () => { c.beginPath(); c.arc(X, Y, 374, 0, 7); c.fill(); });
    onda(c, 1085, 18, '#0f6a66', 2.4); tira(c, 0, 1268, 1000, 65, { ...BANDA, fondo: '#d81f4c', c: '#fff1d6' }); for (const [x, y, h] of [[330, 1150, 80], [680, 1135, 90]]) pon(c, i.b2, x, y, h); pon(c, i.zB, 190, 1190, 300); pon(c, i.zA, 850, 1225, 400); firma(c, 496, 1196, 47, '#ffcb45');
  } },
  { id: 'enredadera', nombre: 'Enredadera', fondo: '#2f9d4e', foto: [0, 0, 1000, 1333], usa: ['zB', 'zA', 'aL', 'corteza-verde', 'corteza-liquen'], pintar(c, i) {
    const r = azar(11), v = i['corteza-verde'], l = i['corteza-liquen'];
    const arriba = [[-30, 330], [40, 262], [150, 232], [300, 226], [440, 205], [580, 130], [730, 72], [880, 62], [960, 120]], der = [[960, 120], [945, 300], [962, 520], [938, 760], [958, 1000], [935, 1190], [850, 1268]], abajo = [[850, 1268], [680, 1290], [500, 1282], [300, 1292], [130, 1268], [52, 1180]], izq = [[52, 1180], [62, 980], [38, 760], [60, 560], [36, 380], [20, 250]];
    for (const p of [izq, der, abajo, arriba]) vestir(c, p, r, { paso: 44, tam: [66, 118], tipos: ['hiedra', 'oval', 'hiedra', 'helecho'] });
    for (const p of [izq, der, abajo]) trenza(c, p, [v, l], [30, 21], 19, 128); trenza(c, arriba, [v, l], [38, 24], 17, 140);
    for (const p of [izq, der, abajo, arriba]) vestir(c, p, r, { paso: 104, tam: [48, 82], tipos: ['hiedra', 'oval'], tonos: [2, 0, 1] });
    for (const [x, y, t, a, d] of [[52, 480, 150, 0.2, 1], [952, 420, 160, 3, 1], [50, 860, 150, 0.1, -1], [700, 88, 140, 1.2, 1], [945, 930, 150, 3.1, -1], [470, 200, 130, 1.3, -1]]) zarcillo(c, x, y, t, a, d);
    for (const [x, y, t, k, q] of [[62, 235, 62, 'rosa', 'campana'], [128, 292, 38, 'sol', 'margarita'], [930, 78, 70, 'rosa', 'dalia'], [842, 58, 42, 'sol', 'margarita'], [950, 190, 40, 'blanco', 'margarita'], [48, 690, 46, 'lila', 'campana'], [948, 590, 48, 'sol', 'dalia'], [925, 1240, 74, 'coral', 'campana'], [845, 1290, 42, 'blanco', 'margarita'], [952, 1140, 38, 'lila', 'margarita']] as const) flor(c, x, y, t, k, q, x);
    for (const [x, y] of [[560, 168], [586, 180], [572, 200], [60, 1000], [80, 1022], [54, 1034]]) baya(c, x, y, 14);
    pon(c, i.zB, 292, 246, 226); pon(c, i.zA, 838, 880, 350); pon(c, i.aL, 128, 1296, 300); mariposa(c, 800, 235, 92, '#ff8a1f', '#f0427f', 0.4); cartel(c, l, 530, 1262, 500);
  } },
  { id: 'jardin', nombre: 'Jardín', fondo: '#f0427f', foto: [0, 0, 1000, 1333], usa: ['oB', 'oS', 'rana', 'tronco', 'corteza-verde', 'corteza-liquen'], pintar(c, i) {
    const r = azar(29), v = i['corteza-verde'], gi = [[1010, 60], [840, 74], [640, 44], [430, 78], [230, 40], [60, 92], [40, 260], [70, 460], [36, 640]], gd = [[950, 200], [965, 420], [935, 620], [965, 830], [940, 1010]];
    for (const p of [gi, gd]) { vestir(c, p, r, { paso: 34, tam: [70, 125], tipos: ['oval', 'helecho', 'oval'] }); corteza(c, v, p.map(([x, y], k) => [x, y, 20 - k * 1.1])); vestir(c, p, r, { paso: 90, tam: [50, 80], tipos: ['oval'], tonos: [2, 0] }); }
    for (const [x, y, l] of [[330, 60, 130], [560, 60, 90], [720, 60, 150]]) { c.strokeStyle = '#4f7a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + l / 2, x, y + l); c.stroke(); vestir(c, [[x, y], [x + 8, y + l / 2], [x, y + l]], r, { paso: 30, tam: [34, 50], tipos: ['oval'], tonos: [2, 1] }); flor(c, x, y + l + 14, 30, x > 700 ? 'lila' : x > 400 ? 'sol' : 'coral', 'campana', 1.3); }
    ramo(c, r, 92, 96, 165, ['rosa', 'sol', 'blanco', 'lila'], -0.5, 2.1); ramo(c, r, 915, 92, 150, ['coral', 'lila', 'sol', 'blanco'], 1.1, 3.6);
    for (const [x, y, t, k, q] of [[52, 330, 48, 'lila', 'margarita'], [68, 520, 58, 'sol', 'dalia'], [32, 645, 36, 'rosa', 'campana'], [948, 330, 40, 'blanco', 'margarita'], [952, 520, 62, 'rosa', 'dalia'], [938, 720, 44, 'agua', 'campana'], [430, 74, 44, 'sol', 'margarita'], [640, 42, 48, 'rosa', 'campana']] as const) flor(c, x, y, t, k, q, y);
    for (let k = 0; k < 13; k++) hoja(c, 470 + k * 46, 1350, 125 + r() * 85, -1.57 + (r() - 0.5) * 0.9, (['helecho', 'costilla', 'oval'] as Hoja[])[k % 3], k);
    ramo(c, r, 925, 1205, 175, ['sol', 'rosa', 'coral', 'blanco'], 2.7, 5);
    const k = 0.56, X = (p: number) => 275 + (p - 645) * k, Y = (p: number) => 1326 + (p - 1587) * k, foto = (im: HTMLImageElement, a: number, b: number, w: number, h: number) => pon(c, im, X(a + w / 2), Y(b + h), h * k);
    foto(i.tronco, 118, 1333, 1054, 254); foto(i.oB, 68, 803, 579, 714); foto(i.oS, 638, 958, 449, 524); foto(i.rana, 559, 1333, 198, 209);
    mariposa(c, 168, 400, 96, '#25b9c9', '#8a55e0', 0.35); mariposa(c, 830, 260, 76, '#ffb51f', '#ff5a3c', -0.4); cartel(c, i['corteza-liquen'], 740, 1268, 440, 41);
  } },
  { id: 'cuadrito', nombre: 'Cuadrito', fondo: '#7fae2e', foto: [0, 0, 1000, 1333], usa: ['rana', 'corteza-verde', 'corteza-liquen'], pintar(c, i) {
    const r = azar(5), v = i['corteza-verde'], l = i['corteza-liquen'];
    for (const p of [[[48, 20], [44, 340], [52, 700], [44, 1000], [50, 1310]], [[952, 20], [956, 340], [948, 700], [956, 1000], [950, 1310]], [[20, 48], [340, 44], [660, 53], [980, 48]], [[20, 1284], [340, 1288], [660, 1280], [980, 1284]]]) { trenza(c, p, [v, l], [19, 14], 11, 84); recorrer(p, 190).slice(1).forEach((q, k) => { hoja(c, q.x, q.y, 62, q.a + 0.8, 'hiedra', k); hoja(c, q.x, q.y, 50, q.a - 0.9, 'hiedra', k + 1); }); }
    ramo(c, r, 60, 60, 112, ['rosa', 'blanco', 'sol', 'lila'], -0.35, 1.92); ramo(c, r, 940, 1272, 122, ['coral', 'sol', 'blanco', 'rosa'], 2.79, 5.06);
    for (const [x, y, a, d] of [[942, 60, 1.9, 1], [930, 64, 2.7, -1], [58, 1268, -1.2, 1], [72, 1280, -0.4, -1]]) zarcillo(c, x, y, 150, a, d); flor(c, 945, 55, 42, 'sol', 'margarita'); flor(c, 55, 1280, 46, 'lila', 'dalia');
    pon(c, i.rana, 176, 1286, 118); cartel(c, l, 500, 1262, 440, 41);
  } },
  { id: 'luciernagas', nombre: 'Luciérnagas', fondo: '#0a4650', foto: [0, 0, 1000, 1333], usa: ['zF', 'g3', 'corteza-verde', 'corteza-fibra', 'corteza-liquen'], pintar(c, i) {
    const r = azar(77), g = c.createRadialGradient(500, 640, 330, 500, 660, 860); g.addColorStop(0, 'rgba(4,24,44,0)'); g.addColorStop(0.55, 'rgba(4,28,46,.45)'); g.addColorStop(1, 'rgba(3,16,34,.92)'); c.fillStyle = g; c.fillRect(0, 0, 1000, ALTO_M);
    for (const [n, noche] of [[26, true], [20, false]] as const) for (let k = 0; k < n; k++) { const b = Math.floor(k % 4), u = r(), [x, y, a] = b === 0 ? [u * 1000, -14, 1.57] : b === 1 ? [u * 1000, 1347, -1.57] : b === 2 ? [-14, u * 1333, 0] : [1014, u * 1333, 3.14]; const e = Math.max(Math.abs(x - 500) / 500, Math.abs(y - 666) / 666) > 0.95 && (b < 2 ? Math.abs(u - 0.5) > 0.22 : Math.abs(u - 0.5) > 0.24); hoja(c, x, y, (e ? 215 : 130) * (noche ? 1.1 : 0.8) + r() * 45, a + (r() - 0.5) * 0.9, (['costilla', 'helecho', 'oval'] as Hoja[])[k % 3], noche ? k : [1, 3][k % 2], noche); }
    const rama = [[-40, 215], [110, 178], [270, 170], [420, 120], [560, 60], [640, -30]]; vestir(c, rama, r, { paso: 48, tam: [60, 100], tipos: ['oval', 'hiedra'], tonos: [1, 3] }); corteza(c, i['corteza-fibra'], rama.map(([x, y], k) => [x, y, 54 - k * 4]));
    for (const x of [92, 262]) corteza(c, i['corteza-verde'], [[x, 178, 9], [x + 5, 420, 8], [x - 1, 634, 9]]); c.fillStyle = '#8a4b2d'; c.fillRect(74, 626, 208, 20); pon(c, i.zF, 184, 802, 455);
    for (const [x, l] of [[700, 270], [800, 190], [890, 360], [955, 230]]) { const p = [[x, -20], [x + 16, l * 0.4], [x - 8, l * 0.75], [x + 6, l]]; corteza(c, i['corteza-verde'], p.map(([a, b], k) => [a, b, 9 - k * 1.6])); vestir(c, p, r, { paso: 27, tam: [30, 52], tipos: ['oval', 'hiedra'], tonos: [1, 3] }); flor(c, x + 6, l + 6, 26, x === 800 ? 'agua' : 'lila', 'campana', 1.4); }
    pon(c, i.g3, 862, 1338, 640); for (let k = 0; k < 7; k++) hoja(c, 640 + k * 62, 1350, 130 + r() * 50, -1.57 + (r() - 0.5) * 0.8, k % 2 ? 'helecho' : 'costilla', k % 2 ? 1 : 3, k % 3 === 0);
    for (const [x, y, h, k] of [[70, 1240, 105, '#25b9c9'], [130, 1262, 72, '#8a55e0'], [30, 1268, 64, '#f0427f']] as const) { luz(c, x, y - h * 0.6, h * 1.1, '120,220,255'); hongo(c, x, y, h, k); }
    for (let k = 0; k < 46; k++) { const a = r() * 6.283, d = 0.74 + r() * 0.36; luz(c, 500 + Math.cos(a) * 480 * d, 660 + Math.sin(a) * 640 * d, 14 + r() * r() * 52, k % 4 ? '255,226,120' : '190,255,150'); }
    cartel(c, i['corteza-liquen'], 420, 1262, 470, 44);
  } },
  { id: 'serpentinas', nombre: 'Serpentinas', fondo: '#ffb51f', foto: [0, 0, 1000, 1333], usa: ['aL', 'zB', 'oS', 'aR', 'zA', 'corteza-liquen'], pintar(c, i) {
    const r = azar(43), K = ['#f0427f', '#ffcb45', '#25b9c9', '#7fc641', '#ff7a2f', '#8a55e0'];
    ([[52, -40, 980, 44, 26, 0, 5, 40], [150, -40, 350, 34, 20, 1, 3, 60], [945, -40, 1040, 46, 27, 2, 0, -30], [846, -40, 400, 34, 21, 0, 1, -50], [250, -40, 210, 26, 16, 3, 2, 30], [752, -40, 230, 27, 16, 4, 5, -20]] as const).forEach(([x, y, l, q, w, a, b, d], k) => serpentina(c, x, y, l, q, w, K[a], K[b], d, k));
    // Banderines con los dibujos de la falda del guardián
    const cuerda = (y0: number, comba: number, n: number, t: number, f: number) => { const Y = (u: number) => y0 + Math.sin(u * 3.1416) * comba; c.strokeStyle = '#6b3a1f'; c.lineWidth = 5; c.beginPath(); for (let u = 0; u <= 1.001; u += 0.02) c.lineTo(u * 1000, Y(u)); c.stroke(); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = u * 1000, y = Y(u), a = (Math.cos(u * 3.1416) * comba * 3.1416) / 1000; c.save(); c.translate(x, y); c.rotate(a + (r() - 0.5) * 0.1); c.save(); c.shadowColor = 'rgba(15,5,25,.4)'; c.shadowBlur = 14; c.fillStyle = K[(k + f) % 6]; c.beginPath(); c.moveTo(-t / 2, 0); c.lineTo(t / 2, 0); c.lineTo(t / 2, t * 1.05); c.lineTo(0, t * 0.82); c.lineTo(-t / 2, t * 1.05); c.fill(); c.restore(); const g = c.createLinearGradient(-t / 2, 0, t / 2, 0); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,5,30,.25)'); c.fillStyle = g; c.fillRect(-t / 2, 0, t, t * 0.8); motivo(c, k % 4, 0, t * 0.42, t * 0.62, (k + f) % 6 === 1 ? CIRUELA : '#ffffff'); c.restore(); } };
    cuerda(20, 96, 9, 96, 0);
    for (let k = 0; k < 120; k++) { const b = k % 3, x = b === 0 ? r() * 150 : b === 1 ? 850 + r() * 150 : r() * 1000, y = b === 2 ? (r() < 0.45 ? 130 + r() * 90 : 980 + r() * 130) : r() * 1200; c.save(); c.translate(x, y); c.rotate(r() * 6); c.scale(1, 0.4 + r() * 0.6); c.fillStyle = K[k % 6]; if (k % 4) c.fillRect(-9, -6, 18, 12); else { c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); } c.restore(); }
    pon(c, i.zA, 80, 1050, 290, { giro: -0.12, flip: true }); pon(c, i.aL, 175, 1262, 300, { giro: -0.06 }); pon(c, i.aR, 830, 1262, 280, { giro: 0.05 }); pon(c, i.zB, 395, 1235, 200, { giro: 0.05 }); pon(c, i.oS, 612, 1235, 235, { giro: -0.05 });
    for (const [x, y, t, k, q] of [[40, 1290, 70, 'rosa', 'dalia'], [130, 1312, 48, 'sol', 'margarita'], [215, 1318, 44, 'agua', 'campana'], [962, 1290, 72, 'coral', 'dalia'], [872, 1312, 50, 'lila', 'margarita'], [790, 1318, 44, 'sol', 'campana'], [22, 30, 56, 'coral', 'dalia'], [978, 30, 56, 'rosa', 'dalia']] as const) flor(c, x, y, t, k, q, x);
    cartel(c, i['corteza-liquen'], 500, 1268, 480, 44);
  } },
  { id: 'raices', nombre: 'Raíces en espiral', fondo: '#1c8a62', foto: [0, 0, 1000, 1333], usa: ['aL', 'aR', 'b2', 'corteza-fibra', 'corteza-liquen', 'corteza-verde'], pintar(c, i) {
    const r = azar(91), li = i['corteza-liquen'], fi = i['corteza-fibra'], ve = i['corteza-verde'];
    const rizo = (x: number, y: number, R: number, a0: number, s: number, w: number) => Array.from({ length: 30 }, (_, k) => { const u = k / 29, a = a0 + s * u * 9.6, q = R * (1 - u) ** 0.8 + 5; return [x + Math.cos(a) * q, y + Math.sin(a) * q, w * (1 - u * 0.78)]; });
    const lados = [[[-10, 1360, 100], [58, 1130, 70], [30, 900, 54], [70, 680, 46], [34, 470, 42], [40, 300, 38]], [[1010, 1360, 100], [942, 1130, 70], [972, 900, 54], [930, 680, 46], [966, 470, 42], [960, 300, 38]]];
    for (const p of lados) vestir(c, p, r, { paso: 74, tam: [55, 95], tipos: ['hiedra', 'helecho', 'oval'], tonos: [1, 3, 0] });
    corteza(c, ve, [[300, 1330, 40], [180, 1230, 30], [120, 1080, 24], ...rizo(150, 985, 52, 2.6, 1, 20)], 0.1); corteza(c, ve, [[700, 1330, 40], [820, 1230, 30], [880, 1080, 24], ...rizo(850, 985, 52, 0.54, -1, 20)], 0.1);
    corteza(c, li, [...lados[0], ...rizo(150, 160, 112, 3.0, 1, 38)], 0.12); corteza(c, li, [...lados[1], ...rizo(850, 160, 112, 0.14, -1, 38)], 0.12);
    corteza(c, fi, [[60, 1160, 40], [60, 1000, 34], [45, 820, 28], [130, 700, 22], ...rizo(118, 612, 50, 1.2, -1, 19)], 0.05); corteza(c, fi, [[940, 1160, 40], [940, 1000, 34], [955, 820, 28], [870, 700, 22], ...rizo(882, 612, 50, 1.94, 1, 19)], 0.05);
    corteza(c, ve, [[262, 160, 20], [360, 70, 24], [500, 44, 26], [640, 70, 24], [738, 160, 20]], 0.1); vestir(c, [[262, 160], [360, 70], [500, 44], [640, 70], [738, 160]], r, { paso: 46, tam: [46, 78], tipos: ['hiedra', 'oval'], tonos: [2, 0, 1] });
    for (const [x, y, h, g] of [[62, 372, 110, 0.4], [938, 372, 110, -0.4], [52, 860, 95, 0.3], [948, 860, 95, -0.3], [500, 96, 120, 0], [408, 92, 80, 0.2], [592, 92, 80, -0.2]]) pon(c, i.b2, x, y, h, { giro: g });
    for (const [x, y, t, k, q] of [[150, 160, 38, 'rosa', 'dalia'], [850, 160, 38, 'rosa', 'dalia'], [118, 612, 22, 'sol', 'margarita'], [882, 612, 22, 'sol', 'margarita'], [150, 985, 23, 'lila', 'margarita'], [850, 985, 23, 'lila', 'margarita'], [500, 62, 32, 'coral', 'campana']] as const) flor(c, x, y, t, k, q);
    for (let k = 0; k < 15; k++) hoja(c, k * 72 - 5, 1352, 90 + r() * 45, -1.57 + (r() - 0.5), (['helecho', 'oval'] as Hoja[])[k % 2], k);
    pon(c, i.aL, 185, 1300, 345); pon(c, i.aR, 808, 1300, 312); hongo(c, 338, 1312, 92, '#ff5a3c', -0.08); hongo(c, 376, 1322, 60, '#ffb51f', 0.1); hongo(c, 655, 1318, 76, '#f0427f', 0.06); cartel(c, li, 500, 1250, 390, 37);
  } },
  { id: 'sol', nombre: 'El sol', fondo: '#f4b3cd', foto: [108, 248, 784, 784], usa: ['zB', 'aL', 'aR', 'rana', 'b2'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const X = 500, Y = 640;
    c.fillStyle = '#ffcb45'; for (let k = 0; k < 20; k++) { c.save(); c.translate(X, Y); c.rotate((k / 20) * 6.283 + 0.157); c.beginPath(); c.moveTo(-78, 0); c.lineTo(0, -(k % 2 ? 640 : 860)); c.lineTo(78, 0); c.fill(); c.restore(); }
    { const v = volutaGrande({ ...T_DIA, nervio: '#f4b3cd' }); adorno(c, v, 30, 150, 0.1, 0.62); adorno(c, v, 970, 150, -0.1, 0.62, true); }
    const aro = (r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); }; for (const [q, k] of [[474, CIRUELA], [469, '#ffcb45']] as const) aro(q, k); adorno(c, corona(420, 40, 48, '#d81f4c'), X, Y); for (const [q, k] of [[420, CIRUELA], [414, '#25b9c9'], [404, CIRUELA]] as const) aro(q, k);
    hueco(c, () => { c.beginPath(); c.arc(X, Y, 392, 0, 7); c.fill(); });
    onda(c, 1115, 20, CIRUELA, 1); tira(c, 0, 0, 1000, 50); pon(c, i.zB, 505, 276, 262, { giro: -0.03 });
    for (const [x, y, h, g] of [[330, 1140, 100, 0], [690, 1140, 100, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    pon(c, i.aL, 165, 1185, 390); pon(c, i.aR, 815, 1185, 350); firma(c, 500, 1240, 76, '#ffcb45');
  } },
  { id: 'arbol', nombre: 'El árbol', fondo: '#0f5560', foto: [0, 300, 900, 900], usa: ['zB', 'zA', 'zF', 'b2', 'rama', 'corteza-fibra', 'corteza-liquen', 'corteza-verde'], pintar(c, i) {
    c.fillStyle = this.fondo; c.beginPath(); c.moveTo(0, 0); c.lineTo(1000, 0); for (const [x, y] of [[1000, 470], [930, 465], [800, 402], [720, 366], [640, 338], [545, 322], [450, 316], [360, 332], [270, 360], [120, 430], [0, 465]]) c.lineTo(x, y); c.fill();
    c.save(); c.clip(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(740, 170, 78, 0, 7); c.fill(); adorno(c, orbitas(12, 22, 90, 8, ['#1f8f9c', '#25b9c9', '#ffcb45', '#f58a4b'], 0.9), 740, 170, 0, 4.2); c.restore();
    onda(c, 1150, 18, this.fondo, 2.2);
    const f = i['corteza-fibra'], l = i['corteza-liquen'], v = i['corteza-verde'];
    corteza(c, v, [[930, 470, 110], [800, 405, 78], [640, 340, 58], [450, 318, 56], [270, 360, 52], [120, 430, 38], [-20, 470, 20]], 0.1); corteza(c, v, [[230, 372, 30], [120, 340, 18], [40, 270, 6]], 0.1);
    for (const [a, b, d] of [[735, 1345, 30], [1040, 1330, 60]]) corteza(c, l, [[925, 1050, 120], [860, 1190, 95], [a, b, d]]);
    corteza(c, f, [[925, 1360, 260], [920, 1120, 190], [935, 800, 150], [925, 480, 165], [965, 200, 130], [1000, -30, 120]], 0.05);
    c.strokeStyle = '#6d8a35'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [42, 214]) { c.beginPath(); c.moveTo(x, x < 100 ? 455 : 385); c.quadraticCurveTo(x + 5, 650, x, 902); c.stroke(); }
    c.fillStyle = '#8a4b2d'; c.fillRect(22, 893, 214, 22); pon(c, i.zF, 135, 1075, 470);
    pon(c, i.zB, 455, 332, 300); pon(c, i.zA, 795, 1010, 400); for (const [x, y, h, g] of [[840, 470, 105, 0.3], [40, 300, 90, -0.2], [690, 385, 80, 0.2], [940, 1190, 120, 0], [60, 1165, 90, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    firma(c, 52, 1240, 66, CREMA, 'left');
  } },
  { id: 'corazon', nombre: 'Corazón de raíz', fondo: '#f59a32', foto: [76, 260, 848, 860], usa: ['aL', 'aR', 'b2', 'corteza-liquen'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); adorno(c, orbitas(27, 74, 150, 9, ['#e8801f', '#e8801f', '#ffcb45'], 0.8), 500, 625, 0, 5.2); { const v = volutaGrande({ tallo: '#a3163f', rizo: '#157a6d', hojas: ['#157a6d', '#2f9d4e'], nervio: '#ffcb45', bola: ['#ffcb45', '#f0427f', CIRUELA] }); adorno(c, v, 8, 330, -0.35, 0.44); adorno(c, v, 992, 330, 0.35, 0.44, true); }
    onda(c, 1060, 26, '#a8412a', 0.5); onda(c, 1185, 18, '#8a2f28', 2); tira(c, 0, 1271, 1000, 62);
    const P = Array.from({ length: 49 }, (_, k) => { const t = (k / 48) * 6.283 + 3.1416; return [500 + 26.5 * 16 * Math.sin(t) ** 3, 625 - 26.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 60]; });
    hueco(c, () => { c.beginPath(); P.forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](x, y)); c.fill(); });
    const R = P.slice(1, -1); R[0][2] = 42; R[R.length - 1][2] = 46; corteza(c, i['corteza-liquen'], [[470, 1150, 26], ...R, [545, 1165, 24]], 0.12);
    for (const [x, y, h, g] of [[500, 408, 130, 0], [88, 520, 100, -0.6], [915, 520, 100, 0.6], [500, 1190, 110, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    pon(c, i.aL, 185, 1240, 450); pon(c, i.aR, 800, 1240, 400); firma(c, 500, 112, 92, CIRUELA);
  } },
  { id: 'osos', nombre: 'Taller de osos', fondo: '#c9aef2', foto: [34, 165, 932, 860], usa: ['oB', 'oS', 'rana', 'tronco'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); adorno(c, orbitas(53, 60, 150, 10, ['#b793ec', '#b793ec', '#a57de0'], 0.7), 500, 600, 0, 5.4); onda(c, 1130, 20, '#2c9a5b', 0.8); onda(c, 1265, 12, '#a3163f', 2.4);
    // El hueco parece pintado a brochazos
    const brocha = (g: number) => { c.lineCap = 'round'; for (let k = 0; k < 13; k++) { const y = 218 + k * 63, a = Math.sin(k * 2.7) * 24, b = Math.sin(k * 4.1 + 1) * 24; c.lineWidth = 78 + g * 2; c.beginPath(); c.moveTo(118 + a, y + 5); c.quadraticCurveTo(500, y - 9, 882 + b, y); c.stroke(); } };
    c.strokeStyle = '#ffffff'; brocha(17); hueco(c, () => brocha(0));
    ([[0, 70, 330, 150, '#0f8073', 0], [1, 935, 250, 135, '#d81b60', 0.2], [2, 60, 640, 170, '#ff8a1f', -0.2], [3, 938, 540, 150, '#5b2bb8', 0], [0, 940, 830, 130, '#1f6fe0', 1], [3, 60, 150, 110, '#d81b60', 0]] as const).forEach(([m, x, y, t, k, g]) => motivo(c, m, x, y, t, k, g));
    const k = 0.8, x = (p: number) => 470 + (p - 645) * k, y = (p: number) => 1300 + (p - 1587) * k, foto = (im: HTMLImageElement, a: number, b: number, w: number, h: number) => pon(c, im, x(a + w / 2), y(b + h), h * k);
    foto(i.tronco, 118, 1333, 1054, 254); foto(i.oB, 68, 803, 579, 714); foto(i.oS, 638, 958, 449, 524); foto(i.rana, 559, 1333, 198, 209);
    letra(c, TITULO, 520, 98, 78, CIRUELA); letra(c, ARTISTA, 520, 138, 29, CIRUELA, 'center', 'Figtree Variable');
  } },
  { id: 'guardian', nombre: 'El guardián', fondo: '#a3163f', foto: [330, 133, 614, 952], usa: ['g3', 'zB', 'oS', 'b2'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); c.fillStyle = '#c4264b'; for (let k = 0; k < 16; k++) { c.save(); c.translate(640, 640); c.rotate((k / 16) * 6.283); c.beginPath(); c.moveTo(-80, 0); c.lineTo(0, -1100); c.lineTo(80, 0); c.fill(); c.restore(); }
    c.fillStyle = CIRUELA; c.fillRect(0, 0, 1000, 74); c.fillRect(0, 1259, 1000, 74); greca(c, 14, 10, 12, 1.86, '#ffcb45'); greca(c, 14, 1269, 12, 1.86, '#ffcb45'); { const v = volutaGrande(T_NOCHE); adorno(c, v, 985, 330, -1.95, 0.5); adorno(c, v, 290, 330, -1.2, 0.5, true); }
    const arco = (g: number) => { c.beginPath(); c.moveTo(330 - g, 1085 + g); c.lineTo(330 - g, 440); c.arc(637, 440, 307 + g, Math.PI, 0); c.lineTo(944 + g, 1085 + g); c.closePath(); c.fill(); };
    c.fillStyle = '#ffcb45'; arco(26); c.fillStyle = CIRUELA; arco(14); hueco(c, () => arco(0));
    pon(c, i.g3, 205, 1262, 1080); pon(c, i.oS, 880, 1130, 250); for (const [x, y, h] of [[640, 158, 120], [545, 172, 90], [735, 172, 90]]) pon(c, i.b2, x, y, h);
    firma(c, 672, 1180, 58, '#ffcb45');
  } },
  { id: 'grupo', nombre: 'Foto de grupo', fondo: '#ffcb45', foto: [0, 0, 1000, 1200], usa: ['w3', 'w7', 'g3', 'aL', 'aR', 'zB', 'oS', 'zA', 'zF'], pintar(c, i) {
    const b = { borde: CREMA }; pon(c, i.w3, 150, 1215, 690, b); pon(c, i.w7, 868, 1215, 690, b);
    pon(c, i.zF, 105, 520, 400, { ...b, giro: 0.12 }); pon(c, i.zA, 900, 500, 380, { ...b, flip: true, giro: -0.06 });
    { const v = volutaGrande(T_DIA); adorno(c, v, 20, 100, 0.1, 0.6, false, CREMA); adorno(c, v, 980, 100, -0.1, 0.6, true, CREMA); } onda(c, 1165, 14, this.fondo, 1.4); pon(c, i.aL, 235, 1222, 270, b); pon(c, i.oS, 770, 1222, 290, b); pon(c, i.zB, 500, 1216, 235, b);
    firma(c, 500, 1264, 62, CIRUELA);
  } },
];

const cache = new Map<string, Promise<HTMLImageElement>>();
const cargar = (url: string) => { let p = cache.get(url); if (!p) { p = new Promise<HTMLImageElement>((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { cache.delete(url); mal(new Error(url)); }; i.src = url; }); cache.set(url, p); } return p; };
/** Dibuja un marco terminado (con el hueco transparente) del ancho pedido. */
export async function hacerMarco(m: Marco, fotos: string, ancho: number) {
  const [lista] = await Promise.all([Promise.all(m.usa.map((n) => cargar(`${fotos}${n}.webp`))), document.fonts.load("80px 'Caprasimo'"), document.fonts.load("700 30px 'Figtree Variable'")]);
  const l = document.createElement('canvas'); l.width = ancho; l.height = Math.round((ancho * 4) / 3); const c = l.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.scale(ancho / ANCHO, ancho / ANCHO);
  m.pintar(c, Object.fromEntries(m.usa.map((n, k) => [n, lista[k]]))); return l;
}
