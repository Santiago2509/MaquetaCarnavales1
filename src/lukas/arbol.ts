import * as THREE from 'three';

const cargador = new THREE.TextureLoader();
export function corteza(url: string) { const t = cargador.load(url); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; }

const VERT = 'attribute vec2 lado; varying vec2 u; varying float a; void main(){u=uv;a=lado.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/** Corteza real de la maqueta, redondeada con sombra de cilindro. */
const FRAG = `varying vec2 u; varying float a; uniform sampler2D m1,m2; uniform float mezcla, luz;
  float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
  void main(){ vec3 c1=texture2D(m1,u).rgb, c2=texture2D(m2,u*vec2(1.,.8)).rgb;
    float k=smoothstep(.35,.65,n(u*vec2(2.2,1.6)+3.)*.75+mezcla-.35); vec3 c=mix(c1,c2,k);
    float z=sqrt(max(0.,1.-a*a)), l=.38+.72*z-.3*a; c*=l*luz; float w=max(fwidth(a),.004); gl_FragColor=vec4(c,smoothstep(0.,w*2.,1.-abs(a))); }`;

/** Cinta gruesa que sigue una curva: tronco, ramas y raíces. Cada punto es [x, y, ancho]. */
export function cinta(p: [number, number, number][], m1: THREE.Texture, m2: THREE.Texture, orden: number, o: { mezcla?: number; luz?: number; nudos?: number; grano?: number } = {}) {
  const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), N = 90, A = 6, L = c.getLength();
  const pos: number[] = [], uv: number[] = [], lado: number[] = [], idx: number[] = [], max = Math.max(...p.map((q) => q[2])), g = o.grano ?? max, s = p[0][0] * 7 + p[0][1];
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = c.getPointAt(t), d = c.getTangentAt(t); d.z = 0; d.normalize();
    const bulto = (k: number) => 1 + (o.nudos ?? 0.13) * (Math.sin(t * L * 3.1 / max * 0.8 + s + k) * 0.6 + Math.sin(t * L * 6.7 / max * 0.7 + s * 2 + k * 3) * 0.4);
    for (let j = 0; j <= A; j++) { const a = (j / A) * 2 - 1, w = (q.z / 2) * bulto(a < 0 ? 0 : 2) * a; pos.push(q.x + d.y * w, q.y - d.x * w, 0); uv.push((a * q.z) / 2 / g + 0.5, (t * L) / g / 1.6); lado.push(a, 0); if (i && j) { const b = i * (A + 1) + j; idx.push(b, b - 1, b - A - 1, b - 1, b - A - 2, b - A - 1); } }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('lado', new THREE.Float32BufferAttribute(lado, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { m1: { value: m1 }, m2: { value: m2 }, mezcla: { value: o.mezcla ?? 0.5 }, luz: { value: o.luz ?? 1 } } }));
  m.renderOrder = orden; return m;
}
/** Bolita con volumen: semillas, frutas y gotas de pintura. */
export function bola(color: string, r: number, orden: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Color(color).convertLinearToSRGB() } },
    vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v;uniform vec3 c;void main(){float d=dot(v,v),z=sqrt(max(0.,1.-d)),l=max(0.,dot(vec3(v,z),normalize(vec3(-.5,.7,.7))));gl_FragColor=vec4(c*(.45+.7*l)+pow(l,24.)*.7,smoothstep(1.,.88,d));}' }));
  m.renderOrder = orden; m.visible = false; return m;
}
