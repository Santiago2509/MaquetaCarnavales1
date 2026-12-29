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
import { CANCION } from './musica';
import { Ritmo } from './ritmo';
import { Grabador } from './grabador';
import { Pintica } from './espectaculos/pintica';
import { crearCaras } from './cara';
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
const confeti = new Confeti(), letrero = new Letrero(), ritmo = new Ritmo(), grabador = new Grabador(), raiz = new THREE.Group();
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
let elegida = 0, show: Espectaculo | null = null, tShow = 0, saliendo = 0, llego = false, pista = false;

// ---------- Ancla: dónde está pegada la animación (píxeles de pantalla) ----------
const ancla = { x: 0, y: 0, tam: 200 }, meta = { x: 0, y: 0, tam: 200 };
let clase = '', perdido = 0;

function aparecer(x: number, y: number, tam: number, texto: string) {
  Object.assign(meta, { x, y, tam }); Object.assign(ancla, meta);
  if (!hechos.has(elegida)) hechos.set(elegida, ESCENAS[elegida].crear!());
  raiz.clear(); show = hechos.get(elegida)!; raiz.add(show.grupo);
  tShow = 0; saliendo = 0; perdido = 0; llego = false;
  document.body.dataset.activo = '';
  letrero.limpiar();
  show.llegada = ritmo.iniciar(!!ESCENAS[elegida].vuela);
  decir(texto);
}
/** El momento fuerte: aterriza el ave, o de una vez en las demás escenas. */
function llegar() {
  llego = true;
  const e = ESCENAS[elegida], p = raiz.position;
  confeti.lanzar(170, p.x, p.y, 9, e.confeti);
  // Con personaje, el letrero va por debajo para no taparle la cara
  letrero.mostrar(e.letrero, ancho(), e.vuela ? Math.min(0.2, Math.max(-0.14, (p.y - 1.1 * raiz.scale.x) / ALTO)) * ALTO : ALTO * 0.29);
  if (show?.tocar && !pista) { pista = true; decir('Toca el ave', 4000); }
}
function decir(texto: string, ms = 2600) {
  aviso.textContent = texto;
  setTimeout(() => { if (aviso.textContent === texto) aviso.textContent = ''; }, ms);
}
function buscar() {
  ritmo.callar();
  if (show && !saliendo) saliendo = 0.001;
  clase = ''; candidata = null; quieto = null;
  delete document.body.dataset.activo;
  if (enCara()) { aviso.textContent = verCaras ? 'Pon tu cara frente a la cámara' : 'Preparando las pinturas…'; return; }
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

// ---------- La pintica: pintura y penacho sobre las caras ----------
const enCara = () => vista === 'camara' && !!ESCENAS[elegida].cara;
const pintica = new Pintica(video); mundo.add(pintica.grupo);
pintica.alAbrirBoca = (x, y) => { confeti.lanzar(90, x, y, 9, ESCENAS[elegida].confeti); ritmo.golpear(); };
let verCaras: Awaited<ReturnType<typeof crearCaras>> | null = null, cargaCaras: Promise<void> | null = null, sinCara = 0, pintando = false, ultimaCara = 0;
const cargarCaras = () => cargaCaras ??= crearCaras().then((d) => { verCaras = d; }, (e) => { cargaCaras = null; throw e; });
function mirarCaras(ms: number, dt: number) {
  if (verCaras && video.videoWidth && video.readyState > 1 && video.currentTime !== ultimoVideo && ms - ultimaCara > 30) {
    ultimaCara = ms; ultimoVideo = video.currentTime;
    const { s } = encaje(), u = ALTO / innerHeight, W = video.videoWidth, V = video.videoHeight;
    const caras = verCaras(video, ms).map((n) => n.map((p) => {
      // La profundidad acerca o aleja el punto: se compensa para que caiga justo sobre la cara
      const q = aPantalla(p.x * W, p.y * V), m = aMundo(q.x, q.y), z = -p.z * W * s * u, k = (DIST - z) / DIST;
      return { x: m.x * k, y: m.y * k, z };
    }));
    pintica.recibir(caras, new THREE.Vector4(innerWidth / (W * s), innerHeight / (V * s), espejo ? 1 : 0, 0));
  }
  sinCara = pintica.hay ? 0 : sinCara + dt;
  if (pintica.hay && !pintando) {
    pintando = true; document.body.dataset.activo = ''; ritmo.iniciar(false); letrero.limpiar();
    letrero.mostrar(ESCENAS[elegida].letrero, ancho(), ALTO * 0.33);
    decir('Toca para cambiar de pinta. Abre la boca y mira qué pasa', 5000);
  }
  if (pintando && sinCara > 2.5) { pintando = false; buscar(); }
}
let ladoAntes: 'environment' | 'user' | null = null;
async function entrarPintica() {
  show = null; raiz.clear(); saliendo = 0; letrero.limpiar(); pintando = false; pintica.limpiar(); sinCara = 0;
  const era = vista;
  try {
    if (vista !== 'camara' || lado !== 'user') {
      ladoAntes = lado; lado = 'user';
      if (!(await abrirCamara())) return;
      if (vista === 'inicio') { apagarCamara(); return; } // salió mientras se abría
    }
    if (!enCara()) entrar('camara'); else buscar();
  } catch (e) {
    lado = ladoAntes ?? lado; ladoAntes = null; elegir(0, false);
    if (era === 'camara') await abrirCamara().catch(() => {}); else apagarCamara();
    buscar(); decir(mensajeError(e), 6000); return;
  }
  try { await cargarCaras(); if (enCara() && !pintando) buscar(); }
  catch (e) { console.warn('Sin pintica:', e); if (enCara()) aviso.textContent = 'No se pudo cargar la pintica. Revisa tu internet y toca otra vez el botón.'; }
}
async function salirPintica() {
  pintica.limpiar(); pintando = false; letrero.limpiar();
  if (ladoAntes && ladoAntes !== lado) { lado = ladoAntes; await abrirCamara().catch((e) => decir(mensajeError(e), 6000)); }
  ladoAntes = null;
}
function elegir(i: number, arrancar = true) {
  const antes = ESCENAS[elegida]; elegida = i;
  [...$('escenas').children].forEach((h, j) => h.setAttribute('aria-pressed', String(i === j)));
  if (!arrancar) return;
  if (ESCENAS[i].cara) { ritmo.despertar(); void entrarPintica(); return; }
  if (antes.cara) { void salirPintica(); buscar(); cargarDetector(); }
  if (show && !saliendo) aparecer(meta.x, meta.y, meta.tam, '');
  else if (vista === 'demo') aparecer(innerWidth / 2, innerHeight * 0.46, 220, '');
}

// ---------- Botones ----------
function entrar(v: Vista) {
  vista = v; document.body.dataset.vista = v; portada.grupo.visible = v === 'inicio';
  grabador.parar(); ritmo.reiniciar();
  confeti.limpiar(); letrero.limpiar(); raiz.clear(); show = null; saliendo = 0;
  pintica.limpiar(); pintando = false;
  if (v === 'inicio') { if (ESCENAS[elegida].cara) { elegir(0, false); lado = ladoAntes ?? lado; ladoAntes = null; } apagarCamara(); pedido++; delete document.body.dataset.activo; } else buscar();
}
$('abrir').onclick = async () => {
  ritmo.despertar();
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
  ritmo.despertar();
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
  ritmo.despertar();
  if (enCara()) {
    if (pintando) { pintica.siguiente(); ritmo.golpear(); const p = aMundo(e.clientX, e.clientY); confeti.lanzar(60, p.x, p.y, 7, ESCENAS[elegida].confeti); decir(pintica.nombre, 1800); }
    return;
  }
  if (show?.tocar && !saliendo && llego) {
    const a = aMundo(e.clientX, e.clientY), s = raiz.scale.x;
    if (Math.hypot(a.x - raiz.position.x, a.y - raiz.position.y - 0.4 * s) < 1.7 * s) {
      show.tocar(); ritmo.golpear(); pista = true;
      confeti.lanzar(120, raiz.position.x, raiz.position.y + 0.4 * s, 10, ESCENAS[elegida].confeti);
      return;
    }
  }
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
    elegir(i);
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  };
  return b;
}));
/** Pinta la cámara y encima la animación recién dibujada. */
function componerCuadro(x: CanvasRenderingContext2D) {
  const { width: w, height: h } = x.canvas;
  if (vista === 'camara' && video.videoWidth) {
    const { s, dx, dy } = encaje(), k = w / innerWidth;
    x.save(); if (espejo) { x.translate(w, 0); x.scale(-1, 1); }
    x.drawImage(video, dx * k, dy * k, video.videoWidth * s * k, video.videoHeight * s * k); x.restore();
  } else { x.fillStyle = '#5b2bd0'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a1794'; x.fillRect(0, h * 0.58, w, h); }
  x.drawImage(lienzo, 0, 0, w, h);
}
$('foto').onclick = () => {
  const c = document.createElement('canvas');
  c.width = lienzo.width; c.height = lienzo.height;
  render.render(mundo, ojo); componerCuadro(c.getContext('2d')!);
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
const resultado = $<HTMLDialogElement>('resultado'), repetir = $<HTMLVideoElement>('repetir');
let clip: File | null = null;
$('grabar').hidden = !Grabador.disponible();
$('grabar').onclick = () => {
  if (grabador.activo) { grabador.parar(); return; }
  ritmo.despertar();
  try {
    grabador.empezar(innerWidth, innerHeight, ritmo.paraGrabar(), (f) => {
      $('grabar').classList.remove('va'); $('grabar').style.setProperty('--p', '0');
      $('grabar').setAttribute('aria-label', 'Grabar video de 10 segundos');
      if (!f) { decir('No se pudo grabar el video'); return; }
      if (vista === 'inicio') return;
      clip = f;
      repetir.src = URL.createObjectURL(f);
      const g = $<HTMLAnchorElement>('guardar'); g.href = repetir.src; g.download = f.name;
      $('compartir').hidden = !navigator.canShare?.({ files: [f] });
      ritmo.silenciar(true); resultado.showModal(); repetir.play().catch(() => {});
    });
    $('grabar').classList.add('va'); $('grabar').setAttribute('aria-label', 'Detener la grabación');
  } catch (e) { console.warn(e); grabador.parar(); decir('Este navegador no deja grabar video'); }
};
$('compartir').onclick = async () => {
  if (!clip) return;
  try { await navigator.share({ files: [clip] }); } catch (e) { if ((e as Error).name !== 'AbortError') $('compartir').hidden = true; }
};
$('descartar').onclick = () => resultado.close();
resultado.onclose = () => {
  repetir.pause(); URL.revokeObjectURL(repetir.src); repetir.removeAttribute('src'); clip = null;
  ritmo.silenciar($('sonido').getAttribute('aria-pressed') === 'true');
};
$('sonido').onclick = () => {
  const si = !ritmo.mudo; ritmo.silenciar(si); ritmo.despertar();
  $('sonido').setAttribute('aria-pressed', String(si));
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { grabador.parar(); return; } if (vista !== 'inicio') ritmo.despertar(); if (flujo) video.play().catch(() => {}); });

// ---------- Bucle ----------
let antes = performance.now(), t = 0;
render.setAnimationLoop((ms) => {
  const real = Math.min(0.5, Math.max(0, (ms - antes) / 1000)), dt = Math.min(0.05, real); antes = ms; t += dt;
  if (vista === 'inicio') {
    portada.actualizar(t, dt, t);
    const lado = innerWidth >= 800;
    portada.grupo.position.set(lado ? ancho() * 0.23 : 0, lado ? 0.2 : ALTO * 0.235, 0);
    portada.grupo.scale.setScalar(lado ? Math.min(1.45, ancho() / 9.5) : Math.min(1.1, ancho() / 5));
    confeti.llover(dt, ancho(), ALTO, ESCENAS[0].confeti, 8);
  }
  if (enCara()) {
    mirarCaras(ms, dt); pintica.actualizar(t, dt, ritmo.fase);
    if (pintando) confeti.llover(dt, ancho() * 1.2, ALTO, ESCENAS[elegida].confeti, ESCENAS[elegida].lluvia);
  } else if (vista === 'camara') mirar(ms, dt);
  if (show) {
    tShow += real; show.actualizar(tShow, dt, ritmo.fase);
    const k = 1 - Math.exp(-14 * dt);
    ancla.x += (meta.x - ancla.x) * k; ancla.y += (meta.y - ancla.y) * k; ancla.tam += (meta.tam - ancla.tam) * k * 0.3;
    const p = aMundo(ancla.x, ancla.y), cabe = Math.min(1.25, ancho() / 4.7);
    let s = cabe * Math.min(1.15, Math.max(0.75, (ancla.tam / innerHeight) * 2.4));
    if (saliendo) { saliendo += dt; s *= 1 - suave(saliendo / 0.35); if (saliendo > 0.35) { raiz.clear(); show = null; saliendo = 0; } }
    raiz.position.set(p.x, p.y, 0); raiz.scale.setScalar(Math.max(0.001, s));
    if (show && !llego && !saliendo && tShow >= (show.llegada ?? 0)) llegar();
    if (show && llego) confeti.llover(dt, ancho() * 1.2, ALTO, ESCENAS[elegida].confeti, ESCENAS[elegida].lluvia);
  }
  confeti.actualizar(dt, t); letrero.actualizar(dt);
  render.render(mundo, ojo);
  if (grabador.activo) {
    componerCuadro(grabador.ctx);
    $('grabar').style.setProperty('--p', String(grabador.avance));
    if (grabador.avance >= 1) grabador.parar();
  }
});
ritmo.precargar();
$('credito').textContent = `Suena «${CANCION.titulo}», de ${CANCION.artista}`;
document.fonts.load("150px 'Bowlby One'");
