import { MOTIVOS } from './fondos';

/** Marcos para fotos, en formato 3:4. Se dibujan en una hoja de 1000 x 1333. */
export const ANCHO = 1000, ALTO_M = 1333;
type C = CanvasRenderingContext2D;
export interface Marco { id: string; nombre: string; fondo: string; usa: string[];
  /** Rectángulo del hueco [x, y, ancho, alto]: ahí se centra la foto. */
  foto: [number, number, number, number]; pintar(c: C, i: Imgs): void }
type Imgs = Record<string, HTMLImageElement>;
const CIRUELA = '#43102f', CREMA = '#fff1d6', TITULO = 'Tiempo de Siembra', LUGAR = 'Carnaval de Negros y Blancos, Pasto';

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
  c.save(); c.shadowColor = 'rgba(30,5,30,.35)'; c.shadowBlur = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y, w0] = pts[i], [X, Y] = pts[i + 1], s = Math.hypot(X - x, Y - y); if (s < 0.01) continue; const w = Math.max(2, w0 * (1 + Math.sin(L * 0.031 + x) * 0.05 + Math.sin(L * 0.073) * 0.035));
    const e = 0.55 + W / 900, ho = Math.min(40, (s + 3) * e), v = (L * e) % (2 * (N - 40)), sy = v < N - 40 ? v : 2 * (N - 40) - v; L += s;
    c.save(); c.translate(x, y); c.rotate(Math.atan2(Y - y, X - x) - Math.PI / 2); c.drawImage(im, 0, sy, W, ho, -w / 2, -1, w, s + 3);
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(20,4,24,.62)'); g.addColorStop(0.3, `rgba(255,245,210,${0.1 + luz})`); g.addColorStop(0.6, 'rgba(20,4,24,.06)'); g.addColorStop(1, 'rgba(20,4,24,.72)'); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(-w / 2, -1, w, s + 1); c.restore();
  }
  c.restore();
}
function letra(c: C, t: string, x: number, y: number, tam: number, color: string, lado: CanvasTextAlign = 'center', fuente = 'Caprasimo') { c.font = `${fuente === 'Caprasimo' ? 400 : 700} ${tam}px '${fuente}'`; c.textAlign = lado; c.fillStyle = color; c.fillText(t, x, y); }
const firma = (c: C, x: number, y: number, tam: number, color: string, lado: CanvasTextAlign = 'center') => { letra(c, TITULO, x, y, tam, color, lado); letra(c, LUGAR, x, y + tam * 0.52, tam * 0.31, color, lado, 'Figtree Variable'); };
function onda(c: C, y: number, a: number, color: string, f = 0) { c.fillStyle = color; c.beginPath(); c.moveTo(0, ALTO_M); for (let x = 0; x <= 1000; x += 10) c.lineTo(x, y + Math.sin(x * 0.0085 + f) * a + Math.sin(x * 0.019 + f * 2) * a * 0.35); c.lineTo(1000, ALTO_M); c.fill(); }
function mata(c: C, x: number, y: number, t: number, giro: number, color: string, n = 5) { c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = color; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; c.save(); c.rotate(k * 0.6); const s = (t / 260) * (1 - Math.abs(k) * 0.12); c.scale(s, s); c.fill(new Path2D('M0 0C40-60 130-90 260-60C200 10 110 50 0 0Z')); c.restore(); } c.restore(); }
function motivo(c: C, i: number, x: number, y: number, t: number, color: string, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(t / 160, t / 160); c.lineWidth = 14; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.stroke(new Path2D(MOTIVOS[i])); c.restore(); }
/** Fila de grecas de la falda del guardián. */
function greca(c: C, x: number, y: number, n: number, s: number, color: string, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s); c.strokeStyle = color; c.lineWidth = 4.4; const p = new Path2D('M0 22H40V4H12V14H28'); for (let i = 0; i < n; i++) { c.stroke(p); c.translate(44, 0); } c.restore(); }
const hueco = (c: C, f: () => void) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; f(); c.restore(); };

export const MARCOS: Marco[] = [
  { id: 'sol', nombre: 'El sol', fondo: '#f4b3cd', foto: [108, 248, 784, 784], usa: ['zB', 'aL', 'aR', 'rana', 'b2'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); const X = 500, Y = 640;
    c.fillStyle = '#ffcb45'; for (let k = 0; k < 20; k++) { c.save(); c.translate(X, Y); c.rotate((k / 20) * 6.283 + 0.157); c.beginPath(); c.moveTo(-78, 0); c.lineTo(0, -(k % 2 ? 640 : 860)); c.lineTo(78, 0); c.fill(); c.restore(); }
    mata(c, 20, 1130, 330, -0.5, '#d9558f'); mata(c, 985, 1130, 330, 3.5, '#d9558f'); 
    const disco = (r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); }; disco(470, '#ffcb45'); disco(432, '#f58a4b'); disco(404, CIRUELA);
    hueco(c, () => { c.beginPath(); c.arc(X, Y, 392, 0, 7); c.fill(); });
    onda(c, 1115, 20, CIRUELA, 1); pon(c, i.zB, 505, 276, 262, { giro: -0.03 });
    for (const [x, y, h, g] of [[330, 1140, 100, 0], [690, 1140, 100, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    pon(c, i.aL, 165, 1185, 390); pon(c, i.aR, 815, 1185, 350); firma(c, 500, 1246, 78, '#ffcb45');
  } },
  { id: 'arbol', nombre: 'El árbol', fondo: '#0f5560', foto: [0, 300, 900, 900], usa: ['zB', 'zA', 'zF', 'b2', 'rama', 'corteza-fibra', 'corteza-liquen', 'corteza-verde'], pintar(c, i) {
    c.fillStyle = this.fondo; c.beginPath(); c.moveTo(0, 0); c.lineTo(1000, 0); for (const [x, y] of [[1000, 470], [930, 465], [800, 402], [720, 366], [640, 338], [545, 322], [450, 316], [360, 332], [270, 360], [120, 430], [0, 465]]) c.lineTo(x, y); c.fill();
    c.save(); c.clip(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(740, 170, 78, 0, 7); c.fill(); mata(c, 30, 40, 330, 0.8, '#17707a'); c.restore();
    onda(c, 1150, 18, this.fondo, 2.2);
    const f = i['corteza-fibra'], l = i['corteza-liquen'], v = i['corteza-verde'];
    corteza(c, v, [[930, 470, 110], [800, 405, 78], [640, 340, 58], [450, 318, 56], [270, 360, 52], [120, 430, 38], [-20, 470, 20]], 0.1); corteza(c, v, [[230, 372, 30], [120, 340, 18], [40, 270, 6]], 0.1);
    for (const [a, b, d] of [[735, 1345, 30], [1040, 1330, 60]]) corteza(c, l, [[925, 1050, 120], [860, 1190, 95], [a, b, d]]);
    corteza(c, f, [[925, 1360, 260], [920, 1120, 190], [935, 800, 150], [925, 480, 165], [965, 200, 130], [1000, -30, 120]], 0.05);
    c.strokeStyle = '#6d8a35'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [42, 214]) { c.beginPath(); c.moveTo(x, x < 100 ? 455 : 385); c.quadraticCurveTo(x + 5, 650, x, 902); c.stroke(); }
    c.fillStyle = '#8a4b2d'; c.fillRect(22, 893, 214, 22); pon(c, i.zF, 135, 1075, 470);
    pon(c, i.zB, 455, 332, 300); pon(c, i.zA, 795, 1010, 400); for (const [x, y, h, g] of [[840, 470, 105, 0.3], [40, 300, 90, -0.2], [690, 385, 80, 0.2], [940, 1190, 120, 0], [60, 1165, 90, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    firma(c, 52, 1250, 66, CREMA, 'left');
  } },
  { id: 'corazon', nombre: 'Corazón de raíz', fondo: '#f59a32', foto: [76, 260, 848, 860], usa: ['aL', 'aR', 'b2', 'corteza-liquen'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); mata(c, 1010, 210, 380, 3.4, '#e47c22'); mata(c, -20, 760, 330, -0.4, '#e47c22');
    onda(c, 1060, 26, '#a8412a', 0.5); onda(c, 1185, 18, '#8a2f28', 2);
    const P = Array.from({ length: 49 }, (_, k) => { const t = (k / 48) * 6.283 + 3.1416; return [500 + 26.5 * 16 * Math.sin(t) ** 3, 625 - 26.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 60]; });
    hueco(c, () => { c.beginPath(); P.forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](x, y)); c.fill(); });
    const R = P.slice(1, -1); R[0][2] = 42; R[R.length - 1][2] = 46; corteza(c, i['corteza-liquen'], [[470, 1150, 26], ...R, [545, 1165, 24]], 0.12);
    for (const [x, y, h, g] of [[500, 408, 130, 0], [88, 520, 100, -0.6], [915, 520, 100, 0.6], [500, 1190, 110, 0]]) pon(c, i.b2, x, y, h, { giro: g });
    pon(c, i.aL, 185, 1240, 450); pon(c, i.aR, 800, 1240, 400); firma(c, 500, 128, 92, CIRUELA);
  } },
  { id: 'osos', nombre: 'Taller de osos', fondo: '#c9aef2', foto: [34, 165, 932, 860], usa: ['oB', 'oS', 'rana', 'tronco'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); onda(c, 1130, 20, '#2c9a5b', 0.8); onda(c, 1265, 12, '#a3163f', 2.4);
    // El hueco parece pintado a brochazos
    const brocha = (g: number) => { c.lineCap = 'round'; for (let k = 0; k < 13; k++) { const y = 218 + k * 63, a = Math.sin(k * 2.7) * 24, b = Math.sin(k * 4.1 + 1) * 24; c.lineWidth = 78 + g * 2; c.beginPath(); c.moveTo(118 + a, y + 5); c.quadraticCurveTo(500, y - 9, 882 + b, y); c.stroke(); } };
    c.strokeStyle = '#ffffff'; brocha(17); hueco(c, () => brocha(0));
    ([[0, 70, 330, 150, '#0f8073', 0], [1, 935, 250, 135, '#d81b60', 0.2], [2, 60, 640, 170, '#ff8a1f', -0.2], [3, 938, 540, 150, '#5b2bb8', 0], [0, 940, 830, 130, '#1f6fe0', 1], [3, 60, 150, 110, '#d81b60', 0]] as const).forEach(([m, x, y, t, k, g]) => motivo(c, m, x, y, t, k, g));
    const k = 0.8, x = (p: number) => 470 + (p - 645) * k, y = (p: number) => 1300 + (p - 1587) * k, foto = (im: HTMLImageElement, a: number, b: number, w: number, h: number) => pon(c, im, x(a + w / 2), y(b + h), h * k);
    foto(i.tronco, 118, 1333, 1054, 254); foto(i.oB, 68, 803, 579, 714); foto(i.oS, 638, 958, 449, 524); foto(i.rana, 559, 1333, 198, 209);
    letra(c, TITULO, 520, 126, 80, CIRUELA);
  } },
  { id: 'guardian', nombre: 'El guardián', fondo: '#a3163f', foto: [330, 133, 614, 952], usa: ['g3', 'zB', 'oS', 'b2'], pintar(c, i) {
    c.fillStyle = this.fondo; c.fillRect(0, 0, 1000, ALTO_M); c.fillStyle = '#c4264b'; for (let k = 0; k < 16; k++) { c.save(); c.translate(640, 640); c.rotate((k / 16) * 6.283); c.beginPath(); c.moveTo(-80, 0); c.lineTo(0, -1100); c.lineTo(80, 0); c.fill(); c.restore(); }
    c.fillStyle = CIRUELA; c.fillRect(0, 0, 1000, 74); c.fillRect(0, 1259, 1000, 74); greca(c, 14, 10, 12, 1.86, '#ffcb45'); greca(c, 14, 1269, 12, 1.86, '#ffcb45');
    const arco = (g: number) => { c.beginPath(); c.moveTo(330 - g, 1085 + g); c.lineTo(330 - g, 440); c.arc(637, 440, 307 + g, Math.PI, 0); c.lineTo(944 + g, 1085 + g); c.closePath(); c.fill(); };
    c.fillStyle = '#ffcb45'; arco(26); c.fillStyle = CIRUELA; arco(14); hueco(c, () => arco(0));
    pon(c, i.g3, 205, 1262, 1080); pon(c, i.oS, 880, 1130, 250); for (const [x, y, h] of [[640, 158, 120], [545, 172, 90], [735, 172, 90]]) pon(c, i.b2, x, y, h);
    firma(c, 672, 1188, 60, '#ffcb45');
  } },
  { id: 'grupo', nombre: 'Foto de grupo', fondo: '#ffcb45', foto: [0, 0, 1000, 1200], usa: ['w3', 'w7', 'g3', 'aL', 'aR', 'zB', 'oS', 'zA', 'zF'], pintar(c, i) {
    const b = { borde: CREMA }; pon(c, i.w3, 150, 1215, 690, b); pon(c, i.w7, 868, 1215, 690, b);
    pon(c, i.zF, 105, 520, 400, { ...b, giro: 0.12 }); pon(c, i.zA, 900, 500, 380, { ...b, flip: true, giro: -0.06 });
    onda(c, 1165, 14, this.fondo, 1.4); pon(c, i.aL, 235, 1222, 270, b); pon(c, i.oS, 770, 1222, 290, b); pon(c, i.zB, 500, 1216, 235, b);
    firma(c, 500, 1276, 66, CIRUELA);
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
