/**
 * Ritmo original en 6/8, inspirado en el son sureño: bombo, guacharaca, platillos,
 * bajo, charango y quena. Se calcula muestra por muestra, sin archivos de audio.
 */
export const PULSO = 60 / 104;          // segundos por golpe (negra con puntillo)
export const GOLPES_INTRO = 6;          // redoble mientras el ave llega volando
export const INTRO = PULSO * GOLPES_INTRO;
const C8 = PULSO / 3, COMPASES = 16;

// Por compás: [corchea de inicio, duración en corcheas, nota MIDI]
const MELODIA: [number, number, number][][] = [
  [[0, 2, 76], [2, 1, 79], [3, 3, 81]], [[0, 1, 81], [1, 1, 79], [2, 1, 76], [3, 2, 79], [5, 1, 76]],
  [[0, 2, 79], [2, 1, 76], [3, 2, 72], [5, 1, 74]], [[0, 5, 76]],
  [[0, 2, 74], [2, 1, 76], [3, 2, 79], [5, 1, 76]], [[0, 1, 74], [1, 1, 72], [2, 1, 74], [3, 3, 71]],
  [[0, 2, 72], [2, 1, 74], [3, 2, 72], [5, 1, 67]], [[0, 5, 69]],
  [[0, 2, 81], [2, 1, 81], [3, 3, 84]], [[0, 1, 84], [1, 1, 81], [2, 1, 79], [3, 2, 81], [5, 1, 79]],
  [[0, 2, 79], [2, 1, 79], [3, 2, 76], [5, 1, 79]], [[0, 5, 76]],
  [[0, 2, 76], [2, 1, 74], [3, 2, 71], [5, 1, 74]], [[0, 1, 76], [1, 1, 74], [2, 1, 71], [3, 3, 68]],
  [[0, 2, 69], [2, 1, 72], [3, 2, 76], [5, 1, 72]], [[0, 5, 69]],
];
const LAm = [57, 60, 64, 69], DO = [55, 60, 64, 67], SOL = [55, 59, 62, 67], FA = [53, 60, 65, 69], MI = [56, 59, 64, 68];
const ACORDES = [LAm, LAm, DO, DO, SOL, SOL, LAm, LAm, FA, FA, DO, DO, MI, MI, LAm, LAm];
const BAJOS = [45, 45, 48, 48, 43, 43, 45, 45, 41, 41, 48, 48, 40, 40, 45, 45];

export function componer(hz: number) {
  let semilla = 7;
  const ruido = () => ((semilla = (semilla * 16807) % 2147483647) / 1073741823.5) - 1;
  const hercios = (m: number) => 440 * 2 ** ((m - 69) / 12);
  /** Suma en un búfer circular: las colas del final caen al principio y el bucle no se nota. */
  const poner = (b: Float32Array, seg: number, dur: number, f: (t: number, i: number) => number) => {
    const a = Math.round(seg * hz), n = Math.floor(dur * hz), L = b.length;
    for (let i = 0; i < n; i++) b[(((a + i) % L) + L) % L] += f(i / hz, i);
  };
  const bombo = (b: Float32Array, s: number, v: number) => {
    let fase = 0;
    poner(b, s, 0.55, (t) => { fase += (6.2832 * (58 + 95 * Math.exp(-t * 34))) / hz; return v * (Math.sin(fase) * Math.exp(-t * 7.5) + ruido() * 0.28 * Math.exp(-t * 95)); });
  };
  const aro = (b: Float32Array, s: number, v: number) => poner(b, s, 0.07, (t) => v * Math.exp(-t * 75) * (Math.sin(t * 6.2832 * 820) * 0.6 + Math.sin(t * 6.2832 * 1370) * 0.4 + ruido() * 0.25));
  const raspa = (b: Float32Array, s: number, d: number, v: number) => {
    let x1 = 0, y = 0;
    poner(b, s, d, (t) => { const x = ruido(); y = 0.55 * (y + x - x1); x1 = x; return v * y * (0.45 + 0.55 * Math.abs(Math.sin(t * 6.2832 * 44))) * Math.min(1, t * 200) * Math.min(1, (d - t) * 60); });
  };
  const platillo = (b: Float32Array, s: number, d: number, v: number) => {
    let x1 = 0, y = 0;
    poner(b, s, d, (t) => { const x = ruido(); y = 0.35 * (y + x - x1); x1 = x; return v * Math.exp((-t * 4.5) / d) * Math.min(1, (d - t) * 40) * (y + 0.12 * Math.sin(t * 6.2832 * 5270) + 0.12 * Math.sin(t * 6.2832 * 7310)); });
  };
  /** Cuerda pulsada (Karplus-Strong). */
  const cuerda = (b: Float32Array, s: number, m: number, d: number, v: number, brillo: number) => {
    const P = hz / hercios(m) - 0.5, n = Math.ceil(P) + 2, c = new Float32Array(n);
    let w = 0, ant = 0;
    for (let i = 0; i < n; i++) c[i] = ruido();
    poner(b, s, d, (t) => {
      const r = (w - P + n * 2) % n, r0 = Math.floor(r), k = r - r0, x = c[r0 % n] * (1 - k) + c[(r0 + 1) % n] * k;
      const y = 0.9965 * (x * brillo + ant * (1 - brillo)); ant = x; c[w] = y; w = (w + 1) % n;
      return v * y * Math.min(1, (d - t) * 50);
    });
  };
  const quena = (b: Float32Array, s: number, d: number, m: number, v: number) => {
    let fase = 0, soplo = 0;
    const f0 = hercios(m);
    poner(b, s, d + 0.06, (t) => {
      const env = Math.min(1, t / 0.035) * Math.min(1, Math.max(0, (d + 0.06 - t) / 0.07));
      const vib = Math.min(1, Math.max(0, (t - 0.16) * 4));
      fase += (6.2832 * f0 * (1 - 0.03 * Math.exp(-t * 45)) * (1 + 0.007 * vib * Math.sin(t * 34))) / hz;
      soplo += 0.25 * (ruido() - soplo);
      return v * env * (1 + 0.14 * vib * Math.sin(t * 34)) * (Math.sin(fase) + 0.3 * Math.sin(2 * fase) + 0.16 * Math.sin(3 * fase) + 0.05 * Math.sin(4 * fase) + soplo * (0.12 + 0.6 * Math.exp(-t * 40)));
    });
  };
  /** Eco de plaza: cuatro peines circulares y suma al original. */
  const eco = (seco: Float32Array, envio: Float32Array) => {
    const L = seco.length, total = seco.slice();
    for (const [ms, g] of [[29.7, 0.74], [37.1, 0.72], [41.1, 0.7], [47.3, 0.68]]) {
      const D = Math.round((ms / 1000) * hz), y = new Float32Array(L); let lp = 0;
      for (let k = 0; k < 2; k++) for (let i = 0; i < L; i++) { lp += 0.45 * (y[(i - D + L) % L] - lp); y[i] = envio[i] + g * lp; }
      for (let i = 0; i < L; i++) total[i] += y[i] * 0.09;
    }
    return total;
  };
  const cerrar = (b: Float32Array, ref?: number) => {
    let p = ref ?? 0; if (!ref) for (const x of b) p = Math.max(p, Math.abs(x));
    for (let i = 0; i < b.length; i++) b[i] = Math.tanh((b[i] / p) * 1.9) * 0.88;
    return p;
  };

  // --- Bucle ---
  const L = Math.round(COMPASES * 6 * C8 * hz), seco = new Float32Array(L), envio = new Float32Array(L);
  for (let c = 0; c < COMPASES; c++) {
    const t = (e: number) => (c * 6 + e) * C8, remate = c % 8 === 7;
    bombo(seco, t(0), 1); bombo(seco, t(3), 0.72); bombo(seco, t(5), 0.42);
    if (remate) for (const e of [2, 4, 4.5, 5.5]) bombo(seco, t(e), 0.6);
    for (const e of [1, 2, 4]) aro(seco, t(e), 0.3);
    for (let e = 0; e < 6; e++) raspa(seco, t(e), C8 * (e % 3 ? 0.38 : 0.8), e % 3 ? 0.13 : 0.2);
    platillo(seco, t(3), 0.16, 0.2); if (c % 8 === 0) platillo(seco, t(0), 1.5, 0.34);
    for (const [e, k] of [[0, 0], [2, 7], [3, 0], [5, 7]]) cuerda(seco, t(e), BAJOS[c] + k, C8 * 1.8, 0.75, 0.5);
    for (const [e, v] of [[0, 0.3], [1, 0.16], [2, 0.26], [3, 0.3], [4, 0.16], [5, 0.26]]) {
      const notas = e % 2 ? [...ACORDES[c]].reverse() : ACORDES[c];
      notas.forEach((n, i) => { cuerda(seco, t(e) + i * 0.007, n + 12, C8 * 1.7, v, 0.62); cuerda(envio, t(e) + i * 0.007, n + 12, C8, v * 0.4, 0.62); });
    }
    for (const [e, d, m] of MELODIA[c]) {
      quena(seco, t(e), d * C8 * 0.93, m, 0.36); quena(envio, t(e), d * C8 * 0.93, m, 0.36);
      if (c >= 8) quena(seco, t(e) + 0.012, d * C8 * 0.93, m - 12, 0.17);   // segunda quena
    }
  }
  const bucle = eco(seco, envio), pico = cerrar(bucle);

  // --- Redoble de entrada, creciendo hasta el aterrizaje ---
  const intro = new Float32Array(Math.round(INTRO * hz)), pasos = GOLPES_INTRO * 6;
  for (let i = 0; i < pasos; i++) {
    const f = i / pasos, s = f * INTRO;
    if (f < 0.5 ? i % 3 === 0 : true) bombo(intro, Math.min(s, INTRO - 0.56), 0.25 + f * 0.6);
    if (s < INTRO - 0.1) raspa(intro, s, C8 * 0.3, 0.05 + f * 0.2);
  }
  [[0, 69], [2, 72], [4, 74], [5, 76]].forEach(([g, m], i) => quena(intro, g * PULSO, (i < 2 ? 1.9 : 0.9) * PULSO, m, 0.3));
  for (let i = 0; i < intro.length; i++) intro[i] *= Math.min(1, (intro.length - i) / (hz * 0.004));
  cerrar(intro, pico);

  // --- Golpe para el aterrizaje y para cuando se toca el ave ---
  const golpe = new Float32Array(Math.round(2.4 * hz));
  bombo(golpe, 0, 1.3); platillo(golpe, 0, 2.3, 0.75);
  [69, 72, 76, 81, 84, 88].forEach((m, i) => cuerda(golpe, 0.03 + i * 0.045, m, 1.2, 0.5, 0.65));
  cerrar(golpe, pico);
  return { bucle, intro, golpe };
}
