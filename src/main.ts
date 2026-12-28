import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource-variable/outfit';
import './estilos.css';
import * as THREE from 'three';
import { ESCENAS } from './espectaculos';
import { crearAve } from './espectaculos/ave';
import { suave, type Espectaculo } from './espectaculos/tipos';
import { Confeti } from './confeti';
import { Letrero } from './letrero';
import { Seguidor } from './seguidor';
import { crearDetector, enEspanol, type Caja } from './detector';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const video = $<HTMLVideoElement>('video'), lienzo = $<HTMLCanvasElement>('lienzo'), aviso = $('aviso');
type Vista = 'inicio' | 'camara' | 'demo';
let vista: Vista = 'inicio';

// ---------- Escena 3D ----------
const DIST = 10, ALTO = 2 * DIST * Math.tan((25 * Math.PI) / 180); // unidades visibles de arriba a abajo
const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
const mundo = new THREE.Scene(), ojo = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
ojo.position.z = DIST;
const confeti = new Confeti(), letrero = new Letrero(), raiz = new THREE.Group();
mundo.add(raiz, confeti.malla, letrero.grupo);
const ancho = () => ALTO * ojo.aspect;
function ajustar() {
  render.setSize(innerWidth, innerHeight, false);
  ojo.aspect = innerWidth / innerHeight; ojo.updateProjectionMatrix();
}
addEventListener('resize', ajustar); ajustar();

const portada = crearAve();
mundo.add(portada.grupo);

// Cada escena se construye la primera vez que se usa.
const hechos = new Map<number, Espectaculo>();
let elegida = 0, show: Espectaculo | null = null, tShow = 0, saliendo = 0;

// ---------- Ancla: dónde está pegada la animación (píxeles de pantalla) ----------
const ancla = { x: 0, y: 0, tam: 200 }, meta = { x: 0, y: 0, tam: 200 };
let clase = '', perdido = 0;

function aparecer(x: number, y: number, tam: number, texto: string) {
  Object.assign(meta, { x, y, tam }); Object.assign(ancla, meta);
  if (!hechos.has(elegida)) hechos.set(elegida, ESCENAS[elegida].crear());
  raiz.clear(); show = hechos.get(elegida)!; raiz.add(show.grupo);
  tShow = 0; saliendo = 0; perdido = 0;
  document.body.dataset.activo = '';
  const e = ESCENAS[elegida], p = aMundo(x, y);
  confeti.lanzar(170, p.x, p.y, 9, e.confeti);
  letrero.mostrar(e.letrero, ancho(), ALTO * 0.29);
  aviso.textContent = texto;
  setTimeout(() => { if (aviso.textContent === texto) aviso.textContent = ''; }, 2600);
}
function buscar() {
  if (show && !saliendo) saliendo = 0.001;
  clase = ''; candidata = null; quieto = null;
  delete document.body.dataset.activo;
  aviso.textContent = vista === 'camara' ? 'Apunta a algo y quédate quieto' : 'Toca la pantalla para soltar la fiesta';
}
const aMundo = (x: number, y: number) => ({ x: (x / innerWidth - 0.5) * ancho(), y: (0.5 - y / innerHeight) * ALTO });

// ---------- Video <-> pantalla (el video llena la pantalla recortando sobrantes) ----------
let espejo = false;
function encaje() {
  const s = Math.max(innerWidth / video.videoWidth, innerHeight / video.videoHeight);
  return { s, dx: (innerWidth - video.videoWidth * s) / 2, dy: (innerHeight - video.videoHeight * s) / 2 };
}
function aPantalla(x: number, y: number) { const { s, dx, dy } = encaje(), X = x * s + dx; return { x: espejo ? innerWidth - X : X, y: y * s + dy }; }
function aVideo(x: number, y: number) { const { s, dx, dy } = encaje(); return { x: ((espejo ? innerWidth - x : x) - dx) / s, y: (y - dy) / s }; }

// ---------- Cámara ----------
let flujo: MediaStream | null = null, lado: 'environment' | 'user' = 'environment', pedido = 0;
async function abrirCamara() {
  const yo = ++pedido;
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'SinCamara');
  apagarCamara();
  const nuevo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: lado }, width: { ideal: 1280 }, height: { ideal: 720 } } });
  if (yo !== pedido) { nuevo.getTracks().forEach((t) => t.stop()); return false; }
  flujo = nuevo;
  espejo = flujo.getVideoTracks()[0].getSettings().facingMode === 'user';
  video.classList.toggle('espejo', espejo);
  video.srcObject = flujo; await video.play();
  return true;
}
function apagarCamara() { flujo?.getTracks().forEach((t) => t.stop()); flujo = null; video.srcObject = null; }
function mensajeError(e: unknown) {
  const n = (e as Error)?.name;
  if (n === 'NotAllowedError') return 'El navegador no dio permiso para la cámara. Actívalo en los ajustes del sitio y vuelve a intentar, o prueba sin cámara.';
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'No encontramos una cámara en este dispositivo. Puedes probar sin cámara.';
  if (n === 'NotReadableError') return 'Otra aplicación está usando la cámara. Ciérrala y vuelve a intentar.';
  return 'La cámara solo se puede abrir desde una dirección https. Mientras tanto, prueba sin cámara.';
}

// ---------- Reconocer y seguir ----------
let detectar: Awaited<ReturnType<typeof crearDetector>> | null = null, cargando: Promise<void> | null = null;
let candidata: { c: Caja; desde: number; visto: number } | null = null, quieto: { desde: number; x: number; y: number } | null = null, ultimaDet = 0, ultimoSeg = 0, ultimoVideo = -1;
const seguidor = new Seguidor();
const cerca = (a: Caja, b: { x: number; y: number }, k = 0.6) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(a.w, a.h) * k;
const cargarDetector = () => cargando ??= crearDetector().then((d) => { detectar = d; }, (e) => { console.warn('Sin reconocimiento automático:', e); cargando = null; });

function mirar(ms: number, dt: number) {
  if (!video.videoWidth || video.readyState < 2 || video.currentTime === ultimoVideo) return;
  const activo = show && !saliendo;
  if (activo && ms - ultimoSeg > 30) {
    ultimoSeg = ms; ultimoVideo = video.currentTime;
    seguidor.leer(video);
    const p = seguidor.seguir();
    if (p) { Object.assign(meta, aPantalla(p.x, p.y)); perdido = Math.max(0, perdido - dt * 2); }
    else perdido += 0.04;
    if (perdido > 1.6) return buscar();
  }
  // Buscando mira seguido; ya pegado, solo corrige de vez en cuando.
  if (saliendo || ms - ultimaDet < (activo ? 700 : 160)) return;
  ultimaDet = ms; ultimoVideo = video.currentTime;
  const cajas = detectar?.(video, ms) ?? [];
  if (activo) {
    if (!clase) return;
    const c = cajas.find((b) => b.clase === clase && cerca(b, aVideo(meta.x, meta.y)));
    if (c) { Object.assign(meta, aPantalla(c.x, c.y), { tam: Math.max(c.w, c.h) * encaje().s }); seguidor.leer(video); seguidor.fijar(c.x, c.y); perdido = 0; }
    return;
  }
  // El objeto más centrado y claro (la mesa no: casi siempre está debajo de lo que interesa), si se mantiene medio segundo en la mira
  const centro = aVideo(innerWidth / 2, innerHeight * 0.44), radio = innerWidth / 2 / encaje().s;
  const lejos = (b: Caja) => Math.hypot(b.x - centro.x, b.y - centro.y) / radio;
  const c = cajas.filter((b) => lejos(b) < 1 && b.clase !== 'dining table').sort((a, b) => b.nota - lejos(b) * 0.5 - (a.nota - lejos(a) * 0.5))[0];
  // El detector duda y parpadea: se le perdona un rato sin ver el objeto o que le cambie el nombre.
  if (c && candidata && cerca(c, candidata.c)) { candidata.c = c; candidata.visto = ms; }
  else if (c) candidata = { c, desde: ms, visto: ms };
  else if (candidata && ms - candidata.visto > 1000) candidata = null;
  if (c && candidata && ms - candidata.desde > 500) {
    const p = aPantalla(c.x, c.y);
    seguidor.leer(video); seguidor.fijar(c.x, c.y);
    aparecer(p.x, p.y, Math.max(c.w, c.h) * encaje().s, c.nota > 0.55 ? `¡Encontramos ${enEspanol(c.clase)}!` : '');
    clase = c.clase;
    return;
  }
  // Nada conocido: si la cámara se queda quieta mirando lo mismo, también arranca ("a lo que sea").
  seguidor.leer(video);
  const q = quieto && seguidor.seguir();
  if (!quieto || !q || Math.hypot(q.x - quieto.x, q.y - quieto.y) > radio * 0.35) {
    seguidor.fijar(centro.x, centro.y); quieto = { desde: ms, x: centro.x, y: centro.y };
  } else if (!candidata && ms - quieto.desde > 2200) {
    const p = aPantalla(q.x, q.y);
    aparecer(p.x, p.y, 220, '');
  }
}

// ---------- Botones ----------
function entrar(v: Vista) {
  vista = v; document.body.dataset.vista = v; portada.grupo.visible = v === 'inicio';
  confeti.limpiar(); letrero.limpiar(); raiz.clear(); show = null; saliendo = 0;
  if (v === 'inicio') { apagarCamara(); pedido++; delete document.body.dataset.activo; } else buscar();
}
$('abrir').onclick = async () => {
  const b = $<HTMLButtonElement>('abrir'), err = $('error');
  b.disabled = true; b.textContent = 'Abriendo…'; err.hidden = true;
  try {
    if (await abrirCamara()) {
      entrar('camara');
      cargarDetector().then(() => { quieto = null; }); // recién cargado, primero intenta reconocer
    }
  } catch (e) { apagarCamara(); err.textContent = mensajeError(e); err.hidden = false; }
  b.disabled = false; b.textContent = 'Abrir la cámara';
};
$('sin-camara').onclick = () => {
  entrar('demo');
  aparecer(innerWidth / 2, innerHeight * 0.46, 220, 'Toca donde quieras para repetir');
};
$('cerrar').onclick = () => entrar('inicio');
$('girar').onclick = async () => {
  const antes = lado; lado = lado === 'user' ? 'environment' : 'user';
  buscar();
  try { await abrirCamara(); } catch {
    lado = antes;
    try { await abrirCamara(); aviso.textContent = 'No se pudo cambiar de cámara'; }
    catch (e) { entrar('inicio'); $('error').textContent = mensajeError(e); $('error').hidden = false; }
  }
};
lienzo.addEventListener('pointerup', (e) => {
  if (vista === 'inicio') return;
  clase = '';
  if (vista === 'camara') {
    if (!video.videoWidth) return;
    const p = aVideo(e.clientX, e.clientY); seguidor.leer(video); seguidor.fijar(p.x, p.y);
  }
  aparecer(e.clientX, e.clientY, 220, '');
});
$('escenas').append(...ESCENAS.map((e, i) => {
  const b = document.createElement('button');
  b.textContent = e.nombre; b.style.setProperty('--c', e.color); b.style.setProperty('--t', e.texto);
  b.setAttribute('aria-pressed', String(i === 0));
  b.onclick = () => {
    elegida = i;
    [...$('escenas').children].forEach((h, j) => h.setAttribute('aria-pressed', String(i === j)));
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    if (show && !saliendo) aparecer(meta.x, meta.y, meta.tam, '');
    else if (vista === 'demo') aparecer(innerWidth / 2, innerHeight * 0.46, 220, '');
  };
  return b;
}));
$('foto').onclick = () => {
  const c = document.createElement('canvas'), x = c.getContext('2d')!;
  c.width = lienzo.width; c.height = lienzo.height;
  if (vista === 'camara' && video.videoWidth) {
    const { s, dx, dy } = encaje(), k = c.width / innerWidth;
    x.save(); if (espejo) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(video, dx * k, dy * k, video.videoWidth * s * k, video.videoHeight * s * k); x.restore();
  } else { x.fillStyle = '#5b2bd0'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#3a1794'; x.fillRect(0, c.height * 0.58, c.width, c.height); }
  render.render(mundo, ojo); x.drawImage(lienzo, 0, 0);
  const d = $('destello'); d.classList.remove('ya'); void d.offsetWidth; d.classList.add('ya');
  c.toBlob(async (b) => {
    if (!b) return;
    const f = new File([b], 'carnaval-en-vivo.jpg', { type: 'image/jpeg' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/jpeg', 0.92);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && flujo) video.play().catch(() => {}); });

// ---------- Bucle ----------
let antes = performance.now(), t = 0;
render.setAnimationLoop((ms) => {
  const dt = Math.min(0.05, Math.max(0, (ms - antes) / 1000)); antes = ms; t += dt;
  if (vista === 'inicio') {
    portada.actualizar(t, dt);
    const lado = innerWidth >= 800;
    portada.grupo.position.set(lado ? ancho() * 0.23 : 0, lado ? 0.2 : ALTO * 0.2, 0);
    portada.grupo.scale.setScalar(lado ? Math.min(1.45, ancho() / 9.5) : Math.min(1.1, ancho() / 5));
    confeti.llover(dt, ancho(), ALTO, ESCENAS[0].confeti, 8);
  }
  if (vista === 'camara') mirar(ms, dt);
  if (show) {
    tShow += dt; show.actualizar(tShow, dt);
    const k = 1 - Math.exp(-14 * dt);
    ancla.x += (meta.x - ancla.x) * k; ancla.y += (meta.y - ancla.y) * k; ancla.tam += (meta.tam - ancla.tam) * k * 0.3;
    const p = aMundo(ancla.x, ancla.y), cabe = Math.min(1.25, ancho() / 4.7);
    let s = cabe * Math.min(1.15, Math.max(0.75, (ancla.tam / innerHeight) * 2.4));
    if (saliendo) { saliendo += dt; s *= 1 - suave(saliendo / 0.35); if (saliendo > 0.35) { raiz.clear(); show = null; saliendo = 0; } }
    raiz.position.set(p.x, p.y, 0); raiz.scale.setScalar(Math.max(0.001, s));
    if (show) confeti.llover(dt, ancho() * 1.2, ALTO, ESCENAS[elegida].confeti, ESCENAS[elegida].lluvia);
  }
  confeti.actualizar(dt, t); letrero.actualizar(dt);
  render.render(mundo, ojo);
});
document.fonts.load("150px 'Bowlby One'");
