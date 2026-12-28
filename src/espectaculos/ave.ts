import * as THREE from 'three';
import { pluma, textura, TINTA, vec } from '../texturas';
import { limitar, rebote, suave, type Espectaculo } from './tipos';

/** Ave de carroza: alas en tres capas, cola larga, penacho y sol giratorio detrás. */
export function crearAve(conSol = true): Espectaculo {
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
  if (conSol) grupo.add(sol);

  return {
    grupo,
    actualizar(t) {
      tiempo.value = t;
      const sale = rebote(t / 1.1), abre = rebote((t - 0.45) / 1.3), w = t * 3.4;
      (sol.material as THREE.ShaderMaterial).uniforms.uE.value = rebote((t - 0.25) / 1);
      ave.scale.setScalar(Math.max(0.001, sale));
      ave.position.set(Math.sin(t * 0.9) * 0.14, 0.45 + (1 - suave(t / 0.9)) * -1.2 - Math.sin(w) * 0.11, 0.2);
      ave.rotation.set(Math.sin(t * 0.7) * 0.1, Math.sin(t * 0.8) * 0.32, Math.sin(t * 0.9) * 0.05);
      alas.forEach((a, j) => {
        const s = j ? 1 : -1;
        a.rotation.set(0, -s * (0.12 + Math.sin(w - 0.5) * 0.4), s * (Math.sin(w) * 0.2 - (1 - abre) * 0.9));
      });
      for (const { m, ang, i, lado } of plumas) {
        const cerrado = -2.75, a = cerrado + (ang - cerrado) * limitar(abre, 0, 1.15) + Math.sin(w - 0.7 - i * 0.13) * 0.09;
        m.rotation.z = lado * a;
      }
      for (const { m, ang, i } of cola) m.rotation.z = Math.PI + (ang - Math.PI) * abre + Math.sin(t * 1.9 - i * 0.35) * 0.06;
      for (const { m, ang, i } of cresta) m.rotation.z = ang * abre + Math.sin(t * 2.7 - i * 0.4) * 0.05;
      cabeza.rotation.set(Math.sin(w + 0.6) * 0.08, Math.sin(t * 1.3) * 0.25, Math.sin(t * 1.7) * 0.1);
    },
  };
}
