/** Decorado de papel cortado: colinas, hojas y la greca de la falda del guardián. */
const hoja = 'M0 0C40-60 130-90 260-60C200 10 110 50 0 0Z';
type Mata = { x: string; y: string; t: number; g: number; c: string; n?: number };
const mata = ({ x, y, t, g, c, n = 5 }: Mata) =>
  `<svg style="left:${x};top:${y};width:${t}px;height:${t}px;overflow:visible" viewBox="-260 -260 520 520"><g transform="rotate(${g})" fill="${c}">${Array.from({ length: n }, (_, i) => `<path transform="rotate(${(i - (n - 1) / 2) * 34}) scale(${1 - Math.abs(i - (n - 1) / 2) * 0.12})" d="${hoja}"/>`).join('')}</g></svg>`;
const GRECA = 'M0 22H40V4H12V14H28';
const greca = (c: string, id: string) => `<svg class="greca"><defs><pattern id="${id}" width="44" height="26" patternUnits="userSpaceOnUse"><path d="${GRECA}" fill="none" stroke="${c}" stroke-width="4"/></pattern></defs><rect width="100%" height="26" fill="url(#${id})"/></svg>`;
const ONDAS = ['M0 60C160 0 300 100 520 50S860 10 1000 60V100H0Z', 'M0 30C200 90 330 10 560 40S840 90 1000 30V100H0Z', 'M0 70C120 20 340 30 480 60S800 90 1000 20V100H0Z', 'M0 40C240 10 380 90 600 60S880 0 1000 50V100H0Z', 'M0 60C180 10 320 80 540 50S840 20 1000 70V100H0Z', 'M0 45C200 95 340 15 560 45S860 85 1000 35V100H0Z'];

export function montarFondos(caja: HTMLElement) {
  const S = [
    { id: 'portada', c: '#f4b3cd', h: '<svg style="left:50%;top:58%;width:min(150vw,1100px);height:min(150vw,1100px);translate:-50% -50%" viewBox="-100 -100 200 200" class="sol"><g fill="#ffcb45">' + Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-9 0L0-98L9 0Z"/>`).join('') + '<circle r="56"/></g><circle r="47" fill="#f58a4b"/></svg>' + mata({ x: '-120px', y: '72%', t: 340, g: -40, c: '#d9558f' }) + mata({ x: 'calc(100% - 200px)', y: '66%', t: 340, g: 205, c: '#d9558f' }) },
    { id: 'zariguenas', c: '#0f5560', g: '#f58a4b', h: mata({ x: '-150px', y: '58%', t: 420, g: -30, c: '#0a424d' }) + mata({ x: 'calc(100% - 240px)', y: '26%', t: 400, g: 190, c: '#17707a' }) + '<svg style="right:7%;top:44%;width:84px;height:84px" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#ffe9a8"/></svg>' },
    { id: 'armadillos', c: '#f59a32', g: '#43102f', h: '<svg style="left:0;top:70%;width:100%;height:30%" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 50C200-10 360 60 560 30S860 0 1000 40V300H0Z" fill="#a8412a"/><path d="M0 150C260 100 420 170 640 130S900 130 1000 150V300H0Z" fill="#8a2f28"/></svg>' + mata({ x: 'calc(100% - 210px)', y: '20%', t: 360, g: 200, c: '#e47c22' }) },
    { id: 'osos', c: '#c9aef2', g: '#157a6d', h: '<svg style="left:0;top:80%;width:100%;height:20%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 60C260 0 420 50 640 20S900 40 1000 10V200H0Z" fill="#2c9a5b"/></svg>' + mata({ x: '-150px', y: '40%', t: 380, g: -20, c: '#b592ea' }) },
    { id: 'guardian', c: '#157a6d', g: '#ffcb45', h: '<svg style="left:var(--sol-x,50%);top:62%;width:min(118vw,720px);height:min(118vw,720px);translate:-50% -50%" viewBox="-100 -100 200 200"><g fill="#ffcb45">' + Array.from({ length: 20 }, (_, i) => `<path transform="rotate(${i * 18})" d="M-9-66L0-${i % 2 ? 84 : 98}L9-66Z"/>`).join('') + '<circle r="70"/></g><circle r="59" fill="#f58a4b"/></svg><svg style="left:0;top:88%;width:100%;height:12%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 60C260 0 420 60 640 30S900 40 1000 10V200H0Z" fill="#0a424d"/></svg>' },
    { id: 'fiesta', c: '#a3163f', g: '#ffcb45', h: '<svg style="left:50%;top:66%;width:max(130vw,900px);height:max(130vw,900px);translate:-50% -50%" viewBox="-100 -100 200 200"><g fill="#c4264b">' + Array.from({ length: 14 }, (_, i) => `<path transform="rotate(${i * 25.7})" d="M-13 0L0-99L13 0Z"/>`).join('') + '</g></svg><svg style="left:0;top:84%;width:100%;height:16%" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 40C260 0 420 50 640 20S900 40 1000 20V200H0Z" fill="#43102f"/></svg>' },
    { id: 'fotos', c: '#ffcb45', g: '#a3163f', h: mata({ x: 'calc(100% - 200px)', y: '30%', t: 380, g: 195, c: '#f5b32a' }) + mata({ x: '-140px', y: '64%', t: 400, g: -30, c: '#f5b32a' }) },
  ];
  caja.innerHTML = S.map((s, i) => `<div data-de="${s.id}" style="background:${s.c}">${i ? `<svg class="borde" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="${ONDAS[i - 1]}" fill="${s.c}"/></svg>` : ''}<div class="capa">${s.h}</div>${s.g ? greca(s.g, 'g' + i) : ''}</div>`).join('');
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
