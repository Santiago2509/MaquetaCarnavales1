import * as THREE from 'three';
import { textura, TINTA, PALETA } from './texturas';
import { rebote } from './espectaculos/tipos';

/** Texto que salta letra por letra en arco y se despide solo. */
export class Letrero {
  grupo = new THREE.Group();
  private letras: { m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; x: number; y: number; g: number }[] = [];
  private t = 99;
  mostrar(lineas: string[], ancho: number, y: number) {
    this.limpiar();
    this.t = 0;
    this.grupo.position.z = 2; this.grupo.scale.setScalar(0.8); // más cerca del ojo, mismo tamaño en pantalla
    const medir = document.createElement('canvas').getContext('2d')!;
    medir.font = "150px 'Bowlby One'";
    const largos = lineas.map((l) => medir.measureText(l).width);
    const esc = Math.min(0.0042, Math.min(ancho * 0.9, 6.2) / Math.max(...largos)), radio = 9;
    let n = 0;
    lineas.forEach((linea, fila) => {
      let x = -largos[fila] / 2;
      for (const ch of linea) {
        const w = medir.measureText(ch).width, cx = (x + w / 2) * esc;
        x += w;
        if (ch === ' ') continue;
        const color = PALETA[[1, 6, 0, 2][n++ % 4]];
        const mapa = textura(256, 256, (c) => {
          c.font = medir.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
          c.strokeStyle = TINTA; c.lineWidth = 30; c.strokeText(ch, 128, 138); c.fillStyle = TINTA; c.fillText(ch, 128, 146);
          c.fillStyle = color; c.fillText(ch, 128, 130);
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(256 * esc, 256 * esc), new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthTest: false, depthWrite: false }));
        m.renderOrder = 50;
        const g = -cx / radio;
        this.letras.push({ m, x: cx, y: y - fila * 185 * esc - (cx * cx) / (2 * radio), g });
        this.grupo.add(m);
      }
    });
  }
  limpiar() {
    for (const { m } of this.letras) { m.material.map?.dispose(); m.material.dispose(); m.geometry.dispose(); }
    this.letras = []; this.grupo.clear(); this.t = 99;
  }
  actualizar(dt: number) {
    if (!this.letras.length) return;
    this.t += dt;
    this.letras.forEach(({ m, x, y, g }, i) => {
      const e = rebote((this.t - 0.5 - i * 0.045) / 0.6), s = Math.max(0, (this.t - 4 - i * 0.02) * 2.2);
      m.scale.setScalar(Math.max(0.0001, e * (1 - Math.min(1, s))));
      m.position.set(x, y + Math.sin(this.t * 4 - i * 0.5) * 0.06 + s * 0.6, 0);
      m.rotation.z = g + (1 - e) * 1.2;
    });
    if (this.t > 5.5) this.limpiar();
  }
}
