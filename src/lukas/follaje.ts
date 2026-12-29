/** Hojas, flores, zarcillos y adornos pintados para los marcos. Cada pieza se dibuja una vez y se repite. */
type C = CanvasRenderingContext2D;
export const azar = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const VERDES = [['#0f5f3c', '#2f9d4e', '#8fd45a'], ['#0b4a3e', '#1c8a62', '#5fc98a'], ['#3f6b16', '#7fae2e', '#cfe36a'], ['#0a4d55', '#14808a', '#58c9c4']];
const NOCHE = [['#04242c', '#0a4650', '#17707a'], ['#062e2a', '#0d5546', '#1f8062']];
const cache = new Map<string, HTMLCanvasElement>();
function pieza(k: string, w: number, h: number, f: (c: C) => void) {
  let l = cache.get(k); if (l) return l; const s = 1.5, m = 16; l = document.createElement('canvas'); l.width = (w + m * 2) * s; l.height = (h + m * 2) * s;
  const t = document.createElement('canvas'); t.width = l.width; t.height = l.height; const a = t.getContext('2d')!; a.scale(s, s); a.translate(m, m); f(a);
  const c = l.getContext('2d')!; c.shadowColor = 'rgba(15,5,25,.5)'; c.shadowBlur = 11 * s; c.shadowOffsetY = 3 * s; c.drawImage(t, 0, 0); cache.set(k, l); return l;
}
export type Hoja = 'oval' | 'hiedra' | 'costilla' | 'helecho';
const M = 16;
/** El tallo de la hoja queda en (x, y) y la punta mira hacia el ángulo dado. */
export function hoja(c: C, x: number, y: number, largo: number, ang: number, tipo: Hoja = 'oval', tono = 0, noche = false) {
  const P = noche ? NOCHE[tono % 2] : VERDES[tono % 4], L = 200, A = tipo === 'oval' ? 104 : tipo === 'helecho' ? 130 : 190, q = A / 2;
  const s = pieza(`${tipo}${tono % 4}${noche}`, L, A, (g) => {
    const forma = new Path2D();
    if (tipo === 'oval') { forma.moveTo(0, q); forma.bezierCurveTo(40, -8, 130, -4, L, q); forma.bezierCurveTo(130, A + 4, 40, A + 8, 0, q); }
    else if (tipo === 'hiedra') { forma.moveTo(20, q); forma.bezierCurveTo(-22, q - 60, 30, -6, 62, 14); forma.bezierCurveTo(76, 2, 84, 0, 92, -2); forma.bezierCurveTo(96, 26, 120, 46, L, q); forma.bezierCurveTo(120, A - 46, 96, A - 26, 92, A + 2); forma.bezierCurveTo(84, A, 76, A - 2, 62, A - 14); forma.bezierCurveTo(30, A + 6, -22, q + 60, 20, q); }
    else if (tipo === 'costilla') { forma.moveTo(18, q); forma.bezierCurveTo(-30, q - 80, 60, -20, 100, 2); forma.bezierCurveTo(150, 18, 188, 60, L, q); forma.bezierCurveTo(188, A - 60, 150, A - 18, 100, A - 2); forma.bezierCurveTo(60, A + 20, -30, q + 80, 18, q); }
    if (tipo === 'helecho') {
      g.lineCap = 'round'; g.strokeStyle = P[0]; g.lineWidth = 5; g.beginPath(); g.moveTo(0, q); g.quadraticCurveTo(100, q - 10, L, q); g.stroke();
      for (let i = 0; i < 17; i++) for (const d of [-1, 1]) { const t = (i + 1) / 18, l = Math.sin(Math.min(1, t * 1.25 + 0.16) * 2.7) * 60 + 5; g.save(); g.translate(t * L, q - Math.sin(t * 3.14) * 5); g.rotate(d * (1.15 - t * 0.35)); const r = g.createLinearGradient(0, 0, l, 0); r.addColorStop(0, P[0]); r.addColorStop(1, d < 0 ? P[2] : P[1]); g.fillStyle = r; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.4, -9, l, 0); g.quadraticCurveTo(l * 0.4, 9, 0, 0); g.fill(); g.restore(); }
      return;
    }
    g.save(); g.clip(forma); // mitad con luz y mitad en sombra, como una hoja doblada
    const a = g.createLinearGradient(0, 0, L * 0.6, q); a.addColorStop(0, P[1]); a.addColorStop(0.55, P[2]); a.addColorStop(1, P[1]); g.fillStyle = a; g.fillRect(-30, -30, L + 60, q + 30);
    const b = g.createLinearGradient(0, q, L * 0.4, A); b.addColorStop(0, P[0]); b.addColorStop(1, P[1]); g.fillStyle = b; g.fillRect(-30, q, L + 60, q + 30);
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const u = 16 + i * 25; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(u, q); g.quadraticCurveTo(u + 26, q + d * q * 0.45, u + 52, q + d * q * 1.05); g.strokeStyle = d < 0 ? P[1] : P[0]; g.globalAlpha = 0.75; g.lineWidth = 3; g.stroke(); g.globalAlpha = 0.35; g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); } }
    g.globalAlpha = 1; g.strokeStyle = P[2]; g.lineWidth = 5; g.beginPath(); g.moveTo(0, q); g.lineTo(L, q); g.stroke(); g.restore();
    if (tipo === 'costilla') { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const u = 50 + i * 34; g.beginPath(); g.moveTo(u + 4, q + d * 26); g.quadraticCurveTo(u + 32, q + d * 48, u + 40, q + d * 112); g.lineTo(u + 57, q + d * 104); g.quadraticCurveTo(u + 38, q + d * 40, u + 4, q + d * 26); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  });
  const k = largo / L; c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k); c.drawImage(s, -M, -q - M, L + M * 2, A + M * 2); c.restore();
}
export type Flor = 'campana' | 'margarita' | 'dalia';
const FLORES: Record<string, [string, string, string]> = { rosa: ['#a80f52', '#f0427f', '#ffb3cf'], sol: ['#d9730d', '#ffb51f', '#ffe98a'], lila: ['#4c2299', '#8a55e0', '#d3b6ff'], coral: ['#b5261b', '#ff5a3c', '#ffc09a'], blanco: ['#c9a9c9', '#fff4f7', '#ffffff'], agua: ['#0b6f86', '#25b9c9', '#b2f2ee'] };
export type Color = keyof typeof FLORES;
export function flor(c: C, x: number, y: number, r: number, color: string, tipo: Flor = 'margarita', giro = 0) {
  const P = FLORES[color], R = 100;
  const s = pieza(`${tipo}${color}`, 200, 200, (g) => {
    g.translate(R, R); const capa = (n: number, l: number, w: number, d: number, punta: number) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * 6.2832 + d); const q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, P[0]); q.addColorStop(0.5, P[1]); q.addColorStop(1, P[2]); g.fillStyle = q; g.strokeStyle = P[0]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.3, -w, l * punta, -w * 1.05, l, 0); g.bezierCurveTo(l * punta, w * 1.05, l * 0.3, w, 0, 0); g.fill(); g.globalAlpha = 0.55; g.stroke(); g.beginPath(); g.moveTo(l * 0.15, 0); g.lineTo(l * 0.72, 0); g.stroke(); g.restore(); } };
    if (tipo === 'dalia') { capa(16, 97, 19, 0, 0.85); capa(14, 78, 18, 0.2, 0.85); capa(12, 58, 15, 0.05, 0.85); capa(9, 38, 12, 0.3, 0.85); } else if (tipo === 'campana') { capa(5, 97, 58, 0.3, 1.02); } else { capa(11, 97, 22, 0, 0.95); capa(11, 74, 17, 0.28, 0.95); }
    const n = tipo === 'campana' ? 20 : tipo === 'dalia' ? 10 : 24, b = g.createRadialGradient(-n * 0.3, -n * 0.3, 2, 0, 0, n); b.addColorStop(0, '#fff3a0'); b.addColorStop(0.6, color === 'sol' ? '#a34712' : '#ffb51f'); b.addColorStop(1, color === 'sol' ? '#5b2108' : '#b8590c'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, n, 0, 7); g.fill();
    if (tipo === 'campana') for (let i = 0; i < 5; i++) { const t = (i / 5) * 6.283 + 0.9; g.strokeStyle = '#fff3a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * 34, Math.sin(t) * 34); g.stroke(); g.fillStyle = '#ffcb45'; g.beginPath(); g.arc(Math.cos(t) * 36, Math.sin(t) * 36, 5, 0, 7); g.fill(); }
  });
  c.save(); c.translate(x, y); c.rotate(giro); const k = r / R; c.scale(k, k); c.drawImage(s, -R - M, -R - M, 200 + M * 2, 200 + M * 2); c.restore();
}
export function baya(c: C, x: number, y: number, r: number, color = '#ff3b2f') { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.22, color); g.addColorStop(1, '#4a0a18'); c.save(); c.shadowColor = 'rgba(15,5,25,.5)'; c.shadowBlur = 8; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
/** Zarcillo que se enrosca y se adelgaza. */
export function zarcillo(c: C, x: number, y: number, t: number, ang: number, lado = 1, color = '#8fbf3f') { c.save(); c.translate(x, y); c.rotate(ang); c.scale(1, lado); c.lineCap = 'round'; const N = 60; let a = [0, 0]; for (const [k, s] of [['#2b4a14', 1.5], [color, 1]] as const) { c.strokeStyle = k; a = [0, 0]; for (let i = 1; i <= N; i++) { const u = i / N, h = u < 0.45 ? u / 0.45 : 1, e = u < 0.45 ? 0 : (u - 0.45) / 0.55, r = 0.2 * t * (1 - e * 0.85), b = -1.57 + e * 9.4; const p = e === 0 ? [h * t * 0.72, Math.sin(h * 3.14) * -t * 0.1] : [t * 0.72 + Math.cos(b) * r, 0.2 * t + Math.sin(b) * r]; c.lineWidth = (7 - u * 4.6) * s * (t / 130); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(p[0], p[1]); c.stroke(); a = p; } } c.restore(); }
export function hongo(c: C, x: number, y: number, h: number, color = '#ff5a3c', giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(h / 100, h / 100); c.shadowColor = 'rgba(15,5,25,.45)'; c.shadowBlur = 10; let g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#fff6e2'); g.addColorStop(1, '#c9a27a'); c.fillStyle = g; c.beginPath(); c.moveTo(-9, -60); c.quadraticCurveTo(-8, -20, -15, 0); c.lineTo(15, 0); c.quadraticCurveTo(8, -20, 9, -60); c.fill(); g = c.createRadialGradient(-16, -84, 4, 0, -58, 58); g.addColorStop(0, '#ffe1c4'); g.addColorStop(0.3, color); g.addColorStop(1, '#6b1230'); c.fillStyle = g; c.beginPath(); c.moveTo(-48, -52); c.bezierCurveTo(-44, -112, 44, -112, 48, -52); c.quadraticCurveTo(0, -36, -48, -52); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff6e2'; for (const [a, b, r] of [[-22, -72, 7], [4, -84, 8], [24, -66, 6], [-2, -62, 4]]) { c.beginPath(); c.ellipse(a, b, r, r * 0.75, 0, 0, 7); c.fill(); } c.restore(); }
export function mariposa(c: C, x: number, y: number, t: number, a: string, b: string, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(t / 100, t / 100); c.shadowColor = 'rgba(15,5,25,.45)'; c.shadowBlur = 10; for (const d of [-1, 1]) { c.save(); c.scale(d, 1); for (const [p, k] of [['M2 4C30-6 62 14 48 42C36 58 8 40 2 4Z', b], ['M2 0C10-46 62-72 76-44C84-14 40 12 2 0Z', a]] as const) { const w = new Path2D(p), g = c.createRadialGradient(8, 0, 4, 8, 0, 78); g.addColorStop(0, '#fff1b0'); g.addColorStop(0.35, k); g.addColorStop(1, '#2a071d'); c.fillStyle = g; c.fill(w); } c.shadowBlur = 0; c.fillStyle = '#fff1d6'; for (const [u, v, r] of [[62, -42, 5], [70, -28, 3.5], [40, 38, 4]]) { c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); } c.restore(); } c.fillStyle = '#2a071d'; c.beginPath(); c.ellipse(0, 4, 5, 26, 0, 0, 7); c.fill(); c.strokeStyle = '#2a071d'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(-6, -42, -20, -46); c.moveTo(0, -18); c.quadraticCurveTo(6, -42, 20, -46); c.stroke(); c.restore(); }
/** Serpentina de papel que cae en rizos, con cara y revés. */
export function serpentina(c: C, x: number, y: number, largo: number, r: number, ancho: number, color: string, reves: string, deriva = 0, fase = 0) {
  const P = (t: number) => [x + Math.cos(t * 6.283 + fase) * r * (0.55 + 0.45 * Math.min(1, t)) + deriva * ((t * r * 1.15) / largo), y + t * r * 1.15 + Math.sin(t * 6.283 + fase) * r * 0.34], n = largo / (r * 1.15), N = Math.ceil(n * 44);
  c.save(); for (const frente of [false, true]) for (let i = 0; i < N; i++) { const t = (i / N) * n, s = Math.sin(t * 6.283 + fase); if (s > 0 !== frente) continue; const [a, b] = P(t), [d, e] = P(((i + 1.25) / N) * n), l = 0.72 + 0.34 * Math.abs(s); c.fillStyle = frente ? color : reves; if (frente) { c.shadowColor = 'rgba(15,5,25,.16)'; c.shadowBlur = 5; } else c.shadowBlur = 0; c.beginPath(); c.moveTo(a, b - ancho / 2); c.lineTo(d, e - ancho / 2); c.lineTo(d, e + ancho / 2); c.lineTo(a, b + ancho / 2); c.fill(); c.shadowBlur = 0; c.globalAlpha = Math.max(0, frente ? 1 - l : 0.42); c.fillStyle = '#2a071d'; c.fill(); c.globalAlpha = 1; } c.restore();
}
export function luz(c: C, x: number, y: number, r: number, color = '255,226,120') { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.14, `rgba(${color},.95)`); g.addColorStop(0.4, `rgba(${color},.3)`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
