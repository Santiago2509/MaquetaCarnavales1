/** Los ornamentos se arman con el scroll: las líneas se dibujan, las hojas brotan y los soles encajan sus piezas. Al devolverse, se desarman. */
interface Pieza { e: SVGPathElement; linea: boolean; base: string; x: number; y: number; giro: number; a: number; tramo: number; k: number }
interface Adorno { caja: SVGSVGElement; piezas: Pieza[]; franja: number; y: number; rel: number; hay: boolean; d: number }
const tope = (x: number) => Math.min(1, Math.max(0, x)), brinco = (x: number) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

export function armar(fondos: HTMLElement) {
  const lista: Adorno[] = [...fondos.querySelectorAll<SVGSVGElement>('.orna,.nucleo,.franja,.greca')].map((caja, n) => {
    const franja = caja.matches('.franja,.greca') ? (n % 2 ? 1 : -1) : 0, centro = caja.matches('.nucleo,.gira'), es = franja ? [] : [...caja.querySelectorAll('path')], tam = centro ? [] : es.map((e) => { const b = e.getBBox(), m = e.transform.baseVal.consolidate()?.matrix; return Math.hypot(b.width, b.height) * (m ? Math.hypot(m.a, m.b) : 1); }), mayor = Math.max(0, ...tam);
    return { caja, franja, y: 0, rel: 0, hay: false, d: 0, piezas: es.map((e, i) => {
      const d = e.getAttribute('d')!, [x, y] = d.slice(1).match(/-?[\d.]+/g)!.map(Number), r = /^M\S+ \S+?a([\d.]+)/.exec(d), linea = e.getAttribute('fill') === 'none', tallo = !centro && tam[i] > mayor * 0.8, tramo = centro && !linea ? 0.7 : 0.45;
      if (linea) e.setAttribute('pathLength', '1');
      // Las hojas nacen de su tallo; los círculos, de su centro (los tallos van primero); las piezas de un sol, del centro del sol
      return { e, linea, base: e.getAttribute('transform') ?? '', x: centro ? 0 : x + (r ? +r[1] : 0), y: centro ? 0 : y, giro: r ? 0 : centro ? -45 : tallo ? -25 : -55, tramo, a: tallo ? 0 : centro ? (i / es.length) * (1 - tramo) : 0.25 + (i / es.length) * (0.75 - tramo), k: -1 };
    }) };
  });
  function pintar(o: Adorno) {
    if (o.franja) { const q = ((1 - tope(o.d)) * 100).toFixed(1); o.caja.style.clipPath = o.d >= 1 ? '' : o.franja > 0 ? `inset(0 ${q}% 0 0)` : `inset(0 0 0 ${q}%)`; return; }
    for (const p of o.piezas) {
      const k = Math.round(tope((o.d - p.a) / p.tramo) * 100) / 100; if (k === p.k) continue; p.k = k;
      p.e.style.visibility = k ? '' : 'hidden'; if (!k) continue;
      if (p.linea) { if (k === 1) p.e.removeAttribute('stroke-dasharray'); else p.e.setAttribute('stroke-dasharray', `${k} 2`); continue; }
      p.e.setAttribute('transform', k === 1 ? p.base : `${p.base} translate(${p.x} ${p.y}) rotate(${(p.giro * (1 - k)).toFixed(1)}) scale(${Math.max(0.01, brinco(k)).toFixed(3)}) translate(${-p.x} ${-p.y})`);
    }
  }
  return {
    medir() {
      for (const o of lista) {
        const r = o.caja.getBoundingClientRect(), s = o.caja.closest<HTMLElement>('[data-de]')!.getBoundingClientRect(); o.hay = r.width > 0;
        o.rel = Math.min(s.height, Math.max(0, r.top + r.height / 2 - s.top)); o.y = s.top + scrollY + o.rel; pintar(o);
      }
    },
    /** y: scroll. H: alto de pantalla. Cada adorno queda listo, a más tardar, cuando su sección llena la pantalla. */
    actualizar(y: number, H: number, dt: number) {
      for (const o of lista) {
        if (!o.hay) continue;
        const fin = Math.max(0.52, o.rel / H), ini = Math.max(fin + 0.2, Math.min(fin + 0.5, 1.02)), meta = tope((ini - (o.y - y) / H) / (ini - fin)); if (meta === o.d) continue;
        const paso = (meta - o.d) * (1 - Math.exp(-9 * dt)), max = 1.3 * dt; o.d += Math.max(-max, Math.min(max, paso)); if (Math.abs(meta - o.d) < 0.004) o.d = meta; pintar(o);
      }
    },
  };
}
