import * as THREE from 'three';
import { nube, vec } from '../texturas';

let mapa: THREE.Texture | undefined;
/** Bocanadas de talco o tiza en la GPU: explotan, se abren, suben y se repiten. */
export function crearPolvo(n: number, colores: string[], op: { radio: number; tam: number; ciclo: number; plano?: number }) {
  const g = new THREE.BufferGeometry(), dir = new Float32Array(n * 3), dato = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const paleta = colores.map(vec);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, z = Math.random() * 1.6 - 0.6, r = Math.sqrt(Math.max(0, 1 - z * z)), f = 0.25 + Math.random() * 0.75;
    dir.set([Math.cos(a) * r * f, (op.plano ? Math.abs(z) * op.plano : z) * f, Math.sin(a) * r * f], i * 3);
    dato.set([(i % 4) / 4, Math.random(), 0.5 + Math.random()], i * 3);
    paleta[(Math.random() * paleta.length) | 0].toArray(col, i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(dir, 3));
  g.setAttribute('dato', new THREE.BufferAttribute(dato, 3));
  g.setAttribute('col', new THREE.BufferAttribute(col, 3));
  const u = { uT: { value: 0 }, uR: { value: op.radio }, uTam: { value: op.tam }, uC: { value: op.ciclo }, uPx: { value: 1 }, mapa: { value: mapa ??= nube() } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute vec3 dato,col; uniform float uT,uR,uTam,uC,uPx; varying vec4 vC; varying float vG;
      void main(){ float t0=uT-dato.x*uC*step(uC*.999,uT+uC*(1.-dato.x)), v=mod(t0,uC)/uC;
        float s=v*uC, e=1.-exp(-s*2.6);
        vec3 p=position*uR*e; p.y+=s*s*.045; p.x+=sin(s*1.3+dato.y*6.)*.12*s;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=uTam*dato.z*(.35+e*.9)*uPx/-mv.z;
        vC=vec4(col,smoothstep(0.,.04,v)*pow(1.-v,1.4)*step(0.,t0)); vG=dato.y*6.28+s*.3; }`,
    fragmentShader: `uniform sampler2D mapa; varying vec4 vC; varying float vG;
      void main(){ vec2 q=gl_PointCoord-.5; float c=cos(vG),s=sin(vG); q=mat2(c,-s,s,c)*q+.5;
        float a=texture2D(mapa,q).a*vC.a; if(a<.01)discard; gl_FragColor=vec4(vC.rgb,a); }`,
  }));
  m.frustumCulled = false;
  const tam = new THREE.Vector2();
  m.onBeforeRender = (r) => { r.getDrawingBufferSize(tam); u.uPx.value = tam.y / (2 * Math.tan((25 * Math.PI) / 180)); };
  return { malla: m, tiempo: u.uT };
}
