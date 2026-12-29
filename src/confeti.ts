import * as THREE from 'three';

/** Papelitos con física sencilla; se reciclan, así que nunca crea objetos nuevos. */
export class Confeti {
  malla: THREE.InstancedMesh;
  private p: Float32Array; private v: Float32Array; private g: Float32Array; private vida: Float32Array;
  private sig = 0; private o = new THREE.Object3D(); private col = new THREE.Color();
  constructor(private n = 420, geo: THREE.BufferGeometry = new THREE.PlaneGeometry(0.11, 0.17), mat: THREE.Material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), private peso = 3.2) {
    const N = n;
    [this.p, this.v, this.g] = [0, 0, 0].map(() => new Float32Array(N * 3)); this.vida = new Float32Array(N);
    this.malla = new THREE.InstancedMesh(geo, mat, N);
    this.malla.frustumCulled = false;
    for (let i = 0; i < N; i++) this.malla.setColorAt(i, this.col.set('#fff'));
  }
  lanzar(n: number, x: number, y: number, fuerza: number, colores: string[], z = 0) {
    for (; n > 0; n--) {
      const i = this.sig = (this.sig + 1) % this.n, a = Math.random() * 6.283, f = fuerza * (0.35 + Math.random() * 0.65);
      this.p.set([x, y, z], i * 3);
      this.v.set([Math.cos(a) * f, Math.sin(a) * f + fuerza * 0.45, (Math.random() - 0.25) * f * 0.7], i * 3);
      this.g.set([Math.random() * 6, Math.random() * 6, (Math.random() - 0.5) * 9], i * 3);
      this.vida[i] = 3 + Math.random() * 2;
      this.malla.setColorAt(i, this.col.set(colores[(Math.random() * colores.length) | 0]));
    }
    this.malla.instanceColor!.needsUpdate = true;
  }
  llover(dt: number, ancho: number, alto: number, colores: string[], porSegundo = 22) {
    if (Math.random() < dt * porSegundo) this.lanzar(1, (Math.random() - 0.5) * ancho, alto / 2 + 0.3, 0.7, colores, Math.random() * 2 - 1);
  }
  limpiar() { this.vida.fill(0); }
  actualizar(dt: number, t: number) {
    const roce = Math.exp(-2.1 * dt);
    for (let i = 0; i < this.n; i++) {
      const k = i * 3, vivo = this.vida[i] > 0;
      if (vivo) {
        this.vida[i] -= dt;
        this.v[k] = this.v[k] * roce + Math.sin(t * 2 + i) * dt * 0.8; this.v[k + 1] = this.v[k + 1] * roce - this.peso * dt; this.v[k + 2] *= roce;
        for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt;
        this.o.position.fromArray(this.p, k);
        this.o.rotation.set(this.g[k] + t * this.g[k + 2], this.g[k + 1] + t * 2, t * this.g[k + 2] * 0.5);
      }
      this.o.scale.setScalar(vivo ? Math.min(1, this.vida[i] * 2) : 0);
      this.o.updateMatrix(); this.malla.setMatrixAt(i, this.o.matrix);
    }
    this.malla.instanceMatrix.needsUpdate = true;
  }
}
