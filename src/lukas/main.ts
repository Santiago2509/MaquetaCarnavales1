import { armar as armarFondos } from './armado';
import '@fontsource/caprasimo/400.css';
import '@fontsource-variable/figtree';
import './estilos.css';
import * as THREE from 'three';
import { Confeti } from '../confeti';
import { Grabador } from '../grabador';
import { CANCION } from '../musica';
import { Ritmo } from '../ritmo';
import { Seguidor } from '../seguidor';
import { montarFondos, MOTIVOS } from './fondos';
import { F } from './reparto';
import { ANCHO, hacerMarco, MARCOS } from './marcos';
import { crearLector, Imitador, pintarTelon } from './guardian';
import { Ritual } from './ritual';
import { recorte, Titere, type Ficha } from './titere';
import { Juego, Monte, Taller, type Actor, type Tablado, type Utiles } from './actos';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const RAIZ = new URL('../', document.baseURI).href, FOTOS = RAIZ + 'lukas/';
const lienzo = $<HTMLCanvasElement>('lienzo'), video = $<HTMLVideoElement>('video'), aviso = $('aviso');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ritmo = new Ritmo(RAIZ), grabador = new Grabador(60);
const medirFondos = montarFondos($('fondos')), armado = quieto ? null : armarFondos($('fondos'));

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

const actores: Actor[] = [];
/** x, y: lugar del apoyo como fracción de la sección. alto y ancho: tope como fracción de pantalla. */
function poner(f: Ficha, sec: string, x: number, y: number, alto: number, ancho: number, orden: number, foto = false) {
  const t = new Titere(f, FOTOS, quieto).orden(orden), grupo = new THREE.Group(); grupo.add(t.raiz); escena.add(grupo);
  const a: Actor = { t, sec, x, y, alto, ancho, foto, grupo, pos: grupo.position, esc: 1, visible: true }; actores.push(a); return a;
}
const angosta = () => innerWidth < 900;
const A = {
  madre: poner(F.w5, 'portada', 0.5, 0.985, 0.66, 1.16, 10),
  curiosa: poner(F.zB, 'zariguenas', 0.42, 0.565, 0.25, 0.47, 20),
  trepadora: poner(F.zA, 'zariguenas', 0.6, 0.95, 0.25, 0.29, 26),
  dormilona: poner(F.zF, 'zariguenas', 0.22, 0.86, 0.25, 0.3, 15),
  rosada: poner(F.aL, 'armadillos', 0.22, 0.8, 0.27, 0.42, 20),
  semillera: poner(F.aR, 'armadillos', 0.74, 0.835, 0.25, 0.56, 22),
  mayor: poner(F.oB, 'osos', 0, 0, 0, 0, 20, true),
  menor: poner(F.oS, 'osos', 0, 0, 0, 0, 22, true),
  rana: poner(F.rana, 'osos', 0, 0, 0, 0, 24, true),
  guia: poner(F.g3, 'guardian', 0.5, 0.955, 0.54, 0.5, 20),
  agua: poner(F.w3, 'fiesta', 0.21, 0.9, 0.44, 0.7, 10),
  monte: poner(F.w7, 'fiesta', 0.8, 0.9, 0.44, 0.8, 12),
  guardian: poner(F.g3, 'fiesta', 0.5, 0.95, 0.42, 0.42, 20),
  baila1: poner(F.aL, 'fiesta', 0.16, 0.975, 0.17, 0.3, 26),
  baila2: poner(F.oS, 'fiesta', 0.84, 0.985, 0.18, 0.34, 28),
};
// Rama real de la maqueta bajo la zarigüeya, con las mismas medidas de la foto
{ const r = recorte('rama', FOTOS, 434, 169), k = 1 / F.zB.h; r.scale.setScalar(169 * k); r.position.set((645 - F.zB.base[0]) * k, (F.zB.base[1] - 542.5) * k, 0); r.renderOrder = 19; A.curiosa.t.raiz.add(r); }
// Las fotos cortaron la punta de dos tocados: una corona de hojas los completa
for (const [a, x, y] of [[A.agua, 500, 22], [A.monte, 700, 22]] as const) for (const [dx, dy, g, s] of [[-62, 14, 0.5, 0.11], [66, 16, -0.6, 0.11], [0, -8, 0, 0.14]] as const) {
  const m = recorte('b2', FOTOS, 172, 156), f = a.t.f; m.scale.setScalar(s); m.position.set((x + dx - f.base[0]) / f.h, (f.base[1] - y - dy) / f.h, 0.05); m.rotation.z = g; m.renderOrder = 14; a.t.prender(m);
}
const seccion = (id: string) => { const s = $(id); return { top: s.offsetTop, h: s.offsetHeight }; };
let H = innerHeight, medidas: Record<string, { top: number; h: number }> = {}, anchoAntes = 0;
/** En la página el lienzo va pegado al documento, con sobra arriba y abajo: así el navegador desplaza muñecos y fondo juntos, sin temblor. */
let ancla = 0, altoLienzo = H, sobra = 0, scrollPrevio = scrollY;
function enmarcar() {
  if (camara) { lienzo.style.cssText = ''; altoLienzo = H; ancla = 0; ojo.clearViewOffset(); }
  else { sobra = Math.round(H * (angosta() ? 0.35 : 0.2)); altoLienzo = H + 2 * sobra; ancla = -1; lienzo.style.cssText = `position:absolute;inset:0 auto auto 0;height:${altoLienzo}px`; }
  render.setSize(innerWidth, altoLienzo, false); ojo.aspect = innerWidth / H; ojo.updateProjectionMatrix(); if (!camara) anclar();
}
/** Muda el lienzo solo cuando la pantalla se acerca a su borde, y lo adelanta hacia donde va el dedo. */
function anclar() {
  const y = scrollY, v = y - scrollPrevio, holgura = sobra * 0.4, fin = medidas.fotos ? medidas.fotos.top + medidas.fotos.h : Infinity; scrollPrevio = y;
  if (ancla < 0 || y < ancla + holgura || y + H > ancla + altoLienzo - holgura) {
    const nueva = Math.round(THREE.MathUtils.clamp(y - sobra + THREE.MathUtils.clamp(v * 8, -sobra * 0.6, sobra * 0.6), 0, Math.max(0, fin - altoLienzo)));
    if (nueva !== ancla) { ancla = nueva; lienzo.style.transform = `translate3d(0,${ancla}px,0)`; }
  }
  // La cámara sigue al scroll; la ventana de dibujo es la del lienzo
  ojo.position.y = (-y / H) * ALTO - ALTO / 2; ojo.setViewOffset(innerWidth, H, 0, ancla - y, innerWidth, altoLienzo);
}
function ajustar() {
  // En el celular la barra del navegador aparece y desaparece: no se recalcula por eso.
  if (innerWidth === anchoAntes && Math.abs(innerHeight - H) < 130 && !camara) return;
  anchoAntes = innerWidth; lienzo.style.cssText = ''; H = lienzo.clientHeight || innerHeight; ojo.aspect = innerWidth / H; medirFondos();
  for (const a of actores) medidas[a.sec] ??= seccion(a.sec); for (const k in medidas) medidas[k] = seccion(k);
  medidas.fotos = seccion('fotos'); enmarcar(); armado?.medir();
  for (const a of actores) {
    const T = tablado(a.sec), f = a.t.f;
    if (a.foto) { // conservan el lugar exacto que tienen en la escultura
      const k = angosta() ? (T.W * 1.04) / 1054 : Math.min(T.W / 1054, 6 / 800); a.esc = f.h * k;
      a.pos.set(T.cx + (f.base[0] - 645) * k, (-(T.top + 0.985 * T.h) / H) * ALTO + (1587 - f.base[1]) * k, 0);
    } else {
      a.esc = Math.min((a.alto * (angosta() ? 1 : a.sec === 'portada' ? 1.4 : 1.35) * ALTO * T.h) / H, (a.ancho * T.W * f.h) / f.w);
      a.pos.set(T.cx + (a.x - 0.5) * T.W, (-(T.top + a.y * T.h) / H) * ALTO, 0);
    }
    a.grupo.scale.setScalar(a.esc); a.grupo.updateMatrixWorld(true);
  }
  if (imita) acomodarCopia();
  monte.montar(tablado('zariguenas')); juego.montar(tablado('armadillos')); taller.montar();
}
/** En celular la escena ocupa todo el ancho; en computador va al lado contrario del texto. */
function tablado(sec: string): Tablado {
  const { top, h } = medidas[sec], ancho = ALTO * ojo.aspect; if (angosta()) return { cx: 0, W: ancho, top, h, H };
  const W = Math.min(sec === 'fiesta' ? 10 : sec === 'zariguenas' ? 7 : 8.4, ancho * 0.56), lado = sec === 'zariguenas' || sec === 'osos' ? -1 : 1;
  return { cx: lado * (ancho / 2 - W / 2 - 0.03 * ancho), W, top, h, H };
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
interface Planta { g: THREE.Group; t: number; esc: number }
const plantas: Planta[] = []; let sembradas = 0;
const matSemilla = new THREE.MeshBasicMaterial({ color: '#ff4b2b', depthTest: false, transparent: true });
function brotar(p: THREE.Vector3) {
  const g = new THREE.Group(), hondo = (p.y - A.rosada.pos.y) / ALTO, orden = p.y < A.semillera.pos.y ? 30 : 16;
  for (let i = 0; i < 3; i++) {
    const m = recorte('b2', FOTOS, 172, 156); m.position.set((i - 1) * 0.34, 0.34 + (i === 1 ? 0.3 : 0), 0); m.scale.setScalar(i === 1 ? 1 : 0.7); m.rotation.z = (1 - i) * 0.35; m.renderOrder = orden + i; g.add(m);
    if (i === 1) for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), k % 2 ? matSemilla : new THREE.MeshBasicMaterial({ color: '#ffcb45', depthTest: false, transparent: true })); c.position.set((k - 2) * 0.085, 0.62 + (k % 2) * 0.1, 0); c.renderOrder = orden + 4; g.add(c); }
  }
  pio(560); g.position.copy(p); escena.add(g); plantas.push({ g, t: 0, esc: 1.05 - hondo * 1.5 });
  lluvia.lanzar(16, p.x, p.y + 0.3, 3.4, HOJAS);
  if (plantas.length > 14) escena.remove(plantas.shift()!.g);
  sembradas++; $('cuenta').textContent = sembradas === 1 ? 'Ya brotó tu primera planta.' : `Llevas ${sembradas} plantas sembradas.`;
}

// ---------- Pintar: motivos de la falda del guardián ----------
const TINTAS = ['#0f8073', '#d81b60', '#ff8a1f', '#5b2bb8', '#ffffff', '#1f6fe0']; let trazo = 0;
function pintar(x: number, y: number, l = 130 + Math.random() * 70, giro = Math.random() * 50 - 25, dur = 750, motivo = trazo++, chueco = 0) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), c = TINTAS[motivo % TINTAS.length];
  s.setAttribute('viewBox', '-80 -80 160 160'); s.dataset.trazo = ''; s.style.cssText = `left:${x - l / 2}px;top:${y - l / 2}px;width:${l}px;height:${l}px;transform:rotate(${giro}deg) skewX(${chueco}deg)`;
  s.innerHTML = `<path d="${MOTIVOS[motivo % MOTIVOS.length]}" pathLength="1" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1"/>`;
  const f = document.querySelector<HTMLElement>('[data-de=osos]')!, p = s.firstElementChild as SVGPathElement; f.append(s);
  if (dur) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: quieto ? 1 : dur, easing: 'ease-in-out' });
  const mios = f.querySelectorAll<SVGElement>('svg[data-trazo]:not([data-va])'); if (mios.length > 6) { const v = mios[0]; v.dataset.va = ''; v.animate([{ opacity: 1 }, { opacity: 0 }], 900).onfinish = () => v.remove(); }
  return { p, l, giro: (giro * Math.PI) / 180, sesgo: Math.tan((chueco * Math.PI) / 180), color: c };
}
const util: Utiles = { escena, fotos: FOTOS, fiesta: (n, x, y) => lluvia.lanzar(n, x, y, 3.6, HOJAS, 1), brotar };
const monte = new Monte(A, util), juego = new Juego([A.rosada, A.semillera], util);
/** Los osos pintan por turnos en el aire; la gota recorre el mismo trazo que se va dibujando. */
const taller = new Taller(A, util, (n, chico) => {
  const T = tablado('osos'), u = innerWidth / (ALTO * ojo.aspect), ancho = T.W * u, cx = innerWidth / 2 + T.cx * u, arriba = A.mayor.pos.y + A.mayor.esc, techo = angosta() ? 0.27 * T.h : 0.08 * T.h;
  const piso = (-arriba / ALTO) * H - T.top, l = Math.min(ancho * 0.5, chico ? 125 : 200, piso - techo + 30), x = cx + ancho * (chico ? 0.27 : -0.16), y = Math.max(techo + l / 2, piso - l * 0.45 + (chico ? ancho * 0.1 : 0)) - 6;
  if (!chico) for (const v of document.querySelectorAll<SVGElement>('svg[data-auto]')) { delete v.dataset.auto; v.animate([{ opacity: 1 }, { opacity: 0, translate: '0 -40px' }], { duration: 700, fill: 'forwards' }).onfinish = () => v.remove(); }
  const g = pintar(x, y, l, chico ? 14 : 0, 0, n, chico ? -9 : 0), total = g.p.getTotalLength(), pt = new THREE.Vector3();
  g.p.ownerSVGElement!.dataset.auto = '';
  return { color: g.color, trazo: { punto: (k) => { g.p.style.strokeDashoffset = String(1 - k); const q = g.p.getPointAtLength(total * k), e = g.l / 160, X = (q.x + q.y * g.sesgo) * e, Y = q.y * e, c = Math.cos(g.giro), z = Math.sin(g.giro); return pt.set((x + X * c - Y * z - innerWidth / 2) / u, (-(T.top + y + X * z + Y * c) / H) * ALTO, 0); } } };
});

// ---------- Toques en la página ----------
const rayo = new THREE.Raycaster(), punto = new THREE.Vector2();
function apuntar(x: number, y: number) { punto.set((x / innerWidth) * 2 - 1, 1 - ((camara ? y : y + scrollY - ancla) / altoLienzo) * 2); rayo.setFromCamera(punto, ojo); return rayo.ray; }
const enPlano = (r: THREE.Ray) => r.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Vector3())!;
/** Safari en iPhone no manda "click" fuera de los botones: se detecta el toque a mano, sin confundirlo con deslizar. */
let baja: { x: number; y: number; t: number; id: number } | null = null;
const deBoton = (e: Event) => !!(e.target as Element | null)?.closest?.('button,a,dialog,#elenco');
addEventListener('pointerdown', (e) => { baja = e.isPrimary && !deBoton(e) ? { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId } : null; });
addEventListener('pointercancel', () => { baja = null; });
addEventListener('pointerup', (e) => {
  const b = baja; baja = null;
  if (!b || b.id !== e.pointerId || deBoton(e) || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 14 || e.timeStamp - b.t > 700) return;
  if (cabina) return;
  if (imita) copia!.t.tocar(); else if (camara) invitar(e.clientX, e.clientY); else tocarPagina(e);
});
function tocarPagina(e: PointerEvent) {
  const r = apuntar(e.clientX, e.clientY), p = enPlano(r), Y = e.clientY + scrollY;
  const quien = actores.filter((a) => a.visible && a.t.toca(r)).sort((a, b) => b.t.malla.renderOrder - a.t.malla.renderOrder)[0];
  if (quien) { if (quien.sec === 'zariguenas') monte.tocar(quien); else quien.t.tocar(); pio(quien.t.f.tono); lluvia.lanzar(18, p.x, p.y, 4, HOJAS, 1); return; }
  const s = medidas.armadillos, o = medidas.osos;
  if (Y > s.top && Y < s.top + s.h) juego.sembrar(p.x, (-Math.max(Y, s.top + s.h * 0.84) / H) * ALTO);
  else if (Y > o.top && Y < o.top + o.h) { pintar(e.clientX, Y - o.top); A.menor.t.tocar(); pio(260 + (trazo % 5) * 70); }
}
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
let camara = false, cabina = false, flujo: MediaStream | null = null, lado: 'environment' | 'user' = 'environment', pedido = 0, espejo = false, elegido: Ficha = F.zB, scrollAntes = 0;
interface Invitado { t: Titere; g: THREE.Group; x: number; y: number; nace: number }
const invitados: Invitado[] = [], seguidor = new Seguidor(); let ultimoVideo = -1, sigue: { x: number; y: number } | null = null;
const ELENCO: [Ficha, string][] = [[F.zB, '#0f5560'], [F.aL, '#f59a32'], [F.oS, '#c9aef2'], [F.g3, '#a3163f'], [F.zA, '#157a6d'], [F.aR, '#f4b3cd'], [F.oB, '#ffcb45'], [F.zF, '#5b2bb8'], [F.w5, '#f58a4b']];
$('elenco').append(...ELENCO.map(([f, c]) => {
  const b = document.createElement('button'), i = new Image(); b.style.setProperty('--c', c); b.setAttribute('aria-label', f.nombre); b.setAttribute('aria-pressed', String(f === elegido));
  i.loading = 'lazy'; i.alt = ''; i.src = `${FOTOS}${f.id}.webp`; b.append(i);
  b.onclick = () => { elegido = f; for (const h of $('elenco').children) h.setAttribute('aria-pressed', String(h === b)); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); aparecer(); };
  return b;
}));
/** Pone al elegido en un puesto libre, sin que haya que adivinar dónde tocar. */
function aparecer() { const n = invitados.length, [x, y] = [[0.5, 0.6], [0.26, 0.5], [0.75, 0.52], [0.5, 0.42], [0.24, 0.68], [0.77, 0.69]][n % 6]; invitar(innerWidth * x, H * y, true); }
function decir(t: string, ms = 0) { aviso.textContent = t; if (ms) setTimeout(() => { if (aviso.textContent === t) aviso.textContent = ''; }, ms); }
async function abrir(w = 1280, h = 720) {
  const yo = ++pedido; apagar();
  if (!navigator.mediaDevices?.getUserMedia) throw new Error();
  const n = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: lado }, width: { ideal: w }, height: { ideal: h } } });
  if (yo !== pedido || !(camara || cabina)) { n.getTracks().forEach((t) => t.stop()); return; }
  flujo = n; espejo = n.getVideoTracks()[0].getSettings().facingMode === 'user'; video.classList.toggle('espejo', espejo); video.srcObject = n; await video.play();
  document.body.classList.add('con-video');
}
function apagar() { flujo?.getTracks().forEach((t) => t.stop()); flujo = null; video.srcObject = null; sigue = null; document.body.classList.remove('con-video'); }
// El guardián copia a la persona: cuerpo grande en el escenario y la cámara en un cuadrito
let imita = false, copia: Imitador | null = null, lector: Awaited<ReturnType<typeof crearLector>> | null = null, ladoAntes: 'environment' | 'user' = 'environment', perdido = 0, ritual: Ritual | null = null, sol = { x: 0, y: 0, r: 0 }, cuadro = { x: 0, y: 0, w: 0, h: 0 };
const grupoCopia = new THREE.Group(), manos = [new THREE.Vector3(), new THREE.Vector3()], mano = new THREE.Vector3(), otra = new THREE.Vector3(); escenaCam.add(grupoCopia); grupoCopia.visible = false;
function acomodarCopia() {
  const u = H / ALTO, alto = Math.min(innerWidth / 0.88, H * 0.58), pie = H - Math.max(132, H * 0.17); grupoCopia.scale.setScalar(alto / u); grupoCopia.position.set(0, (0.5 - pie / H) * ALTO, 0);
  const w = Math.min(innerWidth * 0.3, 190), v = video.videoWidth && flujo ? tope(video.videoHeight / video.videoWidth, 0.7, 1.34) : 1.34; cuadro = { x: 16, y: 80 + ($('camara').querySelector('header')!.getBoundingClientRect().top - 14), w, h: w * v };
  const b = document.body.style; b.setProperty('--vx', cuadro.x + 'px'); b.setProperty('--vy', cuadro.y + 'px'); b.setProperty('--vw', cuadro.w + 'px'); b.setProperty('--vh', cuadro.h + 'px');
  sol = { x: innerWidth / 2, y: pie - alto * 0.52, r: alto * 0.5 }; pintarTelon($<HTMLCanvasElement>('telon'), innerWidth, H, sol.x, sol.y, sol.r);
}
const tope = THREE.MathUtils.clamp;
$('imitar').onclick = async () => {
  scrollAntes = scrollY; ladoAntes = lado; lado = 'user'; camara = imita = true; $('camara').hidden = false; document.body.classList.add('en-camara', 'imita');
  if (!copia) {
    const m = new Titere(F.g3, FOTOS, true).orden(20); copia = new Imitador(m); grupoCopia.add(m.raiz);
    ritual = new Ritual(copia, FOTOS, lluviaCam, HOJAS, pio, decir); escenaCam.add(ritual.grupo);
  }
  ajustar(); copia.soltar(); ritual!.soltar(); perdido = 0; grupoCopia.visible = ritual!.grupo.visible = true; acomodarCopia(); ritmo.despertar(); ritmo.iniciar(false); decir('Despertando al guardián…');
  try { await abrir(960, 720); } catch { if (imita) { $('girar').hidden = true; decir('No se pudo abrir la cámara. Dale permiso y vuelve a entrar.'); } return; }
  if (!imita) return; $('girar').hidden = false; acomodarCopia();
  try { lector ??= await crearLector(RAIZ); if (imita) decir('Aléjate un poco, hasta que se vean tus brazos'); } catch { if (imita) decir('No se pudo cargar. Revisa tu internet y vuelve a entrar.'); }
};
function imitar(dt: number) {
  const c = copia!, ancho = ALTO * ojo.aspect, l = flujo && lector ? lector(video, espejo) : null;
  if (l && 'gesto' in l) {
    if (l.gesto) { if (!c.gesto) { decir(''); pio(200); } c.gesto = l.gesto; perdido = 0; }
    else if (c.gesto && (perdido += 1) > 8) { c.gesto = null; c.boca = 0; decir('Ponte donde se te vean la cara y los hombros'); }
  }
  if (l?.boca !== undefined) c.boca = l.boca;
  c.actualizar(dt, t); grupoCopia.position.x = c.x * ancho * 0.1; c.t.actualizar(t, dt, c.gesto ? 0 : baile * 0.5, ritmo.fase);
  ritual!.actualizar(dt, t, ritmo.activo ? ritmo.fase : t * 1.6, innerWidth, H, sol, grupoCopia, lienzo.height);
  // Las manos sueltan hojas cuando se mueven rápido
  c.manos(mano, otra); [mano, otra].forEach((m, i) => { const v = m.distanceTo(manos[i]) / Math.max(dt, 0.008); if (c.gesto && v > 7 && v < 60) lluviaCam.lanzar(1, m.x, m.y, 1.6, HOJAS); manos[i].copy(m); });
}
$('llevar').onclick = async () => {
  scrollAntes = scrollY; camara = true; $('camara').hidden = false; document.body.classList.add('en-camara'); ajustar();
  ritmo.despertar(); ritmo.iniciar(false); decir('Abriendo la cámara…');
  try { await abrir(); $('girar').hidden = false; if (camara) aparecer(); } catch { $('girar').hidden = true; if (camara) decir('No se pudo abrir la cámara, pero puedes jugar en este escenario'); if (camara) { const m = aviso.textContent!; aparecer(); decir(m, 5000); } }
};
$('salir').onclick = () => {
  const volver = imita ? 'imitar' : 'llevar'; pedido++; grabador.parar(); apagar(); limpiar(); camara = false; if (imita) { imita = false; lado = ladoAntes; copia?.soltar(); grupoCopia.visible = ritual!.grupo.visible = false; decir(''); } $('camara').hidden = true; document.body.classList.remove('en-camara', 'imita');
  if (!conMusica) ritmo.callar(); scrollTo(0, scrollAntes); enmarcar(); $(volver).focus({ preventScroll: true });
};
$('girar').onclick = async () => { const antes = lado; lado = lado === 'user' ? 'environment' : 'user'; limpiar(); try { if (imita) { copia!.soltar(); ritual!.soltar(); await abrir(960, 720); acomodarCopia(); } else { await abrir(); aparecer(); } } catch { lado = antes; abrir().catch(() => decir('Se cortó la cámara. Sal y vuelve a entrar.')); } };
function limpiar() { for (const i of invitados) escenaCam.remove(i.g); invitados.length = 0; sigue = null; $('quitar').hidden = true; lluviaCam.limpiar(); }
$('quitar').onclick = limpiar;
const encaje = () => { const s = Math.max(innerWidth / video.videoWidth, H / video.videoHeight); return { s, dx: (innerWidth - video.videoWidth * s) / 2, dy: (H - video.videoHeight * s) / 2 }; };
const aVideo = (x: number, y: number) => { const { s, dx, dy } = encaje(); return { x: ((espejo ? innerWidth - x : x) - dx) / s, y: (y - dy) / s }; };
const aPantalla = (x: number, y: number) => { const { s, dx, dy } = encaje(), X = x * s + dx; return { x: espejo ? innerWidth - X : X, y: y * s + dy }; };
function invitar(cx: number, cy: number, nuevo = false) {
  const r = apuntar(cx, cy), p = enPlano(r), ya = nuevo ? undefined : [...invitados].reverse().find((i) => i.t.toca(r));
  if (ya) { ya.t.tocar(); pio(ya.t.f.tono); lluviaCam.lanzar(18, p.x, p.y, 4, HOJAS, 1); return; }
  if (invitados.length >= 9) escenaCam.remove(invitados.shift()!.g);
  const t = new Titere(elegido, FOTOS, quieto), g = new THREE.Group(); g.add(t.raiz); escenaCam.add(g);
  invitados.push({ t, g, x: cx, y: cy, nace: 0 });
  // los que están más abajo van adelante
  [...invitados].sort((a, b) => a.y - b.y).forEach((i, k) => i.t.orden(10 + k * 2));
  if (video.videoWidth && flujo) { const v = aVideo(cx, cy); seguidor.leer(video); seguidor.fijar(v.x, v.y); sigue = { x: cx, y: cy }; }
  pio(elegido.tono); lluviaCam.lanzar(40, p.x, p.y, 6, HOJAS); $('quitar').hidden = false;
  decir(invitados.length === 1 ? 'Tócalo para que haga su gracia, o toca otro lugar para poner más' : '', 3200);
}

// ---------- Foto y video ----------
const resultado = $<HTMLDialogElement>('resultado'), repetir = $<HTMLVideoElement>('repetir'), retrato = $<HTMLImageElement>('retrato'); let clip: File | null = null, url = '';
function componer(x: CanvasRenderingContext2D) {
  const { width: w, height: h } = x.canvas, k = w / innerWidth;
  if (imita) {
    const { x: a, y: b, w: c, h: d } = cuadro; x.drawImage($<HTMLCanvasElement>('telon'), 0, 0, w, h); x.drawImage(lienzo, 0, 0, w, h);
    if (flujo && video.videoWidth) { const s = Math.max(c / video.videoWidth, d / video.videoHeight) * k; x.save(); x.beginPath(); x.roundRect(a * k, b * k, c * k, d * k, 18 * k); x.strokeStyle = '#fff1d6'; x.lineWidth = 8 * k; x.stroke(); x.clip(); x.translate((a + c / 2) * k, (b + d / 2) * k); if (espejo) x.scale(-1, 1); x.drawImage(video, (-video.videoWidth / 2) * s, (-video.videoHeight / 2) * s, video.videoWidth * s, video.videoHeight * s); x.restore(); }
    return;
  }
  if (flujo && video.videoWidth) { const { s, dx, dy } = encaje(); x.save(); if (espejo) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(video, dx * k, dy * k, video.videoWidth * s * k, video.videoHeight * s * k); x.restore(); }
  else { x.fillStyle = '#0f8073'; x.fillRect(0, 0, w, h); }
  x.drawImage(lienzo, 0, 0, w, h);
}
function mostrar(f: File) {
  if (!camara && !cabina) return;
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
    $('grabar').classList.add('va'); $('tiempo').textContent = '0:00';
  } catch { grabador.parar(); decir('Este navegador no deja grabar video', 3000); }
};
$('compartir').onclick = async () => { if (clip) try { await navigator.share({ files: [clip] }); } catch (e) { if ((e as Error).name !== 'AbortError') $('compartir').hidden = true; } };
$('descartar').onclick = () => resultado.close();
resultado.onclose = () => { repetir.pause(); repetir.removeAttribute('src'); URL.revokeObjectURL(url); clip = null; ritmo.silenciar($('sonido').getAttribute('aria-pressed') === 'true'); };
$('sonido').onclick = () => { const s = !ritmo.mudo; ritmo.silenciar(s); $('sonido').setAttribute('aria-pressed', String(s)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { grabador.parar(); return; } if (ritmo.activo) ritmo.despertar(); if (flujo) video.play().catch(() => {}); });

// ---------- Cabina de fotos con marcos ----------
const vista = $<HTMLCanvasElement>('vista'), avisoCab = $('cab-aviso'), ANCHO_FOTO = 1536;
let marco = 0, hoja: HTMLCanvasElement | null = null, propia: ImageBitmap | HTMLImageElement | null = null, mueve = { x: 0, y: 0, z: 1 }, vaMarco = 0, contando = 0;
const botones: HTMLButtonElement[][] = [[], []];
MARCOS.forEach((m, i) => [$('muestras'), $('tira')].forEach((caja, k) => {
  const b = document.createElement('button'); b.style.setProperty('--c', m.fondo); b.setAttribute('aria-label', `Marco ${m.nombre}`);
  if (!k) { b.append(document.createElement('i'), m.nombre); b.onclick = () => void entrarCabina(i); } else b.onclick = () => { ponerMarco(i); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  caja.append(b); botones[k].push(b);
}));
/** Las muestras se dibujan solo cuando la persona se acerca a esta parte. */
new IntersectionObserver(async (e, o) => {
  if (!e[0].isIntersecting) return; o.disconnect();
  for (const [i, m] of MARCOS.entries()) try {
    const g = await hacerMarco(m, FOTOS, 520), c = document.createElement('canvas'); c.width = 108; c.height = 144; c.getContext('2d')!.drawImage(g, 0, 0, 108, 144);
    botones[0][i].firstElementChild!.replaceWith(g); botones[1][i].append(c); await new Promise((k) => setTimeout(k, 30));
  } catch { /* queda el color del marco */ }
}, { rootMargin: '80%' }).observe($('fotos'));
async function ponerMarco(i: number) {
  const yo = ++vaMarco; marco = i; $('cab-nombre').textContent = MARCOS[i].nombre; botones[1].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  try { const h = await hacerMarco(MARCOS[i], FOTOS, ANCHO_FOTO); if (yo === vaMarco) hoja = h; } catch { if (yo === vaMarco) avisoCab.textContent = 'No se pudo cargar el marco. Revisa tu internet y tócalo otra vez.'; }
}
async function camaraCabina() {
  avisoCab.textContent = 'Abriendo la cámara…'; $('cab-girar').style.visibility = '';
  try { await abrir(1920, 1440); if (cabina) avisoCab.textContent = ''; } catch { if (cabina) { $('cab-girar').style.visibility = 'hidden'; avisoCab.textContent = 'No se pudo abrir la cámara. Toca «Usar una foto» y escoge una de tu celular.'; } }
}
let ladoCam: 'environment' | 'user' = 'environment';
async function entrarCabina(i: number) {
  scrollAntes = scrollY; ladoCam = lado; lado = 'user'; cabina = true; propia = null; hoja = null; $('galeria').textContent = 'Usar una foto'; $('cabina').hidden = false; document.body.classList.add('en-cabina');
  void ponerMarco(i); await camaraCabina();
}
function salirCabina() { pedido++; contando++; $('conteo').textContent = ''; $<HTMLButtonElement>('disparar').disabled = false; apagar(); cabina = false; lado = ladoCam; hoja = null; propia = null; $('cabina').hidden = true; document.body.classList.remove('en-cabina'); scrollTo(0, scrollAntes); botones[0][marco].focus({ preventScroll: true }); }
$('cab-salir').onclick = salirCabina;
$('cab-girar').onclick = () => { lado = lado === 'user' ? 'environment' : 'user'; propia = null; $('galeria').textContent = 'Usar una foto'; void camaraCabina(); };
/** Foto debajo, marco encima. La foto llena el hueco y sigue por detrás de los muñequitos. */
function armar(l: HTMLCanvasElement, W: number) {
  const Hh = Math.round((W * 4) / 3); if (l.width !== W) { l.width = W; l.height = Hh; }
  const c = l.getContext('2d')!, k = W / ANCHO, [x, y, w, h] = MARCOS[marco].foto; c.fillStyle = '#2a071d'; c.fillRect(0, 0, W, Hh);
  const v = propia ?? (flujo && video.videoWidth ? video : null);
  if (v) {
    // La foto propia nunca deja huecos vacíos
    const a = v === video ? video.videoWidth : (v as ImageBitmap).width, b = v === video ? video.videoHeight : (v as ImageBitmap).height, pleno = w > 990 || MARCOS[marco].id === 'arbol';
    const s = Math.max(w / a, h / b, pleno ? 1000 / a : 0) * k * (propia ? mueve.z : 1);
    if (propia) { const mx = Math.max(0, (a * s / k - w) / 2), my = Math.max(0, (b * s / k - h) / 2); mueve.x = Math.min(mx, Math.max(-mx, mueve.x)); mueve.y = Math.min(my, Math.max(-my, mueve.y)); }
    const X = (x + w / 2) * k + (propia ? mueve.x * k : 0), Y = (y + h / 2) * k + (propia ? mueve.y * k : 0);
    c.save(); c.translate(X, Y); if (!propia && espejo) c.scale(-1, 1); c.drawImage(v, (-a / 2) * s, (-b / 2) * s, a * s, b * s); c.restore();
  }
  if (hoja) c.drawImage(hoja, 0, 0, W, Hh);
}
function pintarCabina() { armar(vista, Math.min(ANCHO_FOTO, Math.round(vista.clientWidth * Math.min(2, devicePixelRatio)) || 600)); }
$('reloj').onclick = () => { const s = $('reloj').getAttribute('aria-pressed') !== 'true'; $('reloj').setAttribute('aria-pressed', String(s)); $('reloj').textContent = s ? '3 s' : 'Sin reloj'; };
$('disparar').onclick = async () => {
  if (!hoja || !(propia || flujo)) return; const yo = ++contando, b = $<HTMLButtonElement>('disparar'); b.disabled = true;
  if (!propia && $('reloj').getAttribute('aria-pressed') === 'true') for (const n of [3, 2, 1]) { $('conteo').textContent = String(n); pio(420 + (3 - n) * 90); await new Promise((r) => setTimeout(r, 850)); if (yo !== contando) return; }
  $('conteo').textContent = ''; b.disabled = false; const l = document.createElement('canvas'); armar(l, ANCHO_FOTO); const e = $('escenario'); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); pio(900);
  l.toBlob((q) => q && mostrar(new File([q], `tiempo-de-siembra-${MARCOS[marco].id}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.93);
};
const archivo = $<HTMLInputElement>('archivo');
$('galeria').onclick = () => { if (propia) { propia = null; $('galeria').textContent = 'Usar una foto'; if (!flujo) void camaraCabina(); else avisoCab.textContent = ''; } else archivo.click(); };
archivo.onchange = async () => {
  const f = archivo.files?.[0]; archivo.value = ''; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.src = u;
  try { await i.decode(); if (!cabina) return; propia = i; mueve = { x: 0, y: 0, z: 1 }; $('galeria').textContent = 'Volver a cámara'; avisoCab.textContent = 'Arrastra la foto para acomodarla, o pellizca para acercarla'; setTimeout(() => { if (propia === i) avisoCab.textContent = ''; }, 3500); } catch { avisoCab.textContent = 'Esa imagen no se pudo abrir. Prueba con otra.'; } finally { URL.revokeObjectURL(u); }
};
// Acomodar la foto propia con los dedos
const dedos = new Map<number, { x: number; y: number }>(), esc = $('escenario');
esc.addEventListener('pointerdown', (e) => { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
for (const n of ['pointerup', 'pointercancel', 'pointerleave'] as const) esc.addEventListener(n, (e) => { dedos.delete(e.pointerId); });
esc.addEventListener('pointermove', (e) => {
  const d = dedos.get(e.pointerId); if (!d || !propia) return; const otro = [...dedos].find(([k]) => k !== e.pointerId)?.[1], k = ANCHO / vista.clientWidth;
  if (otro) mueve.z = Math.min(4, Math.max(1, (mueve.z * Math.hypot(e.clientX - otro.x, e.clientY - otro.y)) / Math.max(20, Math.hypot(d.x - otro.x, d.y - otro.y))));
  const p = otro ? 0.5 : 1; mueve.x += (e.clientX - d.x) * k * p; mueve.y += (e.clientY - d.y) * k * p; d.x = e.clientX; d.y = e.clientY;
});

/** En la página, el guardián muestra qué se puede hacer. */
const POSES = [[0, 0, 0, 0, 0, 0], [2.6, 0.1, -2.6, -0.1, 0, 0], [1.35, 0.1, -1.35, -0.1, 0.12, 0.06], [1.1, 1.5, -1.1, -1.5, -0.12, -0.06], [0.75, -2.1, -0.75, 2.1, 0, 0], [2.4, 0.5, -0.2, 0, 0.15, 0.1], [0.2, 0, -2.4, -0.5, -0.15, -0.1]], pasoPose = [0, 0, 0, 0, 0, 0], miHueso = [...[0, 1].flatMap((i) => [A.guia.t.indices('brazo')[i], A.guia.t.indices('codo')[i]]), A.guia.t.indices('cabeza')[0], A.guia.t.indices('torso')[0]];
function mostrarPoses() { const q = POSES[Math.floor(t / 1.5) % POSES.length]; q.forEach((a, i) => { pasoPose[i] += (a - pasoPose[i]) * 0.11; A.guia.t.fijo.set(miHueso[i], pasoPose[i] + Math.sin(t * 2.2 + i) * 0.02); }); }

// ---------- Bucle ----------
const rebote = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * Math.sin((x * 9 - 0.75) * 2.094) + 1);
let antes = performance.now(), t = 0, baile = 0, ola = -1;
addEventListener('resize', ajustar); ajustar();
document.fonts.ready.then(() => { anchoAntes = 0; ajustar(); });
render.setAnimationLoop((ms) => {
  const dt = Math.min(0.05, Math.max(0, (ms - antes) / 1000)); antes = ms; t += dt;
  baile += ((ritmo.activo ? 1 : 0) - baile) * Math.min(1, dt * 3);
  const fase = ritmo.fase;
  if (cabina) { pintarCabina(); return; }
  if (camara) {
    ojo.position.y = 0;
    if (imita) imitar(dt);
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
    if (grabador.activo) { componer(grabador.ctx); $('grabar').style.setProperty('--p', String(grabador.avance)); $('tiempo').textContent = `0:${String(grabador.segundos).padStart(2, '0')}`; if (grabador.avance >= 1) grabador.parar(); }
    return;
  }
  anclar(); armado?.actualizar(scrollY, H, dt); const arriba = (-scrollY / H) * ALTO, techo = (-ancla / H) * ALTO, piso = techo - (altoLienzo / H) * ALTO;
  for (const a of actores) {
    a.visible = a.grupo.visible = a.pos.y < techo + 1 && a.pos.y + a.esc * 1.3 > piso;
    if (!a.visible) continue;
    a.t.mira.x += (mirada.x - a.t.mira.x) * dt * 3; a.t.mira.y += (mirada.y - a.t.mira.y) * dt * 3;
    a.t.actualizar(t, dt, a.sec === 'fiesta' ? Math.max(baile, 0.22) : baile * 0.8, ritmo.activo ? fase : t * 1.1);
  }
  if (A.guia.visible && !quieto) mostrarPoses();
  if (A.curiosa.visible || A.trepadora.visible || A.dormilona.visible) monte.actualizar(dt, quieto);
  if (A.rosada.visible || A.semillera.visible) juego.actualizar(dt, quieto);
  if (A.mayor.visible) taller.actualizar(dt, quieto);
  // En la fiesta se responden: salta el guardián y la ola se riega hacia los lados
  const vuelta8 = Math.floor(fase / 8); if (ritmo.activo && A.guardian.visible && vuelta8 !== ola) { ola = vuelta8; [A.guardian, A.baila1, A.baila2, A.agua, A.monte].forEach((a, i) => setTimeout(() => a.t.tocar(), [0, 250, 250, 500, 500][i])); }
  for (const p of plantas) { p.t += dt; const e = Math.max(0.001, rebote(p.t / 1)); p.g.scale.set(p.esc * e, p.esc * e * (1 + Math.sin(t * 2 + p.g.position.x) * 0.03), 1); p.g.rotation.z = Math.sin(t * 1.4 + p.g.position.x) * 0.04; }
  if (!quieto && Math.random() < dt * (ritmo.activo ? 16 : 2.5)) lluvia.lanzar(1, (Math.random() - 0.5) * ALTO * ojo.aspect, arriba + 0.4, 0.6, HOJAS, 0.5);
  lluvia.actualizar(dt, t);
  render.render(escena, ojo);
});
