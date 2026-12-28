import * as THREE from 'three';
import { crearPolvo } from './particulas';
import { pluma } from '../texturas';
import { rebote, type Espectaculo } from './tipos';

/** 6 de enero: talco, serpentinas y una corona de pétalos blancos. */
export function crearBlancos(): Espectaculo {
  const grupo = new THREE.Group();
  const polvo = crearPolvo(190, ['#ffffff', '#ffffff', '#ffffff', '#ffd3ea', '#cdf6ff'], { radio: 3.1, tam: 1.65, ciclo: 3.6 });
  polvo.malla.renderOrder = 5; grupo.add(polvo.malla);

  // Serpentinas: tiras de papel enrolladas que salen disparadas
  const tiempo = { value: 0 }, colores = ['#f0147f', '#ffc812', '#00c9b7', '#ffffff', '#ff5a1f', '#7a35e8', '#a4e01a'];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.11, 150, 1), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, // transparente solo para dibujarse encima del talco
      uniforms: { uT: tiempo, c: { value: new THREE.Color().setHex(parseInt(colores[i % 7].slice(1), 16), THREE.LinearSRGBColorSpace) }, a: { value: (i / 14) * 6.283 + 0.2 }, f: { value: Math.random() * 6 } },
      vertexShader: `uniform float uT,a,f; varying float s; varying float luz;
        void main(){ s=uv.x; float e=1.-exp(-max(uT-.1,0.)*2.2), q=s*24.+f-uT*1.6;
          vec3 d=vec3(cos(a),sin(a),.25); vec3 p=d*s*3.1*e; float r=(.07+.17*s)*e;
          vec3 n=vec3(-d.y,d.x,0.); p+=n*cos(q)*r; p.z+=sin(q)*r+.2; p.y-=s*s*.9*e; p+=n*sin(uT*1.4+s*3.+f)*.22*s;
          p+=vec3(d.x,d.y,0.)*position.y; luz=.72+.28*sin(q);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: 'uniform vec3 c; varying float s,luz; void main(){gl_FragColor=vec4(c*luz,1.);}',
    }));
    m.frustumCulled = false; m.renderOrder = 6; grupo.add(m);
  }
  // Corona de pétalos
  const petalo = new THREE.MeshBasicMaterial({ map: pluma(['#ffffff', '#ffe3f2', '#f0147f', '#ffc812'], false, '#f0147f'), alphaTest: 0.5, side: THREE.DoubleSide });
  const aros: THREE.Group[] = [];
  [[18, 1.35, 0.42], [14, 0.95, 0.36], [10, 0.6, 0.28]].forEach(([n, l, w], k) => {
    const g = new THREE.Group(), geo = new THREE.PlaneGeometry(w, l).translate(0, l / 2 + 0.45, 0);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, petalo); m.rotation.z = (i / n) * 6.283; m.position.z = -0.7 + k * 0.1 + (i % 2) * 0.03; g.add(m); }
    aros.push(g); grupo.add(g);
  });
  return {
    grupo,
    actualizar(t) {
      polvo.tiempo.value = t; tiempo.value = t;
      aros.forEach((a, k) => { a.rotation.z = t * (k % 2 ? -0.35 : 0.25); a.scale.setScalar(Math.max(0.001, rebote((t - 0.2 - k * 0.15) / 1.2) * (1 + Math.sin(t * 3 - k) * 0.05))); });
    },
  };
}
