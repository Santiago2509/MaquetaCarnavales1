import * as THREE from 'three';

export const TINTA = '#1b0b33';
export const PALETA = ['#f0147f', '#ffc812', '#00c9b7', '#ff5a1f', '#7a35e8', '#a4e01a', '#ffffff'];
/** Color sRGB crudo para shaders propios (sin conversión a lineal). */
export const vec = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export function textura(w: number, h: number, dibujar: (c: CanvasRenderingContext2D) => void) {
  const lienzo = document.createElement('canvas');
  lienzo.width = w; lienzo.height = h;
  dibujar(lienzo.getContext('2d')!);
  const t = new THREE.CanvasTexture(lienzo);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Pluma tallada y pintada: contorno, franjas y "ojo" en la punta. La base queda abajo. */
export function pluma(colores: string[], ojo = true, trazo = TINTA) {
  return textura(128, 512, (c) => {
    const forma = new Path2D('M64 508 C46 440 6 300 6 130 C6 50 34 8 64 6 C94 8 122 50 122 130 C122 300 82 440 64 508Z');
    c.save(); c.clip(forma);
    const n = colores.length;
    for (let i = 0; i < n; i++) {           // franjas en V, de la punta a la base
      const y = -60 + (i * 560) / n;
      c.fillStyle = colores[i];
      c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 70); c.lineTo(128, y); c.lineTo(128, 520); c.lineTo(0, 520); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 70); c.lineTo(128, y); c.stroke();
    }
    c.strokeStyle = trazo + '55'; c.lineWidth = 3;    // barbas
    for (let y = 40; y < 520; y += 22) { c.beginPath(); c.moveTo(0, y - 40); c.lineTo(64, y); c.lineTo(128, y - 40); c.stroke(); }
    if (ojo) for (const [r, col] of [[40, TINTA], [34, colores[1]], [22, '#fff'], [14, TINTA], [6, colores[0]]] as const) {
      c.fillStyle = col; c.beginPath(); c.ellipse(64, 92, r, r * 1.25, 0, 0, 7); c.fill();
    }
    c.restore();
    c.strokeStyle = trazo; c.lineWidth = 5; c.beginPath(); c.moveTo(64, ojo ? 145 : 30); c.lineTo(64, 505); c.stroke();
    c.lineWidth = 9; c.stroke(forma);
  });
}

export const nube = () => textura(128, 128, (c) => {
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = Math.sqrt(i) * 7, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, R = 26 - i * 0.4;
    const g = c.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  }
});
