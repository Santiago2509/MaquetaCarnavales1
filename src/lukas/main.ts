import '@fontsource/caprasimo/400.css';
import '@fontsource-variable/figtree';
import './estilos.css';
import * as THREE from 'three';
import { Confeti } from '../confeti';
import { Grabador } from '../grabador';
import { CANCION } from '../musica';
import { Ritmo } from '../ritmo';
import { Seguidor } from '../seguidor';
import { montarFondos } from './fondos';
import { F } from './reparto';
import { recorte, Titere, type Ficha } from './titere';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const RAIZ = new URL('../', document.baseURI).href, FOTOS = RAIZ + 'lukas/';
const lienzo = $<HTMLCanvasElement>('lienzo'), video = $<HTMLVideoElement>('video'), aviso = $('aviso');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ritmo = new Ritmo(RAIZ), grabador = new Grabador();
const medirFondos = montarFondos($('fondos'));

// ---------- Mundo: 10 unidades de alto = una pantalla ----------
const ALTO = 10, DIST = ALTO / 2 / Math.tan((16 * Math.PI) / 180);
const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
const ojo = new THREE.PerspectiveCamera(32, 1, 0.1, 60); ojo.position.z = DIST;
const escena = new THREE.Scene(), escenaCam = new THREE.Scene();
const petalos = new THREE.PlaneGeometry(0.2, 0.34), HOJAS = ['#ff5a7d', '#ffcb45', '#7ed957', '#ffffff', '#38c6c0', '#ff8a3c'];
const lluvia = new Confeti(260, petalos), lluviaCam = new Confeti(260, petalos);
for (const l of [lluvia, lluviaCam]) { l.malla.renderOrder = 60; (l.malla.material as THREE.MeshBasicMaterial).depthTest = false; }
escena.add(lluvia.malla); escenaCam.add(lluviaCam.malla);

interface Actor { t: Titere; sec: string; x: number; y: number; alto: number; ancho: number; grupo: THREE.Group; pos: THREE.Vector3; esc: number; visible: boolean }
const actores: Actor[] = [];
/** x, y: lugar del apoyo como fracción de la sección. alto y ancho: tope como fracción de pantalla. */
function poner(f: Ficha, sec: string, x: number, y: number, alto: number, ancho: number, orden: number) {
  const t = new Titere(f, FOTOS, quieto).orden(orden), grupo = new THREE.Group(); grupo.add(t.raiz); escena.add(grupo);
  const a: Actor = { t, sec, x, y, alto, ancho, grupo, pos: grupo.position, esc: 1, visible: true }; actores.push(a); return a;
}
const angosta = () => innerWidth < 900;
const A = {
  madre: poner(F.w5, 'portada', 0.5, 0.985, 0.66, 1.16, 10),
  curiosa: poner(F.zB, 'zariguenas', 0.55, 0.66, 0.26, 0.6, 20),
  trepadora: poner(F.zA, 'zariguenas', 0.86, 0.98, 0.33, 0.4, 17),
  dormilona: poner(F.zF, 'zariguenas', 0.21, 0.88, 0.29, 0.33, 15),
  rosada: poner(F.aL, 'armadillos', 0.27, 0.8, 0.3, 0.52, 20),
  semillera: poner(F.aR, 'armadillos', 0.74, 0.86, 0.27, 0.66, 22),
  mayor: poner(F.oB, 'osos', 0.31, 0.93, 0.42, 0.64, 20),
  menor: poner(F.oS, 'osos', 0.77, 0.955, 0.29, 0.5, 22),
  agua: poner(F.w3, 'fiesta', 0.21, 0.9, 0.44, 0.7, 10),
  monte: poner(F.w7, 'fiesta', 0.8, 0.9, 0.44, 0.8, 12),
  guardian: poner(F.g3, 'fiesta', 0.5, 0.95, 0.42, 0.42, 20),
  baila1: poner(F.aL, 'fiesta', 0.16, 0.975, 0.17, 0.3, 26),
  baila2: poner(F.oS, 'fiesta', 0.84, 0.985, 0.18, 0.34, 28),
};
// Rama real de la maqueta bajo la zarigüeya, con las mismas medidas de la foto
{ const r = recorte('rama', FOTOS, 434, 169), k = 1 / F.zB.h; r.scale.setScalar(169 * k); r.position.set((645 - F.zB.base[0]) * k, (F.zB.base[1] - 542.5) * k, 0); r.renderOrder = 19; A.curiosa.t.raiz.add(r); A.curiosa.t.sombra.visible = false; }
// Las fotos cortaron la punta de dos tocados: una corona de hojas los completa
for (const [a, x, y] of [[A.agua, 500, 22], [A.monte, 700, 22]] as const) for (const [dx, dy, g, s] of [[-62, 14, 0.5, 0.11], [66, 16, -0.6, 0.11], [0, -8, 0, 0.14]] as const) {
  const m = recorte('b2', FOTOS, 172, 156), f = a.t.f; m.scale.setScalar(s); m.position.set((x + dx - f.base[0]) / f.h, (f.base[1] - y - dy) / f.h, 0.05); m.rotation.z = g; m.renderOrder = 14; a.t.malla.add(m);
}
A.trepadora.t.sombra.visible = false;
// Columpio de bejucos
const columpio = new THREE.Group(); {
  const liana = new THREE.MeshBasicMaterial({ color: '#7fae4a', depthTest: false, transparent: true }), tabla = new THREE.MeshBasicMaterial({ color: '#8a4b2d', depthTest: false, transparent: true });
  for (const x of [-0.27, 0.27]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 3), liana); m.position.set(x, 1.5, 0); m.renderOrder = 13; columpio.add(m); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.06), tabla); m.position.y = 0.005; m.renderOrder = 14; columpio.add(m);
  A.dormilona.t.sombra.visible = false; A.dormilona.t.raiz.add(columpio);
}

const seccion = (id: string) => { const s = $(id); return { top: s.offsetTop, h: s.offsetHeight }; };
let H = innerHeight, medidas: Record<string, { top: number; h: number }> = {}, anchoAntes = 0;
function ajustar() {
  // En el celular la barra del navegador aparece y desaparece: no se recalcula por eso.
  if (innerWidth === anchoAntes && Math.abs(innerHeight - H) < 130 && !camara) return;
  anchoAntes = innerWidth; H = lienzo.clientHeight || innerHeight;
  render.setSize(innerWidth, H, false); ojo.aspect = innerWidth / H; ojo.updateProjectionMatrix(); medirFondos();
  for (const a of actores) medidas[a.sec] ??= seccion(a.sec); for (const k in medidas) medidas[k] = seccion(k);
  const ancho = ALTO * ojo.aspect;
  for (const a of actores) {
    const s = medidas[a.sec], f = a.t.f;
    let { x, alto } = a;
    if (!angosta()) { // en computador el texto va a un lado y los muñequitos al otro
      if (a.sec === 'portada') { x = 0.72; alto = 0.93; } else if (a.sec === 'zariguenas') { x = a === A.trepadora ? 0.66 : a === A.curiosa ? 0.43 : a.x * 0.6; alto *= 1.7; }
      else if (a.sec === 'armadillos') { x = 0.36 + a.x * 0.58; alto *= 1.75; } else if (a.sec === 'osos') { x = a.x * 0.66; alto *= 1.6; } else { x = 0.38 + a.x * 0.58; alto *= 1.32; }
    }
    a.esc = Math.min((alto * ALTO * s.h) / H, (a.ancho * ancho * f.h) / f.w);
    a.pos.set((x - 0.5) * ancho, (-(s.top + a.y * s.h) / H) * ALTO, 0); a.grupo.scale.setScalar(a.esc);
  }
}

// ---------- Sonidito al tocar ----------
let ac: AudioContext | null = null;
function pio(tono: number) {
  if (ritmo.mudo) return;
  try {
    ac ??= new AudioContext(); void ac.resume();
    const t = ac.currentTime;
    for (const [d, k] of [[0, 1], [0.09, 1.34]]) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(tono * k, t + d); o.frequency.exponentialRampToValueAtTime(tono * k * 1.5, t + d + 0.07);
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.16, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.16);
      o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 0.18);
    }
  } catch { /* sin sonido */ }
}

// ---------- Sembrar ----------
interface Semilla { m: THREE.Mesh; de: THREE.Vector3; a: THREE.Vector3; t: number }
interface Planta { g: THREE.Group; t: number; esc: number }
const semillas: Semilla[] = [], plantas: Planta[] = []; let sembradas = 0;
const matSemilla = new THREE.MeshBasicMaterial({ color: '#ff4b2b', depthTest: false, transparent: true });
function sembrar(x: number, y: number) {
  const s = A.semillera, f = s.t.f, m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), matSemilla); m.renderOrder = 40; escena.add(m);
  const de = new THREE.Vector3(s.pos.x + ((655 - f.base[0]) / f.h) * s.esc, s.pos.y + ((f.base[1] - 1388) / f.h) * s.esc, 0);
  m.position.copy(de); semillas.push({ m, de, a: new THREE.Vector3(x, y, 0), t: 0 }); s.t.tocar(); pio(430);
}
function brotar(p: THREE.Vector3) {
  const g = new THREE.Group(), hondo = (p.y - A.rosada.pos.y) / ALTO, orden = p.y < A.semillera.pos.y ? 30 : 16;
  for (let i = 0; i < 3; i++) {
    const m = recorte('b2', FOTOS, 172, 156); m.position.set((i - 1) * 0.34, 0.34 + (i === 1 ? 0.3 : 0), 0); m.scale.setScalar(i === 1 ? 1 : 0.7); m.rotation.z = (1 - i) * 0.35; m.renderOrder = orden + i; g.add(m);
    if (i === 1) for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), k % 2 ? matSemilla : new THREE.MeshBasicMaterial({ color: '#ffcb45', depthTest: false, transparent: true })); c.position.set((k - 2) * 0.085, 0.62 + (k % 2) * 0.1, 0); c.renderOrder = orden + 4; g.add(c); }
  }
  g.position.copy(p); escena.add(g); plantas.push({ g, t: 0, esc: 1.05 - hondo * 1.5 });
  lluvia.lanzar(16, p.x, p.y + 0.3, 3.4, HOJAS);
  if (plantas.length > 14) escena.remove(plantas.shift()!.g);
  sembradas++; $('cuenta').textContent = sembradas === 1 ? 'Ya brotó tu primera planta.' : `Llevas ${sembradas} plantas sembradas.`;
}

// ---------- Pintar: motivos de la falda del guardián ----------
const MOTIVOS = [
  'M0 0C-14-30-54-20-46 14C-38 46 14 46 26 8C38-34-10-72-52-52', 'M-60 24H20V-36H-34V0H-6', 'M0 40V-10M0-10C-34-14-46-44-40-64C-14-60 0-40 0-10C0-40 14-60 40-64C46-44 34-14 0-10M0 26C-20 24-30 12-32 0M0 26C20 24 30 12 32 0',
  'M0-14A14 14 0 1 1-1-14M0-30V-54M0 30V54M30 0H54M-30 0H-54M21-21L38-38M-21 21L-38 38M21 21L38 38M-21-21L-38-38',
];
const TINTAS = ['#0f8073', '#d81b60', '#ff8a1f', '#5b2bb8', '#ffffff', '#1f6fe0']; let trazo = 0;
function pintar(x: number, y: number) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), l = 130 + Math.random() * 70, c = TINTAS[trazo % TINTAS.length];
  s.setAttribute('viewBox', '-80 -80 160 160'); s.style.cssText = `left:${x - l / 2}px;top:${y - l / 2}px;width:${l}px;height:${l}px;rotate:${Math.random() * 50 - 25}deg`;
  s.innerHTML = `<path d="${MOTIVOS[trazo++ % MOTIVOS.length]}" pathLength="1" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1"/>`;
  const f = document.querySelector<HTMLElement>('[data-de=osos]')!; f.append(s);
  s.firstElementChild!.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: quieto ? 1 : 750, easing: 'ease-in-out' });
  const mios = f.querySelectorAll('svg[viewBox="-80 -80 160 160"]'); if (mios.length > 16) mios[0].remove();
  A.mayor.t.tocar(); A.menor.t.tocar(); pio(260 + (trazo % 5) * 70);
}

// ---------- Toques en la página ----------
const rayo = new THREE.Raycaster(), punto = new THREE.Vector2();
function apuntar(x: number, y: number) { punto.set((x / innerWidth) * 2 - 1, 1 - (y / H) * 2); rayo.setFromCamera(punto, ojo); return rayo.ray; }
const enPlano = (r: THREE.Ray) => r.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Vector3())!;
addEventListener('click', (e) => {
  if (camara || (e.target as Element).closest('button,a,dialog')) return;
  const r = apuntar(e.clientX, e.clientY), p = enPlano(r), Y = e.clientY + scrollY;
  const quien = actores.filter((a) => a.visible && a.t.toca(r)).sort((a, b) => b.t.malla.renderOrder - a.t.malla.renderOrder)[0];
  if (quien) { quien.t.tocar(); pio(quien.t.f.tono); lluvia.lanzar(18, p.x, p.y, 4, HOJAS, 1); return; }
  const s = medidas.armadillos, o = medidas.osos;
  if (Y > s.top && Y < s.top + s.h) sembrar(p.x, (-Math.max(Y, s.top + s.h * 0.75) / H) * ALTO);
  else if (Y > o.top && Y < o.top + o.h) pintar(e.clientX, Y - o.top);
});
const mirada = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { mirada.x = (e.clientX / innerWidth) * 2 - 1; mirada.y = (e.clientY / innerHeight) * 2 - 1; });

$('suena').textContent = `Con «${CANCION.titulo}», de ${CANCION.artista}.`;
let conMusica = false;
$('bailar').onclick = () => {
  conMusica = !conMusica;
  if (conMusica) { ritmo.despertar(); ritmo.iniciar(false); lluvia.lanzar(120, 0, ojo.position.y, 9, HOJAS); } else ritmo.callar();
  $('bailar').textContent = conMusica ? 'Parar la canción' : 'Poner la canción';
};
new IntersectionObserver((e) => { if (e[0].isIntersecting) ritmo.precargar().catch(() => {}); }, { rootMargin: '100%' }).observe($('fiesta'));

// ---------- Cámara ----------
let camara = false, flujo: MediaStream | null = null, lado: 'environment' | 'user' = 'environment', pedido = 0, espejo = false, elegido: Ficha = F.zB, scrollAntes = 0;
interface Invitado { t: Titere; g: THREE.Group; x: number; y: number; nace: number }
const invitados: Invitado[] = [], seguidor = new Seguidor(); let ultimoVideo = -1, sigue: { x: number; y: number } | null = null;
const ELENCO: [Ficha, string][] = [[F.zB, '#0f5560'], [F.aL, '#f59a32'], [F.oS, '#c9aef2'], [F.g3, '#a3163f'], [F.zA, '#157a6d'], [F.aR, '#f4b3cd'], [F.oB, '#ffcb45'], [F.zF, '#5b2bb8'], [F.w5, '#f58a4b']];
$('elenco').append(...ELENCO.map(([f, c]) => {
  const b = document.createElement('button'), i = new Image(); b.style.setProperty('--c', c); b.setAttribute('aria-label', f.nombre); b.setAttribute('aria-pressed', String(f === elegido));
  i.loading = 'lazy'; i.alt = ''; i.src = `${FOTOS}${f.id}.webp`; b.append(i);
  b.onclick = () => { elegido = f; for (const h of $('elenco').children) h.setAttribute('aria-pressed', String(h === b)); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  return b;
}));
function decir(t: string, ms = 0) { aviso.textContent = t; if (ms) setTimeout(() => { if (aviso.textContent === t) aviso.textContent = ''; }, ms); }
async function abrir() {
  const yo = ++pedido; apagar();
  if (!navigator.mediaDevices?.getUserMedia) throw new Error();
  const n = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: lado }, width: { ideal: 1280 }, height: { ideal: 720 } } });
  if (yo !== pedido || !camara) { n.getTracks().forEach((t) => t.stop()); return; }
  flujo = n; espejo = n.getVideoTracks()[0].getSettings().facingMode === 'user'; video.classList.toggle('espejo', espejo); video.srcObject = n; await video.play();
  document.body.classList.add('con-video');
}
function apagar() { flujo?.getTracks().forEach((t) => t.stop()); flujo = null; video.srcObject = null; sigue = null; document.body.classList.remove('con-video'); }
$('llevar').onclick = async () => {
  scrollAntes = scrollY; camara = true; $('camara').hidden = false; document.body.classList.add('en-camara'); ajustar();
  ritmo.despertar(); ritmo.iniciar(false); decir('Elige un muñequito y toca donde quieres que aparezca');
  try { await abrir(); $('girar').hidden = false; } catch { $('girar').hidden = true; if (camara) decir('No se pudo abrir la cámara, pero puedes jugar en este escenario'); }
};
$('salir').onclick = () => {
  pedido++; grabador.parar(); apagar(); limpiar(); camara = false; $('camara').hidden = true; document.body.classList.remove('en-camara');
  if (!conMusica) ritmo.callar(); scrollTo(0, scrollAntes); $('llevar').focus({ preventScroll: true });
};
$('girar').onclick = async () => { const antes = lado; lado = lado === 'user' ? 'environment' : 'user'; limpiar(); try { await abrir(); } catch { lado = antes; abrir().catch(() => decir('Se cortó la cámara. Sal y vuelve a entrar.')); } };
function limpiar() { for (const i of invitados) escenaCam.remove(i.g); invitados.length = 0; sigue = null; $('quitar').hidden = true; lluviaCam.limpiar(); }
$('quitar').onclick = limpiar;
const encaje = () => { const s = Math.max(innerWidth / video.videoWidth, H / video.videoHeight); return { s, dx: (innerWidth - video.videoWidth * s) / 2, dy: (H - video.videoHeight * s) / 2 }; };
const aVideo = (x: number, y: number) => { const { s, dx, dy } = encaje(); return { x: ((espejo ? innerWidth - x : x) - dx) / s, y: (y - dy) / s }; };
const aPantalla = (x: number, y: number) => { const { s, dx, dy } = encaje(), X = x * s + dx; return { x: espejo ? innerWidth - X : X, y: y * s + dy }; };
addEventListener('click', (e) => {
  if (!camara || (e.target as Element).closest('button,a,dialog,#elenco')) return;
  const r = apuntar(e.clientX, e.clientY), p = enPlano(r), ya = [...invitados].reverse().find((i) => i.t.toca(r));
  if (ya) { ya.t.tocar(); pio(ya.t.f.tono); lluviaCam.lanzar(18, p.x, p.y, 4, HOJAS, 1); return; }
  if (invitados.length >= 9) escenaCam.remove(invitados.shift()!.g);
  const t = new Titere(elegido, FOTOS, quieto), g = new THREE.Group(); g.add(t.raiz); escenaCam.add(g);
  invitados.push({ t, g, x: e.clientX, y: e.clientY, nace: 0 });
  // los que están más abajo van adelante
  [...invitados].sort((a, b) => a.y - b.y).forEach((i, k) => i.t.orden(10 + k * 2));
  if (video.videoWidth && flujo) { const v = aVideo(e.clientX, e.clientY); seguidor.leer(video); seguidor.fijar(v.x, v.y); sigue = { x: e.clientX, y: e.clientY }; }
  pio(elegido.tono); lluviaCam.lanzar(40, p.x, p.y, 6, HOJAS); $('quitar').hidden = false;
  decir(invitados.length === 1 ? 'Tócalo para que haga su gracia, o pon más' : '', 3200);
});

// ---------- Foto y video ----------
const resultado = $<HTMLDialogElement>('resultado'), repetir = $<HTMLVideoElement>('repetir'), retrato = $<HTMLImageElement>('retrato'); let clip: File | null = null, url = '';
function componer(x: CanvasRenderingContext2D) {
  const { width: w, height: h } = x.canvas, k = w / innerWidth;
  if (flujo && video.videoWidth) { const { s, dx, dy } = encaje(); x.save(); if (espejo) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(video, dx * k, dy * k, video.videoWidth * s * k, video.videoHeight * s * k); x.restore(); }
  else { x.fillStyle = '#0f8073'; x.fillRect(0, 0, w, h); }
  x.drawImage(lienzo, 0, 0, w, h);
}
function mostrar(f: File) {
  if (!camara) return;
  clip = f; url = URL.createObjectURL(f); const v = f.type.startsWith('video'); repetir.hidden = !v; retrato.hidden = v; (v ? repetir : retrato).src = url;
  const g = $<HTMLAnchorElement>('guardar'); g.href = url; g.download = f.name; $('compartir').hidden = !navigator.canShare?.({ files: [f] });
  if (v) { ritmo.silenciar(true); repetir.play().catch(() => {}); } resultado.showModal();
}
$('foto').onclick = () => { const c = document.createElement('canvas'); c.width = lienzo.width; c.height = lienzo.height; render.render(escenaCam, ojo); componer(c.getContext('2d')!); c.toBlob((b) => b && mostrar(new File([b], 'tiempo-de-siembra.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.92); };
$('grabar').hidden = !Grabador.disponible();
$('grabar').onclick = () => {
  if (grabador.activo) { grabador.parar(); return; }
  try {
    grabador.empezar(innerWidth, H, ritmo.paraGrabar(), (f) => { $('grabar').classList.remove('va'); $('grabar').style.setProperty('--p', '0'); if (f) mostrar(new File([f], f.name.replace('carnaval-en-vivo', 'tiempo-de-siembra'), { type: f.type })); else decir('No se pudo grabar el video', 3000); });
    $('grabar').classList.add('va');
  } catch { grabador.parar(); decir('Este navegador no deja grabar video', 3000); }
};
$('compartir').onclick = async () => { if (clip) try { await navigator.share({ files: [clip] }); } catch (e) { if ((e as Error).name !== 'AbortError') $('compartir').hidden = true; } };
$('descartar').onclick = () => resultado.close();
resultado.onclose = () => { repetir.pause(); repetir.removeAttribute('src'); URL.revokeObjectURL(url); clip = null; ritmo.silenciar($('sonido').getAttribute('aria-pressed') === 'true'); };
$('sonido').onclick = () => { const s = !ritmo.mudo; ritmo.silenciar(s); $('sonido').setAttribute('aria-pressed', String(s)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { grabador.parar(); return; } if (ritmo.activo) ritmo.despertar(); if (flujo) video.play().catch(() => {}); });

// ---------- Bucle ----------
const rebote = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * Math.sin((x * 9 - 0.75) * 2.094) + 1);
let antes = performance.now(), t = 0, baile = 0;
addEventListener('resize', ajustar); ajustar();
document.fonts.ready.then(() => { anchoAntes = 0; ajustar(); });
render.setAnimationLoop((ms) => {
  const dt = Math.min(0.05, Math.max(0, (ms - antes) / 1000)); antes = ms; t += dt;
  baile += ((ritmo.activo ? 1 : 0) - baile) * Math.min(1, dt * 3);
  const fase = ritmo.fase;
  if (camara) {
    ojo.position.y = 0;
    if (flujo && sigue && video.readyState > 1 && video.currentTime !== ultimoVideo) {
      ultimoVideo = video.currentTime; seguidor.leer(video); const p = seguidor.seguir();
      if (p) { const s = aPantalla(p.x, p.y), dx = s.x - sigue.x, dy = s.y - sigue.y; for (const i of invitados) { i.x += dx; i.y += dy; } sigue = s; }
    }
    const ancho = ALTO * ojo.aspect;
    for (const i of invitados) {
      i.nace += dt; const x = (i.x / innerWidth - 0.5) * ancho, y = (0.5 - i.y / H) * ALTO, k = 1 - Math.exp(-16 * dt);
      if (i.nace === dt) i.g.position.set(x, y, 0); else { i.g.position.x += (x - i.g.position.x) * k; i.g.position.y += (y - i.g.position.y) * k; }
      const f = i.t.f, tam = Math.min(f.id[0] === 'w' ? 5.4 : f.id === 'g3' ? 4 : 2.9, (ancho * 0.8 * f.h) / f.w);
      i.g.scale.setScalar(Math.max(0.001, rebote(i.nace / 0.9) * tam)); i.t.actualizar(t, dt, baile, fase);
    }
    lluviaCam.actualizar(dt, t); render.render(escenaCam, ojo);
    if (grabador.activo) { componer(grabador.ctx); $('grabar').style.setProperty('--p', String(grabador.avance)); if (grabador.avance >= 1) grabador.parar(); }
    return;
  }
  const arriba = (-scrollY / H) * ALTO; ojo.position.y = arriba - ALTO / 2;
  for (const a of actores) {
    a.visible = a.grupo.visible = a.pos.y < arriba + 1 && a.pos.y + a.esc * 1.3 > arriba - ALTO;
    if (!a.visible) continue;
    a.t.mira.x += (mirada.x - a.t.mira.x) * dt * 3; a.t.mira.y += (mirada.y - a.t.mira.y) * dt * 3;
    a.t.actualizar(t, dt, a.sec === 'fiesta' ? Math.max(baile, 0.22) : baile * 0.8, ritmo.activo ? fase : t * 1.1);
  }
  const d = A.dormilona; d.t.raiz.position.y = 3; // el columpio gira desde arriba
  d.t.raiz.rotation.z = Math.sin(t * 1.5) * (0.05 + d.t.empuje * 0.2);
  d.t.raiz.position.set(Math.sin(d.t.raiz.rotation.z) * 3, 3 - Math.cos(d.t.raiz.rotation.z) * 3, 0);
  for (let i = semillas.length - 1; i >= 0; i--) {
    const s = semillas[i]; s.t += dt / 0.75; const k = Math.min(1, s.t);
    s.m.position.lerpVectors(s.de, s.a, k); s.m.position.y += Math.sin(k * Math.PI) * 1.8; s.m.scale.set(1, 1 + Math.sin(k * 9) * 0.15, 1);
    if (k === 1) { escena.remove(s.m); s.m.geometry.dispose(); semillas.splice(i, 1); brotar(s.a); }
  }
  for (const p of plantas) { p.t += dt; const e = Math.max(0.001, rebote(p.t / 1)); p.g.scale.set(p.esc * e, p.esc * e * (1 + Math.sin(t * 2 + p.g.position.x) * 0.03), 1); p.g.rotation.z = Math.sin(t * 1.4 + p.g.position.x) * 0.04; }
  if (!quieto && Math.random() < dt * (ritmo.activo ? 16 : 2.5)) lluvia.lanzar(1, (Math.random() - 0.5) * ALTO * ojo.aspect, arriba + 0.4, 0.6, HOJAS, 0.5);
  lluvia.actualizar(dt, t);
  render.render(escena, ojo);
});
