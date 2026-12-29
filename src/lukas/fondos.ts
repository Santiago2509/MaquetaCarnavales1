import { aSvg, cenefa, corona, disco, florPerfil, guirnalda, mover, orbitas, solPastos, volutaGrande, type Forma, type Tintas } from './ornamentos';

/** Decorado de papel cortado: colinas, hojas y la greca de la falda del guardián. */
const hoja = 'M0 0C40-60 130-90 260-60C200 10 110 50 0 0Z';
type Mata = { x: string; y: string; t: number; g: number; c: string; n?: number };
const mata = ({ x, y, t, g, c, n = 5 }: Mata) =>
  `<svg style="left:${x};top:${y};width:${t}px;height:${t}px;overflow:visible" viewBox="-260 -260 520 520"><g transform="rotate(${g})" fill="${c}">${Array.from({ length: n }, (_, i) => `<path transform="rotate(${(i - (n - 1) / 2) * 34}) scale(${1 - Math.abs(i - (n - 1) / 2) * 0.12})" d="${hoja}"/>`).join('')}</g></svg>`;
const GRECA = 'M0 22H40V4H12V14H28';
const greca = (c: string, id: string) => `<svg class="greca"><defs><pattern id="${id}" width="44" height="26" patternUnits="userSpaceOnUse"><path d="${GRECA}" fill="none" stroke="${c}" stroke-width="4"/></pattern></defs><rect width="100%" height="26" fill="url(#${id})"/></svg>`;
type Banda = Parameters<typeof cenefa>[0];
const franja = (k: Banda, id: string, estilo = '') => `<svg class="franja" style="${estilo}"><defs><pattern id="${id}" width="84" height="42" patternUnits="userSpaceOnUse"><g transform="scale(.7)">${aSvg(cenefa(k))}</g></pattern></defs><rect width="100%" height="42" fill="url(#${id})"/></svg>`;
/** Ornamento suelto. t: tamaño en CSS; el centro del dibujo queda en (x, y). */
const orna = (x: string, y: string, t: string, lado: number, f: Forma[], clase = '') => `<svg class="orna ${clase}" style="left:${x};top:${y};width:${t};height:${t}" viewBox="${-lado} ${-lado} ${2 * lado} ${2 * lado}">${aSvg(f)}</svg>`;
const ONDAS = ['M0 60C160 0 300 100 520 50S860 10 1000 60V100H0Z', 'M0 30C200 90 330 10 560 40S840 90 1000 30V100H0Z', 'M0 70C120 20 340 30 480 60S800 90 1000 20V100H0Z', 'M0 40C240 10 380 90 600 60S880 0 1000 50V100H0Z', 'M0 60C180 10 320 80 540 50S840 20 1000 70V100H0Z', 'M0 45C200 95 340 15 560 45S860 85 1000 35V100H0Z'];

/** Colores del sol en el telón y en la sección del guardián. */
export const SOL_GUARDIAN = { punta: '#ffcb45', borde: '#43102f', a: '#d81f4c', b: '#25b9c9', c: '#f58a4b', centro: '#fff1d6' };
const ESQUINA = (t: Tintas) => mover(volutaGrande(t), -210, 60), RAMO = (t: Tintas, a: string, b: string, c: string) => [...guirnalda(t), ...mover(guirnalda(t), 0, 0, 0, 1, true), ...mover(florPerfil(a, b, c, '#ffcb45'), 0, 6, 0, 0.95)];

export function montarFondos(caja: HTMLElement) {
  const rosa: Tintas = { tallo: '#0f8073', rizo: '#c22a6b', hojas: ['#157a6d', '#2f9d4e', '#0f5560'], nervio: '#f4b3cd', bola: ['#ffcb45', '#f0427f', '#f58a4b'] };
  const noche: Tintas = { tallo: '#25b9c9', rizo: '#f58a4b', hojas: ['#1f9c92', '#2fbf8f', '#25b9c9'], nervio: '#0a424d', bola: ['#ffcb45', '#f0427f', '#ffe9a8'] };
  const lila: Tintas = { tallo: '#5b2bb8', rizo: '#d81b60', hojas: ['#157a6d', '#2c9a5b', '#5b2bb8'], nervio: '#e5d6ff', bola: ['#ffcb45', '#f0427f', '#ff7a2f'] };
  const fuego: Tintas = { tallo: '#ffcb45', rizo: '#f58a4b', hojas: ['#25b9c9', '#2f9d8f', '#ffcb45'], nervio: '#43102f', bola: ['#fff1d6', '#f0427f', '#25b9c9'] };
  const trigo: Tintas = { tallo: '#157a6d', rizo: '#c4264b', hojas: ['#157a6d', '#2f9d4e', '#0f8073'], nervio: '#ffe08a', bola: ['#c4264b', '#f0427f', '#5b2bb8'] };
  const S: { id: string; c: string; banda?: Banda; g?: string; h: string }[] = [
    { id: 'portada', c: '#f4b3cd', h: orna('var(--sol-x,50%)', '58%', 'min(190vw,1240px)', 120, orbitas(41, 74, 116, 5, ['#ec9abf', '#ec9abf', '#e88db6'], 1.1), 'gira')
      + '<svg class="nucleo" style="left:var(--sol-x,50%);top:58%;width:min(150vw,1100px);height:min(150vw,1100px);translate:-50% -50%" viewBox="-100 -100 200 200"><g fill="#ffcb45">' + Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-9 0L0-98L9 0Z"/>`).join('') + '</g>' + aSvg([disco(59, '#43102f'), disco(58, '#ffcb45'), ...corona(50.5, 6, 48, '#d81f4c'), disco(50.5, '#43102f'), disco(49.4, '#25b9c9'), disco(47.6, '#43102f'), disco(46.6, '#f58a4b')]) + '</svg>'
      + orna('4%', '88%', '330px', 200, mover(florPerfil('#c22a6b', '#f0427f', '#43102f', '#ffcb45'), 0, 60, 0.25, 0.95)) + orna('97%', '87%', '330px', 200, mover(florPerfil('#c22a6b', '#f0427f', '#43102f', '#ffcb45'), 0, 60, -0.3, 0.95))
      + orna('18%', '91%', '420px', 300, ESQUINA(rosa)) + orna('82%', '91%', '420px', 300, mover(ESQUINA(rosa), 0, 0, 0, 1, true)) },
    { id: 'zariguenas', c: '#0f5560', banda: { fondo: '#0a3a44', a: '#f58a4b', b: '#25b9c9', c: '#f0427f', d: '#ffcb45' }, h: mata({ x: '-150px', y: '58%', t: 420, g: -30, c: '#0a424d' })
      + orna('var(--luna-x)', 'var(--luna-y)', 'min(98vw,410px)', 100, [...orbitas(9, 24, 96, 8, ['#25b9c9', '#1f8f9c', '#1f8f9c', '#ffcb45', '#f58a4b', '#f4b3cd'], 0.9)], 'gira') + orna('var(--luna-x)', 'var(--luna-y)', '116px', 40, [disco(33, '#ffcb45'), ...corona(29, 9, 24, '#ffcb45'), disco(29, '#0f5560'), disco(26, '#ffe9a8'), { d: 'M-9-12a5 5 0 1 0 .1 0ZM8 2a7 7 0 1 0 .1 0ZM-8 10a3 3 0 1 0 .1 0Z', c: '#f3d488' }], 'nucleo')
      + orna('79%', '84%', '560px', 560, RAMO(noche, '#f0427f', '#ffb3c6', '#a3163f'), 'ancha') + orna('30%', '20%', '300px', 300, mover(ESQUINA(noche), 0, 0, 0.5, 1), 'ancha') },
    { id: 'armadillos', c: '#f59a32', banda: { fondo: '#43102f', a: '#ffcb45', b: '#fff1d6', c: '#25b9c9', d: '#f0427f' }, h: orna('var(--astro-x)', 'var(--astro-y)', 'var(--astro)', 124, orbitas(23, 88, 120, 4, ['#e0701c', '#d8611a', '#ffcb45'], 1.6), 'gira')
      + orna('var(--astro-x)', 'var(--astro-y)', 'calc(var(--astro)*.8)', 102, solPastos({ punta: '#ffcb45', borde: '#43102f', a: '#d81f4c', b: '#157a6d', c: '#ffe08a', centro: '#fff1d6' }), 'nucleo')
      + '<svg style="left:0;top:70%;width:100%;height:30%" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 50C200-10 360 60 560 30S860 0 1000 40V300H0Z" fill="#a8412a"/><path d="M0 150C260 100 420 170 640 130S900 130 1000 150V300H0Z" fill="#8a2f28"/></svg>' + franja({ fondo: '#6d1f26', a: '#f59a32', b: '#ffcb45', c: '#25b9c9', d: '#f4b3cd' }, 'suelo-a', 'top:auto;bottom:calc(min(13vw,110px) + 8px)') },
    { id: 'osos', c: '#c9aef2', banda: { fondo: '#5b2bb8', a: '#ffcb45', b: '#fff1d6', c: '#f0427f', d: '#2fd0a8' }, h: orna('50%', '56%', 'min(200vw,1300px)', 120, orbitas(57, 40, 116, 9, ['#b592ea', '#b592ea', '#a57de0'], 1), 'gira')
      + '<svg style="left:0;top:80%;width:100%;height:20%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 60C260 0 420 50 640 20S900 40 1000 10V200H0Z" fill="#2c9a5b"/></svg>'
      + orna('88%', '40%', '360px', 300, mover(ESQUINA(lila), 0, 0, 0.35, 1, true), 'movil') + orna('4%', '45%', '330px', 300, mover(ESQUINA(lila), 0, 0, -0.9, 1)) + orna('80%', '78%', '620px', 560, RAMO(lila, '#d81b60', '#ff9cc0', '#5b2bb8'), 'ancha') },
    { id: 'guardian', c: '#157a6d', g: '#ffcb45', h: orna('var(--sol-x,50%)', '62%', 'min(146vw,880px)', 120, orbitas(71, 72, 116, 6, ['#1f9c8a', '#1f9c8a', '#25b9c9', '#ffcb45'], 1.1), 'gira')
      + orna('var(--sol-x,50%)', '62%', 'min(112vw,740px)', 101, [...solPastos(SOL_GUARDIAN), disco(54, '#43102f'), disco(52.6, '#f58a4b')], 'nucleo') + '<svg style="left:0;top:88%;width:100%;height:12%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 60C260 0 420 60 640 30S900 40 1000 10V200H0Z" fill="#0a424d"/></svg>' },
    { id: 'fiesta', c: '#a3163f', banda: { fondo: '#43102f', a: '#ffcb45', b: '#25b9c9', c: '#f58a4b', d: '#f0427f' }, h: '<svg class="nucleo" style="left:50%;top:66%;width:max(130vw,900px);height:max(130vw,900px);translate:-50% -50%" viewBox="-100 -100 200 200"><g fill="#c4264b">' + Array.from({ length: 14 }, (_, i) => `<path transform="rotate(${i * 25.7})" d="M-13 0L0-99L13 0Z"/>`).join('') + '</g></svg>'
      + orna('var(--baile-x,50%)', '66%', 'min(150vw,1000px)', 100, [...corona(58, 7, 56, '#ffcb45'), disco(58, '#43102f'), disco(56.8, '#f58a4b'), ...corona(47.5, 6.5, 44, '#a3163f'), disco(47.5, '#43102f'), disco(46.4, '#d8305a'), ...orbitas(15, 68, 96, 5, ['#ffcb45', '#f58a4b', '#25b9c9', '#e8587c'], 0.9)], 'gira')
      + '<svg style="left:0;top:84%;width:100%;height:16%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 40C260 0 420 50 640 20S900 40 1000 20V200H0Z" fill="#43102f"/></svg>' + orna('14%', '82%', '520px', 560, RAMO(fuego, '#f58a4b', '#ffcb45', '#a3163f'), 'ancha') },
    { id: 'fotos', c: '#ffcb45', banda: { fondo: '#a3163f', a: '#ffcb45', b: '#fff1d6', c: '#25b9c9', d: '#f58a4b' }, h: `<svg style="inset:0;width:100%;height:100%"><defs><pattern id="tela" width="360" height="420" patternUnits="userSpaceOnUse">${aSvg([...mover(solPastos({ punta: '#f8bc33', borde: '#f2ae22', a: '#f2ae22', b: '#ffcb45', c: '#f8bc33', centro: '#ffcb45' }), 90, 110, 0, 0.82), ...mover(ESQUINA({ tallo: '#f2ae22', rizo: '#f2ae22', hojas: ['#f2ae22'], nervio: '#ffcb45', bola: ['#f2ae22'] }), 262, 320, 0, 0.55)])}</pattern></defs><rect width="100%" height="100%" fill="url(#tela)"/></svg>`
      + orna('80%', '215px', '560px', 560, RAMO(trigo, '#d81b60', '#ff8fb8', '#5b2bb8'), 'ancha') },
  ];
  caja.innerHTML = S.map((s, i) => `<div data-de="${s.id}" style="background:${s.c}">${i ? `<svg class="borde" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="${ONDAS[i - 1]}" fill="${s.c}"/></svg>` : ''}<div class="capa">${s.h}</div>${s.banda ? franja(s.banda, 'f' + i) : ''}${s.g ? greca(s.g, 'g' + i) : ''}</div>`).join('');
  // Los ornamentos giran solo mientras se ven
  const ve = new IntersectionObserver((l) => l.forEach((q) => q.target.classList.toggle('viva', q.isIntersecting))); for (const d of caja.children) ve.observe(d);
  const medir = () => {
    for (const d of caja.children as HTMLCollectionOf<HTMLElement>) { const s = document.getElementById(d.dataset.de!)!; d.style.top = s.offsetTop + 'px'; d.style.height = s.offsetHeight + 'px'; }
    caja.style.height = document.getElementById('pagina')!.offsetHeight + 'px';
  };
  medir(); return medir;
}
/** Dibujos de la falda del guardián: espiral, greca, hoja y sol. */
export const MOTIVOS = [
  'M0 0C-14-30-54-20-46 14C-38 46 14 46 26 8C38-34-10-72-52-52', 'M-60 24H20V-36H-34V0H-6', 'M0 40V-10M0-10C-34-14-46-44-40-64C-14-60 0-40 0-10C0-40 14-60 40-64C46-44 34-14 0-10M0 26C-20 24-30 12-32 0M0 26C20 24 30 12 32 0',
  'M0-14A14 14 0 1 1-1-14M0-30V-54M0 30V54M30 0H54M-30 0H-54M21-21L38-38M-21 21L-38 38M21 21L38 38M-21-21L-38-38',
];
