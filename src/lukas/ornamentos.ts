/** Ornamentos en vector: volutas, enredaderas, cenefas, órbitas y el Sol de los Pastos. Sirven igual en la página (SVG) y en los marcos (canvas). */
type M = [number, number, number, number, number, number];
/** Un trazo o mancha de un color. w: grosor si es línea; sin w va relleno. m: dónde va. */
export interface Forma { d: string; c: string; w?: number; m?: M }
type P = [number, number];
const PI = Math.PI, n1 = (x: number) => Math.round(x * 10) / 10;
const por = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
/** Coloca un ornamento: posición, giro, tamaño y, si se quiere, en espejo. */
export function mover(f: Forma[], x: number, y: number, giro = 0, s = 1, espejo = false): Forma[] { const c = Math.cos(giro) * s, z = Math.sin(giro) * s, e = espejo ? -1 : 1, m: M = [c * e, z * e, -z, c, x, y]; return f.map((q) => ({ ...q, m: q.m ? por(m, q.m) : m })); }
export const aSvg = (f: Forma[]) => f.map((q) => `<path d="${q.d}"${q.m ? ` transform="matrix(${q.m.map((v) => Math.round(v * 1000) / 1000).join(' ')})"` : ''} ${q.w ? `fill="none" stroke="${q.c}" stroke-width="${q.w}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${q.c}"`}/>`).join('');
export function aLienzo(c: CanvasRenderingContext2D, f: Forma[]) { for (const q of f) { c.save(); if (q.m) c.transform(...q.m); const p = new Path2D(q.d); if (q.w) { c.lineWidth = q.w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = q.c; c.stroke(p); } else { c.fillStyle = q.c; c.fill(p); } c.restore(); } }

const circulo = (x: number, y: number, r: number) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`;
const poli = (p: P[], cierra = true) => 'M' + p.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L') + (cierra ? 'Z' : '');
/** Línea que engorda y adelgaza, como hecha con plumilla. */
function plumilla(p: P[], ancho: (u: number) => number) {
  const a: P[] = [], b: P[] = []; p.forEach(([x, y], i) => { const [q, r] = p[Math.max(0, i - 1)], [s, t] = p[Math.min(p.length - 1, i + 1)], h = Math.hypot(s - q, t - r) || 1, w = ancho(i / (p.length - 1)); a.push([x - ((t - r) / h) * w, y + ((s - q) / h) * w]); b.push([x + ((t - r) / h) * w, y - ((s - q) / h) * w]); });
  return poli([...a, ...b.reverse()]);
}
/** Camino que avanza L doblando según k(u), en radianes por todo el largo. */
function andar(x: number, y: number, a: number, L: number, k: (u: number) => number, N = 40) { const p: P[] = [[x, y]], g = [a]; for (let i = 0; i < N; i++) { a += k((i + 0.5) / N) / N; x += (Math.cos(a) * L) / N; y += (Math.sin(a) * L) / N; p.push([x, y]); g.push(a); } return { p, g }; }
export function hojita(l: number, c: string, nervio: string, gordura = 0.3): Forma[] {
  const w = l * gordura; return [{ d: `M0 0C${n1(l * 0.12)} ${n1(-w * 1.1)} ${n1(l * 0.58)} ${n1(-w * 1.35)} ${n1(l)} ${n1(-w * 0.25)}C${n1(l * 0.78)} ${n1(w * 0.75)} ${n1(l * 0.3)} ${n1(w * 0.95)} 0 0Z`, c }, { d: `M${n1(l * 0.04)} 0Q${n1(l * 0.4)} ${n1(-w * 0.3)} ${n1(l * 0.76)} ${n1(-w * 0.28)}Q${n1(l * 0.4)} ${n1(w * 0.02)} ${n1(l * 0.04)} 0Z`, c: nervio }];
}
/** Voluta suelta: rabo fino, panza y bolita al final. */
export function voluta(L: number, lado: number, c: string, w = 5, vueltas = 6.9, bola?: string): Forma[] {
  const { p } = andar(0, 0, 0, L, (u) => lado * vueltas * (0.16 + 3.36 * u ** 3), 56), [x, y] = p[p.length - 1]; return [{ d: plumilla(p, (u) => w * (0.12 + 0.88 * Math.sin(Math.min(1, u * 1.5) * PI * 0.5)) * (1 - 0.35 * u)), c }, { d: circulo(x, y, w * 1.75), c: bola ?? c }];
}
type Brote = ['rizo' | 'hoja' | 'bola', number, number, number, number?];
export interface Tintas { tallo: string; rizo: string; hojas: string[]; nervio: string; bola: string[] }
/** Rama que serpentea y va soltando brotes: [qué, dónde de 0 a 1, lado, tamaño, abertura]. */
export function rama(L: number, k: (u: number) => number, w: number, brotes: Brote[], t: Tintas, fin: 'rizo' | 'hojas' | 'punta' = 'rizo'): Forma[] {
  const N = 90, { p, g } = andar(0, 0, 0, L, k, N), atras: Forma[] = [], frente: Forma[] = []; let h = 0, b = 0;
  for (const [q, u, lado, tam, ab] of brotes) {
    const i = Math.round(u * N), [x, y] = p[i];
    if (q === 'rizo') atras.push(...mover(voluta(tam, lado, t.rizo, w * 0.8, 6.6, t.bola[b++ % t.bola.length]), x, y, g[i] + lado * (ab ?? 0.12)));
    else if (q === 'hoja') atras.push(...mover(hojita(tam, t.hojas[h++ % t.hojas.length], t.nervio), x, y, g[i] + lado * (ab ?? 0.6)));
    else frente.push({ d: circulo(x - Math.sin(g[i]) * lado * (ab ?? w * 3.4), y + Math.cos(g[i]) * lado * (ab ?? w * 3.4), tam), c: t.bola[b++ % t.bola.length] });
  }
  const [x, y] = p[N], a = g[N]; if (fin === 'hojas') for (const [d, s] of [[-0.75, 0.75], [0.75, 0.75], [-0.36, 0.95], [0.36, 0.95], [0, 1.1]]) atras.push(...mover(hojita(L * 0.17 * s, t.hojas[h++ % t.hojas.length], t.nervio), x, y, a + d));
  if (fin === 'rizo') frente.push({ d: circulo(x, y, w * 1.7), c: t.bola[b % t.bola.length] });
  return [...atras, { d: plumilla(p, (u) => w * (fin === 'rizo' ? 0.25 + 0.75 * Math.sin(Math.min(1, u * 1.8) * PI * 0.5) : 1 - 0.7 * u)), c: t.tallo }, ...frente];
}
/** Enredadera de esquina: arranca hacia la derecha y se enrosca. Mide unos 420 x 200. */
export const volutaGrande = (t: Tintas) => rama(620, (u) => -1.5 + 2.6 * u + 44 * u ** 7, 8, [['rizo', 0.1, -1, 170], ['rizo', 0.2, 1, 190], ['rizo', 0.34, -1, 250, 0.2], ['rizo', 0.36, -1, 150, 0.5], ['rizo', 0.55, 1, 170], ['rizo', 0.62, -1, 190], ['hoja', 0.28, 1, 62, 0.8], ['hoja', 0.47, -1, 66, 0.7], ['hoja', 0.5, 1, 58, 0.7], ['hoja', 0.72, 1, 60, 0.8], ['hoja', 0.76, -1, 54, 0.7], ['bola', 0.42, 1, 8, 26], ['bola', 0.66, 1, 7, 24]], t);
/** Media guirnalda con ramo en la punta; dos en espejo hacen una completa. Mide unos 520 de largo. */
export const guirnalda = (t: Tintas) => rama(560, (u) => 1.5 * Math.cos(u * PI * 2.1) * 1.9, 6.5, [['rizo', 0.02, 1, 130, 0.9], ['rizo', 0.44, -1, 180, 0.1], ['rizo', 0.7, 1, 150, 0.15], ['hoja', 0.16, -1, 84, 0.5], ['hoja', 0.3, -1, 78, 0.5], ['hoja', 0.36, 1, 66, 0.6], ['hoja', 0.6, 1, 74, 0.55], ['hoja', 0.86, -1, 62, 0.8], ['hoja', 0.84, 1, 58, 0.8], ['bola', 0.22, 1, 12, 26], ['bola', 0.52, 1, 10, 26], ['bola', 0.8, -1, 8, 24]], t, 'hojas');
/** Flor de perfil, de pétalos encajados. Mira hacia arriba y mide unos 200. */
export function florPerfil(a: string, b: string, c: string, d: string): Forma[] {
  const o: Forma[] = [], petalo = (l: number, w: number) => `M0 0C${n1(-w)} ${n1(-l * 0.35)} ${n1(-w * 0.9)} ${n1(-l * 0.72)} 0 ${n1(-l)}C${n1(w * 0.9)} ${n1(-l * 0.72)} ${n1(w)} ${n1(-l * 0.35)} 0 0Z`;
  for (const g of [-1.25, 1.25, -0.66, 0.66, 0]) { const s = 1 - Math.abs(g) * 0.12; for (const [l, w, k] of [[190, 58, a], [150, 40, b], [96, 22, c]] as const) o.push(...mover([{ d: petalo(l * s, w * s), c: k }], 0, 0, g)); }
  for (const g of [-0.4, -0.13, 0.13, 0.4]) o.push({ d: `M0 0Q${n1(Math.sin(g) * 40)} -40 ${n1(Math.sin(g) * 96)} ${n1(-Math.cos(g) * 96)}`, c: d, w: 4 }, { d: circulo(Math.sin(g) * 98, -Math.cos(g) * 98, 7), c: d });
  return o;
}
/** Espiral de línea gruesa. */
const espiral = (x: number, y: number, r: number, vueltas: number, w: number, a0 = 0, s = 1) => plumilla(Array.from({ length: 48 }, (_, i): P => { const u = i / 47, a = a0 + s * u * vueltas * 2 * PI, q = r * (1 - u * 0.94); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), (u) => w * (0.5 - 0.22 * u));

/** Cenefa precolombina: triángulos encajados, espirales y dientes. Se repite cada 120 y mide 60 de alto. */
export const CENEFA = { ancho: 120, alto: 60 };
export function cenefa(k: { fondo: string; a: string; b: string; c: string; d: string }): Forma[] {
  const o: Forma[] = [{ d: 'M-1 0H121V60H-1Z', c: k.fondo }]; let up = '', dn = '';
  for (let x = 0; x < 120; x += 12) { up += `M${x} 0H${x + 12}L${x + 6} 7Z`; dn += `M${x} 60H${x + 12}L${x + 6} 53Z`; } o.push({ d: up + dn, c: k.a }, { d: 'M-1 10H121M-1 50H121', c: k.b, w: 1.8 });
  o.push({ d: 'M2 47L32 13L62 47Z', c: k.a }, { d: 'M12 47L32 24L52 47Z', c: k.fondo }, { d: 'M18 47L32 31L46 47Z', c: k.c }, { d: 'M26 47L32 40L38 47Z', c: k.fondo });
  o.push({ d: 'M37 13H56L47 24Z', c: k.d }, { d: 'M8 13H27L18 24Z', c: k.d });
  o.push({ d: espiral(91, 31, 17, 2, 7.4, 2.4), c: k.b }, { d: 'M66 13H80L66 29Z', c: k.c }, { d: 'M118 47H104L118 31Z', c: k.c }, { d: circulo(113, 18, 3.6), c: k.d }, { d: circulo(70, 42, 3.6), c: k.d });
  return o;
}
/** Arcos con nudos, como órbitas. Radio de r0 a r1. */
export function orbitas(semilla: number, r0: number, r1: number, pasos: number, colores: string[], w = 2, a0 = 0, a1 = 2 * PI): Forma[] {
  let s = semilla; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, o: Forma[] = [], dr = (r1 - r0) / pasos, en = (r: number, a: number) => `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`;
  for (let i = 0; i <= pasos; i++) for (let a = a0 + z() * 0.5; a < a1 - 0.15;) {
    const r = r0 + i * dr, l = Math.min(0.25 + z() * 1.15, a1 - a), c = colores[Math.floor(z() * colores.length)], sube = i < pasos && z() < 0.55, q = z(); let d = `M${en(r, a)}A${n1(r)} ${n1(r)} 0 0 1 ${en(r, a + l)}`;
    if (sube) { d += `L${en(r + dr, a + l)}`; if (z() < 0.7) d += `A${n1(r + dr)} ${n1(r + dr)} 0 0 1 ${en(r + dr, a + l + 0.12 + z() * 0.2)}`; } o.push({ d, c, w });
    const X = Math.cos(a) * r, Y = Math.sin(a) * r; if (q < 0.4) o.push({ d: circulo(X, Y, w * 2), c }); else if (q < 0.68) o.push({ d: circulo(X, Y, w * 4.2), c, w }, { d: circulo(X, Y, w * 1.7), c: colores[Math.floor(z() * colores.length)] }); a += l + 0.12 + z() * 0.45;
  }
  return o;
}
/** Aro de dientes, para rodear soles y huecos. */
export const corona = (r: number, alto: number, n: number, c: string): Forma[] => [{ d: Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, h = PI / n; return poli([[Math.cos(a - h) * r, Math.sin(a - h) * r], [Math.cos(a) * (r + alto), Math.sin(a) * (r + alto)], [Math.cos(a + h) * r, Math.sin(a + h) * r]]); }).join(''), c }];
export const disco = (r: number, c: string, w?: number): Forma => ({ d: circulo(0, 0, r), c, w });
/** Sol de los Pastos: ocho puntas sobre un cuadrado con espiral, dibujo propio sobre el símbolo ancestral de Nariño. Radio 100. */
export function solPastos(k: { punta: string; borde: string; a: string; b: string; c: string; centro: string }, aro = true): Forma[] {
  const o: Forma[] = [], S = 23, L = 100;
  if (aro) { o.push({ d: circulo(0, 0, 80), c: k.borde }, { d: circulo(0, 0, 76), c: k.a }, { d: circulo(0, 0, 62), c: k.borde }, { d: circulo(0, 0, 59), c: k.c }); for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI, h = PI / 48; o.push({ d: poli([[Math.cos(a - h) * 63, Math.sin(a - h) * 63], [Math.cos(a) * 74, Math.sin(a) * 74], [Math.cos(a + h) * 63, Math.sin(a + h) * 63]]), c: k.b }); } }
  for (let q = 0; q < 4; q++) {
    const g = (q * PI) / 2, f: Forma[] = [];
    // Pliegues de la esquina, uno dentro de otro
    ([[1, k.borde], [0.93, k.b], [0.74, k.borde], [0.68, k.punta], [0.5, k.borde], [0.44, k.a]] as const).forEach(([e, c]) => f.push({ d: poli([[-S, -S - (L - S) * e], [-S - 9 * e, -S - 9 * e], [-S - (L - S) * e, -S], [-S, -S]]), c }));
    for (const e of [-1, 1]) {
      f.push({ d: poli([[e * S, -L], [e * (S + 1.4), -S], [e * 2.4, -S]]), c: k.borde }, { d: poli([[e * (S - 1.2), -L + 13], [e * (S - 1.2), -S], [e * 5.6, -S]]), c: k.punta });
      let zz = ''; for (let i = 0; i < 4; i++) { const y = -S - 17 - i * 9, w = Math.max(0, ((L + y - 17) / (L - S - 13)) * 14.5); zz += `M${n1(e * (S - 2.2))} ${n1(y)}L${n1(e * (S - 2.2 - w))} ${n1(y - 4)}L${n1(e * (S - 2.2))} ${n1(y - 8)}Z`; } f.push({ d: zz, c: k.a });
      f.push({ d: circulo(e * 15, -S - 8, 5.4), c: k.borde }, { d: circulo(e * 15, -S - 8, 3.9), c: k.b }, { d: circulo(e * 15, -S - 8, 1.7), c: k.borde });
    }
    // Uves entre las dos puntas de cada lado
    ([[-52, k.a], [-41, k.punta], [-32, k.b]] as const).forEach(([y, c], i) => f.push({ d: poli([[-6 + i * 1.2, y - 12 + i * 3], [0, -S - 2], [6 - i * 1.2, y - 12 + i * 3], [0, y + 4]]), c }));
    o.push(...mover(f, 0, 0, g));
  }
  o.push({ d: `M${-S - 1.4} ${-S - 1.4}H${S + 1.4}V${S + 1.4}H${-S - 1.4}Z`, c: k.borde }, { d: `M${-S + 1.4} ${-S + 1.4}H${S - 1.4}V${S - 1.4}H${-S + 1.4}Z`, c: k.centro }, { d: circulo(0, 0, 18.4), c: k.borde }, { d: espiral(0, 0, 14.6, 2.6, 5, -1.2), c: k.punta });
  for (const x of [-1, 1]) for (const y of [-1, 1]) o.push({ d: poli([[x * 19.6, y * 19.6], [x * 19.6, y * 11], [x * 11, y * 19.6]]), c: k.b });
  return o;
}
