import * as THREE from 'three';
import { pluma, textura, TINTA, vec } from '../texturas';
import { Confeti } from '../confeti';
import { limitar, rebote, suave, type Espectaculo } from './tipos';

/** Vuelo de llegada: viene del fondo, cruza, pasa pegada a la cámara y vuelve a posarse. */
const RUTA = new THREE.CatmullRomCurve3([[-3.5, 5, -30], [2.4, 2.2, -14], [1.1, -0.2, -3], [-0.2, -0.3, 4.4], [-1.3, 1.5, 1], [0.6, 1.9, -1.5], [0, 0.45, 0.2]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));

/** Ave de carroza: alas en tres capas, cola larga, penacho, sol giratorio y cola gigante al tocarla. */
export function crearAve(conVuelo = false): Espectaculo {
  const grupo = new THREE.Group(), ave = new THREE.Group();
  const tiempo = { value: 0 };
  grupo.add(ave);

  const material = (mapa: THREE.Texture) => {
    const m = new THREE.MeshBasicMaterial({ map: mapa, alphaTest: 0.5, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = tiempo;
      s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float q = uv.y*uv.y;
         transformed.x += sin(uT*2.6 - uv.y*2.5)*q*.13*position.y;
         transformed.z += sin(uT*3.1 - uv.y*3.)*q*.16*position.y;`);
    };
    return m;
  };
  const M = {
    larga: material(pluma(['#ff5a1f', '#ffc812', '#f0147f', '#7a35e8'])),
    media: material(pluma(['#00c9b7', '#ffc812', '#1668e3', '#7a35e8'])),
    corta: material(pluma(['#ffc812', '#f0147f', '#ff5a1f'])),
    cola1: material(pluma(['#7a35e8', '#a4e01a', '#00c9b7', '#ffc812', '#f0147f', '#ff5a1f'])),
    cola2: material(pluma(['#f0147f', '#ffc812', '#ff5a1f', '#00c9b7', '#7a35e8'])),
  };
  const geo = (ancho: number, largo: number) => new THREE.PlaneGeometry(ancho, largo, 1, 10).translate(0, largo / 2, 0);

  // Alas: cada pluma tiene su punto en el brazo y abre en abanico.
  type P = { m: THREE.Mesh; ang: number; i: number; lado: number };
  const plumas: P[] = [], alas: THREE.Group[] = [];
  const capas: [THREE.Material, number, number, number, number][] = [
    [M.larga, 12, 0.36, 1.75, 0], [M.media, 11, 0.31, 1.2, 0.07], [M.corta, 9, 0.27, 0.74, 0.14]];
  for (const lado of [-1, 1]) {
    const ala = new THREE.Group();
    ala.position.set(lado * 0.28, 0.35, 0);
    for (const [mat, n, w, l, z] of capas) for (let i = 0; i < n; i++) {
      const f = i / (n - 1), largo = l * (0.72 + 0.28 * Math.sin(f * 2.6 + 0.3));
      const m = new THREE.Mesh(geo(w, largo), mat);
      m.position.set(lado * f * 0.85, f * 0.42, z + i * 0.004);
      plumas.push({ m, ang: (-152 + f * 132) * (Math.PI / 180), i, lado });
      ala.add(m);
    }
    alas.push(ala); ave.add(ala);
  }
  // Cola
  const cola: P[] = [];
  for (let i = 0; i < 11; i++) {
    const c = i - 5, m = new THREE.Mesh(geo(0.4, 2.5 - Math.abs(c) * 0.17), i % 2 ? M.cola1 : M.cola2);
    m.position.set(c * 0.05, -0.45, -0.1 - Math.abs(c) * 0.012);
    cola.push({ m, ang: Math.PI + c * 0.17, i, lado: 1 }); ave.add(m);
  }
  // Pecho: escamas de plumas pequeñas, fila sobre fila
  const filas = 9, escamas: THREE.Matrix4[] = [], tonos: THREE.Color[] = [];
  const o = new THREE.Object3D(), pal = ['#f0147f', '#ff5a1f', '#ffc812', '#00c9b7', '#7a35e8'];
  for (let f = 0; f < filas; f++) {
    const y = f / (filas - 1), ancho = 0.1 + Math.sin(0.35 + y * 2.35) * 0.4, n = 3 + Math.round(ancho * 9);
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
      o.position.set(u * ancho, -0.55 + y * 1.25 + Math.abs(u) * 0.06, 0.24 + f * 0.018 - Math.abs(u) * 0.12);
      o.rotation.set(0, u * 0.7, Math.PI + u * 0.35); o.scale.set(0.24, 0.4, 1); o.updateMatrix();
      escamas.push(o.matrix.clone()); tonos.push(new THREE.Color(pal[f % pal.length]));
    }
  }
  const matPecho = new THREE.MeshBasicMaterial({ map: pluma(['#ffffff', '#e8dcff', '#ffffff'], false), alphaTest: 0.5, side: THREE.DoubleSide });
  const pecho = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), matPecho, escamas.length);
  escamas.forEach((e, i) => { pecho.setMatrixAt(i, e); pecho.setColorAt(i, tonos[i]); });
  ave.add(pecho);

  // Cabeza pintada como máscara, con penacho
  const cabeza = new THREE.Group(); cabeza.position.set(0, 0.86, 0.45);
  const cresta: P[] = [];
  for (let i = 0; i < 9; i++) {
    const c = i - 4, m = new THREE.Mesh(geo(0.24, 0.95 - Math.abs(c) * 0.07), [M.larga, M.media, M.corta][i % 3]);
    m.position.set(c * 0.045, 0.12, -0.05 - Math.abs(c) * 0.008);
    cresta.push({ m, ang: -c * 0.27, i, lado: 1 }); cabeza.add(m);
  }
  const cara = textura(512, 512, (c) => {
    c.lineJoin = 'round'; c.strokeStyle = TINTA;
    const p = (d: string, col: string, w = 14) => { const q = new Path2D(d); c.fillStyle = col; c.fill(q); c.lineWidth = w; c.stroke(q); };
    p('M256 40 C380 40 460 130 450 250 C442 350 350 410 256 440 C162 410 70 350 62 250 C52 130 132 40 256 40Z', '#f0147f');
    p('M256 62 C300 110 300 170 256 230 C212 170 212 110 256 62Z', '#ffc812', 10);
    for (const s of [0, 1]) {
      c.save(); if (s) { c.translate(512, 0); c.scale(-1, 1); }
      p('M84 210 C100 110 220 130 242 250 C200 340 100 320 84 210Z', '#00c9b7', 12);
      const circ = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
      circ(164, 226, 56, TINTA); circ(164, 226, 47, '#fff'); circ(170, 230, 32, '#ff5a1f'); circ(172, 230, 21, TINTA); circ(162, 218, 8, '#fff');
      p('M88 172 C130 118 200 130 236 196 C190 164 140 158 88 172Z', '#ffc812', 10);
      for (let i = 0; i < 4; i++) circ(104 + i * 27, 330 + i * 18, 9, '#fff');
      c.restore();
    }
    p('M256 226 C318 250 330 330 256 500 C182 330 194 250 256 226Z', '#ffc812');
    p('M256 226 C292 250 296 320 256 400 C216 320 220 250 256 226Z', '#ff5a1f', 8);
    c.fillStyle = TINTA; for (const x of [232, 280]) { c.beginPath(); c.ellipse(x, 296, 6, 13, 0, 0, 7); c.fill(); }
  });
  cabeza.add(new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: cara, alphaTest: 0.5, side: THREE.DoubleSide })));
  ave.add(cabeza);

  // Sol de carroza
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: tiempo, uE: { value: 0 }, c1: { value: vec('#ffc812') }, c2: { value: vec('#ff5a1f') }, c3: { value: vec('#f0147f') } },
    vertexShader: 'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p; uniform float uT,uE; uniform vec3 c1,c2,c3;
      void main(){ float r=length(p)/max(uE,.001), a=atan(p.y,p.x);
        float k=fract(a/6.28318*12.+uT*.08), k2=fract(a/6.28318*12.-uT*.05);
        float punta=.62+.34*(1.-abs(k*2.-1.)), aa=fwidth(r)*1.5;
        float d=1.-smoothstep(punta-aa,punta,r);
        vec3 c=k<.5?c1:c2; c=mix(c,k2<.5?c3:c1,step(r,.5)); c=mix(c,c2,step(r,.34)*step(.5,k));
        gl_FragColor=vec4(c,d); }`,
  }));
  sol.position.set(0, 0.35, -0.7); sol.renderOrder = -1;
  grupo.add(sol);

  // Cola gigante: tres vueltas de plumas que se abren detrás al tocar el ave
  const rueda = new THREE.Group(), radios: P[] = []; rueda.position.set(0, 0.1, -0.35); rueda.visible = false;
  [[25, 3.1, 0.5, 2.55], [22, 2.45, 0.46, 2.45], [17, 1.8, 0.4, 2.3]].forEach(([n, l, w, abre], k) => {
    const g = geo(w, l), mat = [M.cola1, M.cola2, M.media][k];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(g, mat); m.position.z = k * 0.07 + (i % 2) * 0.02;
      radios.push({ m, ang: ((i / (n - 1)) * 2 - 1) * abre, i: k, lado: 1 }); rueda.add(m);
    }
  });
  ave.add(rueda);

  // Plumas que va soltando
  const sueltas = new Confeti(110, new THREE.PlaneGeometry(0.17, 0.62), new THREE.MeshBasicMaterial({ map: M.larga.map, alphaTest: 0.5, side: THREE.DoubleSide }), 1.5);
  if (conVuelo) grupo.add(sueltas.malla);
  const TONOS = ['#ffffff', '#ffd0f0', '#c8fff4', '#fff2b0'], pos = new THREE.Vector3(), tan = new THREE.Vector3();
  let toque = 99, posada = false;

  const show: Espectaculo = {
    grupo, llegada: conVuelo ? 3.5 : 0,
    tocar() {
      if (!posada) return;
      if (toque > 4.6) toque = 0; else if (toque > 0.9) toque = 0.9;   // tocar otra vez la mantiene abierta
      sueltas.lanzar(26, 0, 0.4, 7, TONOS, 0.6);
    },
    actualizar(t, dt, fase) {
      tiempo.value = t;
      const llega = show.llegada!, tp = t - llega;               // tp: segundos desde que se posó
      if (t <= dt * 1.5) { toque = 99; posada = false; sueltas.limpiar(); }
      if (tp >= 0 && !posada) { posada = true; if (conVuelo) sueltas.lanzar(30, 0, 0.4, 7, TONOS); }
      toque += dt;
      const vuela = conVuelo ? 1 - suave(tp / 0.7 + 0.5) : 0;
      const compas = fase * Math.PI, w = compas, golpe = Math.exp(-5 * (fase - Math.floor(fase)));
      const abre = conVuelo ? 1 : rebote((t - 0.45) / 1.3), sale = conVuelo ? 1 : rebote(t / 1.1);
      (sol.material as THREE.ShaderMaterial).uniforms.uE.value = rebote((tp - (conVuelo ? 0 : 0.25)) / 1) * (0.94 + 0.09 * golpe);

      // Baile: se mece un golpe a cada lado y rebota en el bombo
      const baila = suave(tp / 0.8), y = 0.45 + (conVuelo ? 0 : (1 - suave(t / 0.9)) * -1.2) - golpe * 0.13 * baila + Math.sin(w) * -0.05;
      ave.scale.setScalar(Math.max(0.001, sale * (1 + golpe * 0.035 * baila)));
      ave.position.set(Math.sin(compas) * 0.2 * baila, y, 0.2);
      ave.rotation.set(Math.sin(t * 0.7) * 0.1, Math.sin(compas / 2) * 0.34 * baila, Math.sin(compas) * -0.11 * baila);
      if (tp < 0) {
        const u = t / llega, k = 1 - (1 - u) ** 1.15;
        RUTA.getPoint(k, pos); RUTA.getTangent(k, tan);
        const q = 1 - suave((u - 0.8) / 0.2);
        ave.position.copy(pos);
        ave.rotation.set(-tan.y * 0.45 * q, tan.x * 0.8 * q, -tan.x * 0.75 * q);
        if (pos.z > -16 && Math.random() < dt * 16) sueltas.lanzar(1, pos.x, pos.y - 0.4, 1.2, TONOS, pos.z);
      } else if (conVuelo && Math.random() < dt * 0.7) sueltas.lanzar(1, Math.random() * 3 - 1.5, 0.9, 0.8, TONOS, 0.5);
      if (conVuelo) sueltas.actualizar(dt, t);

      alas.forEach((a, j) => {
        const s = j ? 1 : -1;
        a.rotation.set(0, -s * (0.12 + Math.sin(w - 0.5) * (0.4 + vuela * 0.35)), s * (Math.sin(w) * (0.2 + vuela * 0.22) - (1 - abre) * 0.9));
      });
      for (const { m, ang, i, lado } of plumas) {
        const cerrado = -2.75, a = cerrado + (ang - cerrado) * limitar(abre, 0, 1.15) + Math.sin(w - 0.7 - i * 0.13) * 0.09;
        m.rotation.z = lado * a;
      }
      // Cola gigante
      const r = toque < 5 ? rebote(toque / 0.9) * (1 - suave((toque - 4) / 0.8)) : 0;
      rueda.visible = r > 0.001;
      if (rueda.visible) for (const { m, ang, i: k } of radios) {
        m.rotation.z = Math.PI + (ang - Math.PI * Math.sign(ang || 1)) * r + Math.sin(compas * 2 - Math.abs(ang) * 2 - k) * 0.03;
        m.scale.setScalar(Math.max(0.001, r * (1 + 0.07 * golpe * (k + 1) * 0.6)));
      }
      for (const { m, ang, i } of cola) m.rotation.z = Math.PI + (ang - Math.PI) * abre * (1 + golpe * 0.18 * baila) + Math.sin(compas - i * 0.35) * 0.07;
      for (const { m, ang, i } of cresta) m.rotation.z = ang * abre * (1 + golpe * 0.25) + Math.sin(t * 2.7 - i * 0.4) * 0.05;
      cabeza.rotation.set(golpe * 0.2 * baila, Math.sin(compas / 2) * 0.25, Math.sin(compas) * 0.13);
    },
  };
  return show;
}
