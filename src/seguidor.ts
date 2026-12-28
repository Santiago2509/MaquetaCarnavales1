/**
 * Sigue cualquier punto del video comparando un parche de la imagen cuadro a cuadro.
 * Es lo que permite pegar la animación a cosas que el detector no conoce.
 */
const ANCHO = 128, R = 9, BUSCA = 11;
export class Seguidor {
  private lienzo = document.createElement('canvas');
  private ctx = this.lienzo.getContext('2d', { willReadFrequently: true })!;
  private gris = new Float32Array(0); private parche: Float32Array | null = null;
  private x = 0; private y = 0; private alto = 0; private esc = 1;

  leer(v: HTMLVideoElement) {
    this.esc = ANCHO / v.videoWidth; this.alto = Math.round(v.videoHeight * this.esc);
    if (this.lienzo.height !== this.alto || this.lienzo.width !== ANCHO) { this.lienzo.width = ANCHO; this.lienzo.height = this.alto; this.gris = new Float32Array(ANCHO * this.alto); }
    this.ctx.drawImage(v, 0, 0, ANCHO, this.alto);
    const d = this.ctx.getImageData(0, 0, ANCHO, this.alto).data;
    for (let i = 0, j = 0; i < this.gris.length; i++, j += 4) this.gris[i] = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11;
  }
  /** x, y en píxeles del video. */
  fijar(x: number, y: number) {
    this.x = this.dentro(Math.round(x * this.esc), ANCHO); this.y = this.dentro(Math.round(y * this.esc), this.alto);
    this.parche = this.recortar(this.x, this.y).p;
  }
  private dentro(v: number, max: number) { return Math.min(max - R - 2, Math.max(R + 1, v)); }
  /** Parche con media 0 y norma 1, para que no le afecten los cambios de luz. */
  private recortar(cx: number, cy: number) {
    const n = 2 * R + 1, p = new Float32Array(n * n); let s = 0, k = 0;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) s += p[k++] = this.gris[(cy + y) * ANCHO + cx + x];
    const media = s / p.length; let q = 0;
    for (k = 0; k < p.length; k++) { p[k] -= media; q += p[k] * p[k]; }
    const norma = Math.sqrt(q) || 1;
    for (k = 0; k < p.length; k++) p[k] /= norma;
    return { p, contraste: norma / n };
  }
  /** Nueva posición en píxeles del video, o null si se perdió. */
  seguir(): { x: number; y: number } | null {
    if (!this.parche) return null;
    let mejor = -1, mx = this.x, my = this.y;
    const probar = (x: number, y: number) => {
      if (x !== this.dentro(x, ANCHO) || y !== this.dentro(y, this.alto)) return;
      const { p } = this.recortar(x, y); let c = 0;
      for (let k = 0; k < p.length; k++) c += p[k] * this.parche![k];
      c -= Math.hypot(x - this.x, y - this.y) * 0.004;
      if (c > mejor) { mejor = c; mx = x; my = y; }
    };
    for (let y = -BUSCA; y <= BUSCA; y += 2) for (let x = -BUSCA; x <= BUSCA; x += 2) probar(this.x + x, this.y + y);
    const bx = mx, by = my;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y) probar(bx + x, by + y);
    if (this.recortar(this.x, this.y).contraste < 3) return { x: this.x / this.esc, y: this.y / this.esc }; // pared lisa: se queda quieto
    if (mejor < 0.5) return null;
    this.x = mx; this.y = my;
    if (mejor > 0.8) { const n = this.recortar(mx, my).p; for (let k = 0; k < n.length; k++) this.parche[k] = this.parche[k] * 0.93 + n[k] * 0.07; }
    return { x: mx / this.esc, y: my / this.esc };
  }
}
