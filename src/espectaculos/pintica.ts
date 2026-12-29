import * as THREE from 'three';
import malla from '../malla-cara.json';
import { pluma, TINTA } from '../texturas';

type Punto = { x: number; y: number; z: number };
const T = 1024, N = 468;
const U = (i: number): [number, number] => [malla.uv[i * 2] * T, (1 - malla.uv[i * 2 + 1]) * T];
const OJOS = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]];
const LABIOS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const BOCA = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const FRENTE = [54, 103, 67, 109, 10, 338, 297, 332, 284];

/** Cada diseño se pinta sobre la cara "estirada" del modelo; los puntos dicen dónde cae cada cosa. */
function lienzoCara(pintar: (c: CanvasRenderingContext2D, espejo: (f: () => void) => void) => void, labios?: string) {
  const l = document.createElement('canvas'); l.width = l.height = T; const c = l.getContext('2d')!;
  c.lineCap = c.lineJoin = 'round';
  pintar(c, (f) => { f(); c.save(); c.translate(T, 0); c.scale(-1, 1); f(); c.restore(); });
  const camino = (p: number[], k = 1) => { const q = p.map(U), x = q.reduce((a, b) => a + b[0], 0) / q.length, y = q.reduce((a, b) => a + b[1], 0) / q.length; c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + (a - x) * k, y + (b - y) * k)); c.closePath(); };
  if (labios) { camino(LABIOS); c.fillStyle = labios; c.fill(); }
  c.globalCompositeOperation = 'destination-out'; for (const o of OJOS) { camino(o, 1.12); c.fill(); } camino(BOCA); c.fill();
  // la pintura se desvanece antes del borde de la cara
  c.globalCompositeOperation = 'destination-in'; c.filter = 'blur(16px)'; const m = document.createElement('canvas'); m.width = m.height = T; const n = m.getContext('2d')!;
  const g = n.createRadialGradient(T / 2, T / 2, T * 0.36, T / 2, T / 2, T * 0.5); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); n.fillStyle = g; n.fillRect(0, 0, T, T); c.filter = 'none'; c.drawImage(m, 0, 0);
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
}
/** Marca de dedo untado, con borde irregular. */
function dedo(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, color: string) {
  c.strokeStyle = color; const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 0; i < 9; i++) { const k = (i / 8 - 0.5) * w, r = Math.sin(i * 12.9) * 0.5; c.globalAlpha = 0.82; c.lineWidth = w / 5; c.beginPath(); c.moveTo(x0 + nx * k + r * 12, y0 + ny * k); c.quadraticCurveTo((x0 + x1) / 2 + nx * k, (y0 + y1) / 2 + ny * k + w * 0.3, x1 + nx * k + r * 26, y1 + ny * k + r * 8); c.stroke(); }
  c.globalAlpha = 1;
}
const punto = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const hoja = (c: CanvasRenderingContext2D, x: number, y: number, a: number, l: number, w: number, color: string, borde = TINTA) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 0.3, -w, l * 0.8, -w, l, 0); c.bezierCurveTo(l * 0.8, w, l * 0.3, w, 0, 0); c.fillStyle = color; c.fill(); c.lineWidth = 6; c.strokeStyle = borde; c.stroke(); c.restore(); };

function disenos() {
  const [ox, oy] = (() => { const p = OJOS[0].map(U); return [p.reduce((a, b) => a + b[0], 0) / 16, p.reduce((a, b) => a + b[1], 0) / 16]; })(), [px, py] = U(50), [fx, fy] = U(151), [bx, by] = U(152), [nx, ny] = U(4);
  return [
    { nombre: 'Ave del Desfile', plumas: 0, t: lienzoCara((c, dos) => {
      dos(() => {
        ['#7a35e8', '#00c9b7', '#ffc812', '#ff5a1f', '#f0147f'].forEach((k, i) => hoja(c, ox - 24, oy + 6, Math.PI + 0.75 - i * 0.44, 212 - Math.abs(i - 2) * 20, 27, k));
        c.beginPath(); c.ellipse(ox, oy, 98, 62, 0.08, 0, 7); c.fillStyle = '#f0147f'; c.fill(); c.lineWidth = 8; c.strokeStyle = TINTA; c.stroke();
        for (let i = 0; i < 6; i++) punto(c, px - 34 + i * 25, py + 62 + i * 13, 11 - i, i % 2 ? '#ffffff' : '#ffc812');
      });
      for (let i = -2; i <= 2; i++) hoja(c, fx, fy + 62, -Math.PI / 2 + i * 0.4, 150 - Math.abs(i) * 24, 24, ['#00c9b7', '#ff5a1f', '#ffc812', '#ff5a1f', '#00c9b7'][i + 2]);
      hoja(c, nx, ny + 6, -Math.PI / 2, 190, 24, '#ffc812'); hoja(c, bx, by - 6, -Math.PI / 2, 105, 26, '#ff5a1f');
    }, '#d3126e') },
    { nombre: 'Pintica de Negros', plumas: 1, t: lienzoCara((c, dos) => {
      dos(() => { dedo(c, px - 74, py - 8, px + 92, py + 34, 40, '#15101c'); dedo(c, px - 66, py + 50, px + 82, py + 88, 36, '#ffc812'); dedo(c, px - 50, py + 104, px + 66, py + 134, 30, '#f0147f'); });
      dedo(c, fx - 128, fy + 4, fx + 128, fy - 4, 42, '#15101c'); dedo(c, fx - 92, fy + 56, fx + 92, fy + 50, 26, '#00c9b7');
      dedo(c, nx - 46, ny - 26, nx + 46, ny - 34, 26, '#ffc812'); dedo(c, bx, by - 78, bx + 2, by - 14, 34, '#15101c');
    }) },
    { nombre: 'Talco de Blancos', plumas: 2, t: lienzoCara((c, dos) => {
      c.fillStyle = 'rgba(255,255,255,.62)'; c.fillRect(0, 0, T, T);
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { c.globalAlpha = Math.random() * 0.22; punto(c, Math.random() * T, Math.random() * T, 8 + Math.random() * 42, '#000'); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      const flor = (x: number, y: number, r: number, k: string) => { for (let i = 0; i < 7; i++) hoja(c, x, y, i * 0.8976, r, r * 0.34, k, '#ffffff'); punto(c, x, y, r * 0.3, '#ffc812'); };
      dos(() => { flor(px - 8, py + 34, 66, '#ff5fa8'); flor(ox - 92, oy - 74, 42, '#37c5e8'); for (let i = 0; i < 4; i++) punto(c, px + 58 + i * 17, py + 90 + i * 15, 8, '#ff5fa8'); });
      flor(fx, fy + 6, 58, '#ff5fa8'); c.strokeStyle = '#ff5fa8'; c.lineWidth = 9; c.beginPath(); for (let i = -10; i <= 10; i++) c[i > -10 ? 'lineTo' : 'moveTo'](fx + i * 19, fy + 82 + (i % 2) * 11); c.stroke();
    }, '#ff5fa8') },
  ];
}

/** Bolita brillante sin necesitar luces en la escena. */
const brillo = (() => { const l = document.createElement('canvas'); l.width = l.height = 64; const c = l.getContext('2d')!, g = c.createRadialGradient(24, 20, 2, 32, 32, 34); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#e6e6e6'); g.addColorStop(1, '#6a6a6a'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const VERT = 'varying vec2 u; varying vec4 s; void main(){u=uv; s=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=s;}';
/** Copia la luz real de la cara (del video) sobre la pintura, para que no parezca calcomanía. */
const FRAG = `varying vec2 u; varying vec4 s; uniform sampler2D mapa, video; uniform vec4 enc; uniform float a;
  void main(){ vec4 c=texture2D(mapa,u); if(c.a<.01) discard; vec2 p=s.xy/s.w*.5+.5; p=(p-.5)*enc.xy+.5; if(enc.z>.5) p.x=1.-p.x;
    float l=dot(texture2D(video,p).rgb,vec3(.3,.59,.11)); gl_FragColor=vec4(c.rgb*mix(.42,1.32,smoothstep(.05,.85,l)),c.a*.88*a); }`;

interface Cara { g: THREE.Group; piel: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; penacho: THREE.Group; plumas: { m: THREE.Mesh; a: number; i: number; r: number }[]; cuentas: THREE.InstancedMesh; p: Float32Array; vista: number; edad: number; boca: boolean; giro: number; vel: number }

/** Pinta y adorna todas las caras que vea la cámara. */
export class Pintica {
  grupo = new THREE.Group();
  private dis = disenos(); private i = 0; private caras: Cara[] = []; private video: THREE.VideoTexture;
  private juegos = [[['#ff5a1f', '#ffc812', '#f0147f', '#7a35e8'], ['#00c9b7', '#ffc812', '#1668e3', '#7a35e8']], [['#ffc812', '#15101c', '#f0147f', '#15101c'], ['#f0147f', '#ffc812', '#15101c', '#00c9b7']], [['#ffffff', '#ff5fa8', '#ffe3f2', '#37c5e8'], ['#ffd3ea', '#ffffff', '#37c5e8', '#ffffff']]]
    .map((j) => j.map((k) => new THREE.MeshBasicMaterial({ map: pluma(k), alphaTest: 0.5, side: THREE.DoubleSide })));
  private o = new THREE.Object3D(); private m4 = new THREE.Matrix4(); private x = new THREE.Vector3(); private y = new THREE.Vector3(); private z = new THREE.Vector3();
  /** Se llama con la posición de la boca cuando alguien la abre. */
  alAbrirBoca?: (x: number, y: number) => void;
  constructor(v: HTMLVideoElement) { this.video = new THREE.VideoTexture(v); this.video.colorSpace = THREE.NoColorSpace; }
  get nombre() { return this.dis[this.i].nombre; }
  siguiente() { this.i = (this.i + 1) % this.dis.length; for (const c of this.caras) this.vestir(c); }
  private vestir(c: Cara) { c.piel.material.uniforms.mapa.value = this.dis[this.i].t; const j = this.juegos[this.dis[this.i].plumas]; for (const p of c.plumas) p.m.material = j[p.r ? 1 : (p.i % 2)]; c.edad = 0; }
  private crear(): Cara {
    const g = new THREE.Group(), geo = new THREE.BufferGeometry(), p = new Float32Array(N * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(malla.uv, 2)); geo.setIndex(malla.tri);
    const piel = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { mapa: { value: null }, video: { value: this.video }, enc: { value: new THREE.Vector4(1, 1, 0, 0) }, a: { value: 1 } } }));
    piel.frustumCulled = false; piel.renderOrder = 1;
    const penacho = new THREE.Group(), plumas: Cara['plumas'] = []; penacho.matrixAutoUpdate = false;
    for (const [r, n, w, l, ab] of [[0, 13, 0.27, 0.98, 1.2], [1, 11, 0.2, 0.6, 1.1]] as const) {
      const pg = new THREE.PlaneGeometry(w, l, 1, 6).translate(0, l / 2, 0);
      for (let i = 0; i < n; i++) { const f = (i / (n - 1)) * 2 - 1, m = new THREE.Mesh(pg); m.scale.y = 1 - Math.abs(f) * 0.22; m.position.set(f * 0.4, -0.02 - f * f * 0.13, r * 0.08 - 0.05 - Math.abs(f) * 0.03 + i * 0.002); plumas.push({ m, a: -f * ab, i, r }); penacho.add(m); }
    }
    const cuentas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshMatcapMaterial({ matcap: brillo }), 25); cuentas.frustumCulled = false; const col = new THREE.Color();
    for (let i = 0; i < 25; i++) cuentas.setColorAt(i, col.set(['#ffc812', '#f0147f', '#00c9b7'][i % 3]));
    g.add(penacho, piel, cuentas); this.grupo.add(g);
    const c: Cara = { g, piel, penacho, plumas, cuentas, p, vista: 0, edad: 0, boca: false, giro: 0, vel: 0 }; this.vestir(c); return c;
  }
  /** Recibe caras ya convertidas a unidades del mundo. */
  recibir(caras: Punto[][], enc: THREE.Vector4) {
    const libres = new Set(this.caras);
    for (const n of caras) {
      // cada cara nueva se empareja con la más cercana, para que no se cambien la pintura entre amigos
      const ancho = Math.hypot(n[454].x - n[234].x, n[454].y - n[234].y);
      let c: Cara | undefined = [...libres].filter((k) => k.vista > 0).map((k) => ({ k, d: Math.hypot(k.p[12] - n[4].x, k.p[13] - n[4].y) })).filter((q) => q.d < ancho * 0.9).sort((a, b) => a.d - b.d)[0]?.k;
      const nueva = !c; if (!c) { c = [...libres].find((k) => k.vista <= 0) ?? this.crear(); if (!this.caras.includes(c)) this.caras.push(c); c.edad = 0; }
      libres.delete(c); c.vista = 0.45;
      const mov = Math.hypot(c.p[12] - n[4].x, c.p[13] - n[4].y) / ancho, k = nueva ? 1 : Math.min(1, 0.45 + mov * 8); // quieto: suaviza; en movimiento: va pegado
      for (let i = 0; i < N; i++) { c.p[i * 3] += (n[i].x - c.p[i * 3]) * k; c.p[i * 3 + 1] += (n[i].y - c.p[i * 3 + 1]) * k; c.p[i * 3 + 2] += (n[i].z - c.p[i * 3 + 2]) * k; }
      c.piel.geometry.attributes.position.needsUpdate = true; c.piel.material.uniforms.enc.value.copy(enc);
      const alto = Math.hypot(n[10].x - n[152].x, n[10].y - n[152].y), abre = Math.hypot(n[13].x - n[14].x, n[13].y - n[14].y) / alto;
      if (abre > 0.13 && !c.boca) { c.boca = true; this.alAbrirBoca?.((n[13].x + n[14].x) / 2, (n[13].y + n[14].y) / 2); } else if (abre < 0.06) c.boca = false;
    }
  }
  get hay() { return this.caras.some((c) => c.vista > 0); }
  private v(c: Cara, i: number, a: THREE.Vector3) { return a.set(c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]); }
  actualizar(t: number, dt: number, fase: number) {
    const golpe = Math.exp(-5 * (fase - Math.floor(fase))), a = new THREE.Vector3(), b = new THREE.Vector3();
    for (const c of this.caras) {
      c.vista -= dt; c.edad += dt; c.g.visible = c.vista > 0; if (!c.g.visible) continue;
      // Ejes de la cabeza a partir de sienes, frente y mentón
      this.x.copy(this.v(c, 454, a)).sub(this.v(c, 234, b)); const ancho = this.x.length(); if (this.x.x < 0) this.x.negate(); this.x.normalize();
      this.y.copy(this.v(c, 10, a)).sub(this.v(c, 152, b)).normalize(); this.z.crossVectors(this.x, this.y).normalize(); this.y.crossVectors(this.z, this.x);
      const e = c.edad < 0.9 ? 2 ** (-9 * (c.edad / 0.9)) * Math.sin(((c.edad / 0.9) * 9 - 0.75) * 2.094) + 1 : 1, tam = ancho * Math.max(0.001, e);
      const giro = Math.atan2(this.x.y, this.x.x); c.vel += ((giro - c.giro) / Math.max(dt, 0.008) - c.vel) * Math.min(1, dt * 7); c.giro = giro;
      this.v(c, 10, a).addScaledVector(this.y, ancho * 0.02).addScaledVector(this.z, -ancho * 0.12);
      this.m4.makeBasis(this.x, this.y, this.z).scale(b.setScalar(tam)).setPosition(a); c.penacho.matrix.copy(this.m4);
      for (const { m, a: ang, i, r } of c.plumas) { m.rotation.z = ang * (1 + golpe * 0.09) + Math.sin(t * 2.3 - i * 0.5 + r) * 0.035 - Math.max(-0.5, Math.min(0.5, c.vel * 0.07)); m.rotation.x = -0.12 + Math.sin(t * 2.9 + i) * 0.05 - golpe * 0.1; }
      // Diadema de cuentas siguiendo la frente
      for (let i = 0; i < 25; i++) {
        const f = (i / 24) * (FRENTE.length - 1), j = Math.min(FRENTE.length - 2, Math.floor(f)); this.v(c, FRENTE[j], a).lerp(this.v(c, FRENTE[j + 1], b), f - j);
        this.o.position.copy(a).addScaledVector(this.y, ancho * 0.015).addScaledVector(this.z, ancho * 0.03); this.o.scale.setScalar(ancho * (i % 3 === 0 ? 0.031 : 0.023) * (1 + golpe * 0.12) * Math.max(0.001, Math.min(1.2, e))); this.o.updateMatrix(); c.cuentas.setMatrixAt(i, this.o.matrix);
      }
      c.cuentas.instanceMatrix.needsUpdate = true; c.piel.material.uniforms.a.value = Math.min(1, c.edad * 3);
    }
  }
  limpiar() { for (const c of this.caras) { c.vista = 0; c.g.visible = false; } }
}
