import { ANCLA, CANCION, COMPAS, FIN, golpe, PULSO } from './musica';

const VUELO_MIN = 3.2; // lo menos que tarda el ave en llegar
/** Reproduce la canción y dice en qué golpe va, para que las animaciones bailen con ella. */
export class Ritmo {
  private ctx?: AudioContext; private salida?: GainNode; private volumen?: GainNode;
  private cancion?: AudioBuffer; private crash?: AudioBuffer;
  private archivo?: Promise<ArrayBuffer>;
  private fuente?: AudioBufferSourceNode; private llegada?: AudioBufferSourceNode;
  private t0 = 0; private conAudio = false; private guardada = 0;
  activo = false; mudo = false;
  /** raiz: carpeta donde vive la app; las páginas en subcarpetas la indican. */
  constructor(private raiz = document.baseURI) {}
  private grabacion?: MediaStreamAudioDestinationNode;

  /** Baja la canción por adelantado, sin sonar todavía. */
  precargar() {
    this.archivo ??= fetch(new URL(CANCION.archivo, this.raiz)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); });
    this.archivo.catch(() => { this.archivo = undefined; });
    return this.archivo;
  }
  /** Hay que llamarlo desde un toque: el navegador no deja sonar nada antes. */
  despertar() {
    if (this.ctx) { this.ctx.resume().catch(() => {}); if (!this.cancion && !this.archivo) this.cargar(); return; }
    // Safari: que suene aunque el iPhone esté en silencio
    try { (navigator as unknown as { audioSession: { type: string } }).audioSession.type = 'playback'; } catch { /* no existe */ }
    try {
      const c = this.ctx = new AudioContext();
      this.salida = c.createGain(); this.volumen = c.createGain(); this.volumen.gain.value = 0;
      this.salida.gain.value = this.mudo ? 0 : 1;
      this.volumen.connect(this.salida).connect(c.destination);
      c.resume().catch(() => {});
      const g = golpe(c.sampleRate); this.crash = c.createBuffer(1, g.length, c.sampleRate); this.crash.copyToChannel(g, 0);
      this.cargar();
    } catch (e) { console.warn('Sin música:', e); }
  }
  private cargar() {
    this.precargar().then((d) => this.ctx!.decodeAudioData(d)).then((b) => { this.cancion = b; if (this.activo) this.programar(); })
      .catch((e) => { this.archivo = undefined; console.warn('Sin música:', e); });
  }
  private reloj() { return this.conAudio ? this.ctx!.currentTime : performance.now() / 1000; }
  /** Segundo de la canción que se está oyendo. */
  private get pos() {
    const p = this.activo ? this.reloj() - this.t0 - (this.conAudio ? this.ctx!.outputLatency || 0 : 0) : this.guardada;
    return p < FIN ? p : ANCLA + ((p - ANCLA) % (FIN - ANCLA));
  }
  /** Golpes de la canción; los pares son los fuertes. */
  get fase() { return (this.pos - ANCLA) / PULSO; }

  /** Arranca o deja seguir la canción. Devuelve en cuántos segundos debe aterrizar el ave para caer en golpe fuerte. */
  iniciar(vuela: boolean) {
    if (!this.activo) {
      this.apagar(0);
      this.conAudio = this.ctx?.state === 'running';
      this.t0 = this.reloj() + (this.conAudio ? 0.03 : 0) - this.guardada;
      this.activo = true; this.programar();
    }
    try { this.llegada?.stop(); } catch { /* ya sonó */ }
    this.llegada = undefined;
    if (!vuela) return 0;
    const p = this.pos, espera = Math.ceil((p + VUELO_MIN - ANCLA) / COMPAS) * COMPAS + ANCLA - p;
    if (this.conAudio) this.llegada = this.sonarCrash(this.ctx!.currentTime + espera - (this.ctx!.outputLatency || 0));
    return espera;
  }
  private programar() {
    const c = this.ctx, b = this.cancion; if (!c || !b) return;
    // Si el audio despertó después de arrancar, se pasa al reloj del audio sin saltos
    if (!this.conAudio) { const p = this.pos; this.conAudio = true; this.t0 = c.currentTime - p; }
    const s = c.createBufferSource(), cuando = c.currentTime + 0.03, g = this.volumen!.gain;
    s.buffer = b; s.loop = true; s.loopStart = ANCLA; s.loopEnd = Math.min(FIN, b.duration);
    s.connect(this.volumen!);
    let desde = cuando - this.t0; if (desde >= FIN) desde = ANCLA + ((desde - ANCLA) % (FIN - ANCLA));
    s.start(cuando, Math.max(0, desde)); this.fuente = s;
    g.cancelScheduledValues(c.currentTime); g.setValueAtTime(0, c.currentTime); g.linearRampToValueAtTime(0.8, cuando + 0.08);
  }
  /** Se calla, pero recuerda dónde iba para seguir desde ahí. */
  callar() { if (this.activo) { this.guardada = this.pos; this.activo = false; } this.apagar(0.5); }
  reiniciar() { this.callar(); this.guardada = 0; }
  private apagar(suave: number) {
    try { this.llegada?.stop(); } catch { /* ya sonó */ }
    this.llegada = undefined;
    if (!this.ctx || !this.fuente) return;
    const t = this.ctx.currentTime, g = this.volumen!.gain;
    if (suave) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + suave); }
    this.fuente.stop(t + suave);
    if (!suave) this.fuente = undefined;
  }
  private sonarCrash(cuando: number) {
    const s = this.ctx!.createBufferSource(), v = this.ctx!.createGain(); v.gain.value = 0.8;
    s.buffer = this.crash!; s.connect(v).connect(this.volumen!); s.start(cuando); return s;
  }
  golpear() { if (this.ctx) this.sonarCrash(this.ctx.currentTime); }
  silenciar(si: boolean) { this.mudo = si; if (this.salida) this.salida.gain.value = si ? 0 : 1; }
  /** Pista de audio para el video grabado. */
  paraGrabar() {
    if (!this.ctx) return null;
    if (!this.grabacion) { this.grabacion = this.ctx.createMediaStreamDestination(); this.salida!.connect(this.grabacion); }
    return this.grabacion.stream.getAudioTracks()[0] ?? null;
  }
}
