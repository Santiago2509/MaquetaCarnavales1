import * as THREE from 'three';
import { crearPolvo } from './particulas';
import { textura, pluma, TINTA } from '../texturas';
import { rebote, type Espectaculo } from './tipos';

const C = ['#f0147f', '#ffc812', '#00c9b7', '#ff5a1f', '#7a35e8', '#a4e01a', '#1f8bff', '#ffffff'];
/** Anillo de tapete de tiza: n pétalos por vuelta, con contorno y puntos. */
function anillo(r0: number, r1: number, n: number, tonos: number[]) {
  return textura(1024, 1024, (c) => {
    c.translate(512, 512);
    const R0 = r0 * 505, R1 = r1 * 505, h = R1 - R0, m = R0 + h / 2;
    c.fillStyle = C[tonos[0]]; c.beginPath(); c.arc(0, 0, R1, 0, 7); c.arc(0, 0, R0, 0, 7, true); c.fill();
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate((i / n) * Math.PI * 2);
      const w = (Math.PI * m) / n;
      const p = (k: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -R0 - h * 0.04); c.bezierCurveTo(w * 1.25 * k, -m, w * 0.7 * k, -R1 + h * (1 - k) * 0.6, 0, -R1 + h * (1 - k) * 0.7 + 8); c.bezierCurveTo(-w * 0.7 * k, -R1 + h * (1 - k) * 0.6, -w * 1.25 * k, -m, 0, -R0 - h * 0.04); c.fill(); };
      p(1, TINTA); p(0.88, C[tonos[1 + (i % 2)]]); p(0.55, C[tonos[3]]); p(0.28, C[7]);
      c.rotate(Math.PI / n); c.fillStyle = C[7]; c.beginPath(); c.arc(0, -R1 + h * 0.16, Math.min(w * 0.28, h * 0.12), 0, 7); c.fill();
      c.restore();
    }
    c.strokeStyle = C[7]; c.lineWidth = 9; for (const r of [R1 - 4, R0 + 4]) if (r > 6) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    // grano de tiza
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.55})`; const s = 1 + Math.random() * 3; c.fillRect(Math.random() * 1024 - 512, Math.random() * 1024 - 512, s, s); }
  });
}

/** 28 de diciembre: un tapete de tiza se pinta solo y se levanta por capas. */
export function crearTapete(): Espectaculo {
  const grupo = new THREE.Group(), piso = new THREE.Group();
  piso.rotation.x = -1.02; piso.position.y = -0.35; grupo.add(piso);
  const capas = ([[0.72, 1, 20, [4, 0, 3, 1]], [0.44, 0.74, 14, [1, 2, 6, 5]], [0.2, 0.47, 10, [0, 1, 3, 4]], [0, 0.23, 8, [2, 4, 0, 1]]] as const).map(([a, b, n, t], i) => {
    const u = { mapa: { value: anillo(a, b, n, [...t]) }, e: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 4.7), new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, uniforms: u, depthWrite: false,
      vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u; uniform sampler2D mapa; uniform float e; void main(){ vec2 p=u*2.-1.; float a=atan(p.x,p.y)/6.28318+.5;
        float borde=a+.05*sin(length(p)*60.); vec4 c=texture2D(mapa,u); float v=smoothstep(borde-.02,borde+.02,e*1.1);
        gl_FragColor=vec4(c.rgb,c.a*v);
        #include <colorspace_fragment>
      }`,
    }));
    m.renderOrder = i; piso.add(m); return { m, u };
  });
  // Flores que brotan alrededor
  const mats = [['#f0147f', '#ffc812', '#ff5a1f'], ['#00c9b7', '#ffffff', '#1f8bff'], ['#ffc812', '#ff5a1f', '#f0147f']].map((c) => new THREE.MeshBasicMaterial({ map: pluma(c), alphaTest: 0.5, side: THREE.DoubleSide }));
  const geo = new THREE.PlaneGeometry(0.22, 0.5).translate(0, 0.3, 0), centro = new THREE.CircleGeometry(0.13, 20);
  const flores = Array.from({ length: 10 }, (_, i) => {
    const f = new THREE.Group(), a = (i / 10) * 6.283 + 0.3;
    for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(geo, mats[i % 3]); p.rotation.z = (k / 9) * 6.283; p.position.z = (k % 2) * 0.02; f.add(p); }
    const c = new THREE.Mesh(centro, new THREE.MeshBasicMaterial({ color: i % 3 === 2 ? '#7a35e8' : '#ffc812' })); c.position.z = 0.05; f.add(c);
    f.position.set(Math.cos(a) * 2.05, -0.1 + Math.sin(a) * 1.07, -Math.sin(a) * 1.7 + 0.7); grupo.add(f); return f;
  });
  const polvo = crearPolvo(130, C.slice(0, 7), { radio: 2.6, tam: 0.8, ciclo: 4, plano: 0.9 });
  polvo.malla.renderOrder = 8; polvo.malla.position.y = -0.4; grupo.add(polvo.malla);
  return {
    grupo,
    actualizar(t) {
      polvo.tiempo.value = t;
      capas.forEach(({ m, u }, i) => {
        u.e.value = Math.min(1, Math.max(0, (t - i * 0.25) / 1.4));
        const alza = rebote((t - 1.8 - i * 0.12) / 1.4);
        m.position.z = i * (0.01 + alza * (0.36 + Math.sin(t * 1.8 - i * 0.7) * 0.07));
        m.rotation.z = (i % 2 ? -1 : 1) * t * 0.22;
      });
      flores.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, rebote((t - 1.4 - i * 0.09) / 1))); f.rotation.z = t * (i % 2 ? 0.7 : -0.7); });
    },
  };
}
