import * as THREE from 'three';
import { vec } from '../texturas';
import { suave, type Espectaculo } from './tipos';

/** 5 de enero: cae la noche sobre la cámara y la pintura se vuelve cintas de luz. */
export function crearNegros(): Espectaculo {
  const grupo = new THREE.Group(), tiempo = { value: 0 }, entra = { value: 0 };
  const noche = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { e: entra },
    vertexShader: 'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p; uniform float e; void main(){float r=length(p); gl_FragColor=vec4(.05,.01,.13,e*(.35+.55*smoothstep(.5,3.4,r)));}',
  }));
  noche.position.z = -1.6; noche.renderOrder = -5; grupo.add(noche);

  const colores = ['#ff2f92', '#ffc812', '#19e6d3', '#ff6a1f', '#9a5bff', '#b8ff2e', '#ff2f92', '#ffe27a', '#37b6ff'];
  colores.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 220, 1), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uT: tiempo, e: entra, c: { value: vec(c) }, k: { value: i } },
      vertexShader: `uniform float uT,k,e; varying vec2 u;
        vec3 curva(float q){ float r=1.25+.55*sin(q*.63+k*1.7)+.12*k*.5;
          return vec3(cos(q+k*.7)*r, sin(q*1.31+k)*r*1.15+.2, sin(q*.9+k*2.)*1.1); }
        void main(){ u=uv; float dir=mod(k,2.)<.5?1.:-1.; float q=dir*(uT*(1.5+.13*k)-(1.-uv.x)*3.9*e);
          vec3 a=curva(q), b=curva(q+.01*dir); vec2 t=normalize(b.xy-a.xy+1e-5);
          float w=(.06+.3*pow(uv.x,2.))*e*(1.-pow(uv.x,14.)); a.xy+=vec2(-t.y,t.x)*(uv.y-.5)*w*2.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.); }`,
      fragmentShader: `varying vec2 u; uniform vec3 c; void main(){ float d=abs(u.y-.5)*2.;
        float brillo=pow(1.-d,1.6), nucleo=smoothstep(.45,0.,d); float cola=pow(u.x,1.5)*smoothstep(1.,.985,u.x);
        gl_FragColor=vec4(mix(c,vec3(1.),nucleo*.75*u.x),(brillo+nucleo*.5)*cola); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 3; grupo.add(m);
  });

  // Chispas y salpicaduras que suben
  const n = 260, p = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p.set([Math.random() * 6.283, Math.random(), Math.random()], i * 3); vec(colores[i % 9]).toArray(col, i * 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 3));
  const px = { value: 1 }, chispas = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: tiempo, e: entra, px },
    vertexShader: `attribute vec3 col; uniform float uT,e,px; varying vec4 vC; void main(){ float v=fract(uT*(.13+.2*position.z)+position.y);
      float a=position.x+v*2.2, r=.3+v*2.4*(.5+position.z*.7); vec3 q=vec3(cos(a)*r, v*4.4-1.9, sin(a)*r*.6);
      vec4 m=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=(3.+position.z*9.)*px;
      vC=vec4(col,e*sin(v*3.14)*(.6+.4*sin(uT*9.+position.x*20.))); }`,
    fragmentShader: 'varying vec4 vC; void main(){float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.); gl_FragColor=vec4(mix(vC.rgb,vec3(1.),a*a),a*vC.a);}',
  }));
  chispas.frustumCulled = false; chispas.renderOrder = 4; grupo.add(chispas);
  chispas.onBeforeRender = (r) => { px.value = r.getPixelRatio() * 1.6; };

  // Ondas de tambor
  const onda = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: tiempo, e: entra, a: { value: vec('#ff2f92') }, b: { value: vec('#19e6d3') } },
    vertexShader: 'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p; uniform float uT,e; uniform vec3 a,b; void main(){ float r=length(p)+.02*sin(atan(p.y,p.x)*16.+uT*3.), s=0.; vec3 c=vec3(0.);
      for(int i=0;i<3;i++){ float f=fract(uT*.55+float(i)/3.), w=smoothstep(.022,0.,abs(r-f*.95))*(1.-f)*smoothstep(.04,.2,f); s+=w; c+=w*(i==1?b:a);} gl_FragColor=vec4(c/max(s,.001),min(s,1.)*e);}`,
  }));
  onda.renderOrder = 2; onda.position.z = -0.4; grupo.add(onda);
  return { grupo, actualizar(t) { tiempo.value = t; entra.value = suave(t / 1.2); } };
}
